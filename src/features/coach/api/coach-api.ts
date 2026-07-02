import { env } from '@/core/config';
import { supabase } from '@/core/lib/supabase';
import { resolveCoachChildId } from '@/features/coach/lib/session-id';
import type { CoachMode, CoachTone } from '@/features/coach/stores/coach-store';
import { FunctionsHttpError } from '@supabase/supabase-js';

export interface RemoteCoachSession {
  id: string;
  user_id: string;
  child_id: string | null;
  title: string;
  updated_at: string;
  is_archived: boolean;
  last_message_at: string | null;
  coach_tone?: string | null;
  coach_mode?: string | null;
}

export interface RemoteCoachMessage {
  id: string;
  session_id: string;
  role: string;
  content: string;
  created_at: string;
}

export interface CoachMemoryFact {
  id: string;
  fact_key: string;
  fact_value: string;
  child_id: string | null;
  updated_at: string;
}

export interface CoachDailyBriefing {
  tip: string;
  encouragement: string;
  briefing_date: string;
  cached?: boolean;
}

export interface CoachMessageInput {
  sessionId: string;
  message: string;
  childId?: string;
  tone?: CoachTone;
  mode?: CoachMode;
  goals?: string[];
}

export interface CoachMessageResponse {
  reply: string;
  messageId: string;
  model?: string;
  safety_redirect?: string | null;
  suggested_followups?: string[];
}

async function getAccessToken(): Promise<string> {
  const { data: sessionData } = await supabase.auth.getSession();
  const token = sessionData.session?.access_token;
  if (!token) throw new Error('Not authenticated');
  return token;
}

async function parseFunctionError(error: unknown): Promise<never> {
  if (error instanceof FunctionsHttpError) {
    const body = (await error.context.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error ?? error.message);
  }
  throw error instanceof Error ? error : new Error('Coach request failed');
}

async function parseHttpError(res: Response): Promise<never> {
  const body = (await res.json().catch(() => ({}))) as { error?: string };
  throw new Error(body.error ?? `Request failed (${res.status})`);
}

export const coachApi = {
  async sendMessage(input: CoachMessageInput) {
    const token = await getAccessToken();
    const { sessionId, message, childId, tone, mode, goals } = input;

    const { data, error } = await supabase.functions.invoke('ai-coach', {
      body: {
        sessionId,
        message,
        childId: resolveCoachChildId(childId),
        tone,
        mode,
        goals,
        stream: false,
      },
      headers: { Authorization: `Bearer ${token}` },
    });

    if (error) await parseFunctionError(error);
    return data as CoachMessageResponse;
  },

  async streamMessage(
    input: CoachMessageInput,
    handlers: {
      onChunk: (text: string) => void;
      onDone: (result: CoachMessageResponse) => void;
      onError: (error: Error) => void;
    },
    options?: { signal?: AbortSignal }
  ) {
    const token = await getAccessToken();
    const { sessionId, message, childId, tone, mode, goals } = input;
    const signal = options?.signal;

    const res = await fetch(`${env.supabaseUrl}/functions/v1/ai-coach`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${token}`,
        apikey: env.supabaseAnonKey,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        sessionId,
        message,
        childId: resolveCoachChildId(childId),
        tone,
        mode,
        goals,
        stream: true,
      }),
      signal,
    });

    if (!res.ok) await parseHttpError(res);

    const reader = res.body?.getReader();
    if (!reader) throw new Error('Streaming not supported');

    const decoder = new TextDecoder();
    let buffer = '';
    let completed = false;

    while (true) {
      if (signal?.aborted) {
        await reader.cancel().catch(() => undefined);
        throw new DOMException('Aborted', 'AbortError');
      }

      const { done, value } = await reader.read();
      if (done) {
        if (!completed) {
          throw new Error('Stream ended before completion');
        }
        break;
      }

      buffer += decoder.decode(value, { stream: true });
      const parts = buffer.split('\n\n');
      buffer = parts.pop() ?? '';

      for (const part of parts) {
        const line = part.trim();
        if (!line.startsWith('data: ')) continue;

        try {
          const payload = JSON.parse(line.slice(6)) as {
          type: string;
          text?: string;
          error?: string;
          messageId?: string;
          reply?: string;
          safety_redirect?: string | null;
          suggested_followups?: string[];
          model?: string;
        };

        if (payload.type === 'chunk' && payload.text) {
          handlers.onChunk(payload.text);
        } else if (payload.type === 'done') {
          completed = true;
          handlers.onDone({
            reply: payload.reply ?? '',
            messageId: payload.messageId ?? '',
            model: payload.model,
            safety_redirect: payload.safety_redirect,
            suggested_followups: payload.suggested_followups,
          });
        } else if (payload.type === 'error') {
          handlers.onError(new Error(payload.error ?? 'Stream failed'));
        }
        } catch {
          continue;
        }
      }
    }
  },

  async getDailyBriefing(childId?: string) {
    const token = await getAccessToken();
    const { data, error } = await supabase.functions.invoke('coach-daily-briefing', {
      body: { childId: resolveCoachChildId(childId) },
      headers: { Authorization: `Bearer ${token}` },
    });
    if (error) await parseFunctionError(error);
    return data as CoachDailyBriefing;
  },

  async getUserMemory() {
    const { data, error } = await supabase
      .from('coach_user_memory')
      .select('id, fact_key, fact_value, child_id, updated_at')
      .is('deleted_at', null)
      .order('updated_at', { ascending: false })
      .limit(50);
    if (error) throw error;
    return (data ?? []) as CoachMemoryFact[];
  },

  async deleteMemoryFact(id: string) {
    const { error } = await supabase
      .from('coach_user_memory')
      .update({ deleted_at: new Date().toISOString() })
      .eq('id', id);
    if (error) throw error;
  },

  async clearAllMemory() {
    const { error } = await supabase
      .from('coach_user_memory')
      .update({ deleted_at: new Date().toISOString() })
      .is('deleted_at', null);
    if (error) throw error;
  },

  async getSessions(userId: string) {
    const { data, error } = await supabase
      .from('ai_conversations')
      .select(
        'id, user_id, child_id, title, updated_at, is_archived, last_message_at, coach_tone, coach_mode'
      )
      .eq('user_id', userId)
      .is('deleted_at', null)
      .order('updated_at', { ascending: false });
    if (error) throw error;
    return (data ?? []) as RemoteCoachSession[];
  },

  async createSession(
    userId: string,
    title: string,
    childId?: string,
    options?: { tone?: CoachTone; mode?: CoachMode }
  ) {
    const { data, error } = await supabase
      .from('coach_sessions')
      .insert({
        user_id: userId,
        title,
        child_id: resolveCoachChildId(childId) ?? null,
        coach_tone: options?.tone ?? 'warm',
        coach_mode: options?.mode ?? 'default',
      })
      .select('id, user_id, child_id, title, updated_at, coach_tone, coach_mode')
      .single();
    if (error) throw error;
    return {
      ...data,
      is_archived: false,
      last_message_at: null,
    } as RemoteCoachSession;
  },

  async getMessages(sessionId: string) {
    const { data, error } = await supabase
      .from('coach_messages')
      .select('id, session_id, role, content, created_at')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return (data ?? []) as RemoteCoachMessage[];
  },

  async archiveSession(sessionId: string) {
    const { error } = await supabase
      .from('ai_conversations')
      .update({ is_archived: true })
      .eq('id', sessionId);
    if (error) throw error;
  },

  async updateConversation(
    sessionId: string,
    updates: {
      title?: string;
      child_id?: string | null;
      coach_tone?: CoachTone;
      coach_mode?: CoachMode;
    }
  ) {
    const payload: Record<string, string | null> = {};
    if (updates.title !== undefined) payload.title = updates.title;
    if (updates.coach_tone !== undefined) payload.coach_tone = updates.coach_tone;
    if (updates.coach_mode !== undefined) payload.coach_mode = updates.coach_mode;
    if (updates.child_id !== undefined) {
      payload.child_id = resolveCoachChildId(updates.child_id ?? undefined) ?? null;
    }
    const { error } = await supabase.from('ai_conversations').update(payload).eq('id', sessionId);
    if (error) throw error;
  },

  async clearMessages(sessionId: string) {
    const { error } = await supabase
      .from('ai_messages')
      .delete()
      .eq('conversation_id', sessionId);
    if (error) throw error;
  },
};

export const analyticsApi = {
  track(event: string, properties?: Record<string, string | number | boolean | null>) {
    if (!env.posthogApiKey) return;
    import('@/core/lib/analytics').then(({ analytics }) => {
      analytics.capture(event, properties);
    });
  },

  identify(userId: string, traits?: Record<string, string | number | boolean | null>) {
    if (!env.posthogApiKey) return;
    import('@/core/lib/analytics').then(({ analytics }) => {
      analytics.identify(userId, traits);
    });
  },
};
