import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import OpenAI from 'https://esm.sh/openai@4';
import { buildCoachContext } from './context.ts';
import { buildSystemPrompt, extractSuggestedFollowups } from './prompt.ts';
import { COACH_POLICY_VERSION } from './policy.ts';
import { loadTodayBriefingProse, loadUserMemoryProse, extractAndSaveMemory } from './memory.ts';
import { maxTokensForMode, selectCoachModel, type CoachMode } from './model.ts';
import { logCoachUsage, maybeUpdateSessionSummary } from './usage.ts';
import {
  classifyIntent,
  crisisTemplate,
  detectSafetyRedirect,
  medicalRefusalTemplate,
  moderateOutput,
  SAFE_FALLBACK_REPLY,
  type SafetyRedirect,
} from './safety.ts';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const HISTORY_LIMIT = 16;
const RATE_LIMIT_PER_HOUR = 20;

interface CoachRequestBody {
  sessionId: string;
  message: string;
  childId?: string;
  tone?: 'warm' | 'concise' | 'clinical';
  mode?: CoachMode;
  goals?: string[];
  stream?: boolean;
}

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });
}

function sseLine(payload: Record<string, unknown>) {
  return `data: ${JSON.stringify(payload)}\n\n`;
}

async function getPremiumInfo(supabase: ReturnType<typeof createClient>, userId: string) {
  const { data: profile } = await supabase
    .from('profiles')
    .select('subscription_tier, is_super_admin')
    .eq('id', userId)
    .maybeSingle();

  const tier = profile?.subscription_tier ?? 'free';
  const isSuperAdmin = profile?.is_super_admin ?? false;

  if (isSuperAdmin) return { isPremium: true, tier, isSuperAdmin };
  if (tier === 'premium' || tier === 'family') return { isPremium: true, tier, isSuperAdmin };

  const { data: sub } = await supabase
    .from('subscriptions')
    .select('tier, status, expires_at')
    .eq('user_id', userId)
    .in('status', ['active', 'trialing'])
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!sub) return { isPremium: false, tier, isSuperAdmin };
  if (sub.expires_at && new Date(sub.expires_at).getTime() < Date.now()) {
    return { isPremium: false, tier, isSuperAdmin };
  }
  const isPremium = sub.tier === 'premium' || sub.tier === 'family';
  return { isPremium, tier: isPremium ? sub.tier : tier, isSuperAdmin };
}

async function checkRateLimit(supabase: ReturnType<typeof createClient>, userId: string): Promise<boolean> {
  const oneHourAgo = new Date(Date.now() - 3600000).toISOString();
  const { data: sessions } = await supabase
    .from('ai_conversations')
    .select('id')
    .eq('user_id', userId)
    .is('deleted_at', null);

  const sessionIds = (sessions ?? []).map((s: { id: string }) => s.id);
  if (sessionIds.length === 0) return false;

  const { count } = await supabase
    .from('ai_messages')
    .select('*', { count: 'exact', head: true })
    .eq('role', 'user')
    .gte('created_at', oneHourAgo)
    .in('conversation_id', sessionIds);

  return (count ?? 0) >= RATE_LIMIT_PER_HOUR;
}

async function assertOwnsConversation(
  supabase: ReturnType<typeof createClient>,
  sessionId: string,
  userId: string
): Promise<boolean> {
  const { data, error } = await supabase
    .from('ai_conversations')
    .select('id')
    .eq('id', sessionId)
    .eq('user_id', userId)
    .is('deleted_at', null)
    .maybeSingle();

  return !error && !!data;
}

async function saveAssistantMessage(
  supabase: ReturnType<typeof createClient>,
  sessionId: string,
  content: string,
  metadata: Record<string, unknown>
) {
  const { data, error } = await supabase
    .from('ai_messages')
    .insert({
      conversation_id: sessionId,
      role: 'assistant',
      content,
      metadata,
      token_count:
        typeof metadata.completion_tokens === 'number' ? metadata.completion_tokens : null,
    })
    .select('id')
    .single();

  if (error) throw error;
  return data?.id as string;
}

async function resolveSessionConfig(
  supabase: ReturnType<typeof createClient>,
  sessionId: string,
  userId: string,
  tone?: string,
  mode?: CoachMode
) {
  const { data } = await supabase
    .from('ai_conversations')
    .select('coach_tone, coach_mode')
    .eq('id', sessionId)
    .eq('user_id', userId)
    .maybeSingle();

  const resolvedTone = tone ?? data?.coach_tone ?? 'warm';
  const resolvedMode = (mode ?? data?.coach_mode ?? 'default') as CoachMode;

  if (tone || mode) {
    await supabase
      .from('ai_conversations')
      .update({
        coach_tone: resolvedTone,
        coach_mode: resolvedMode,
      })
      .eq('id', sessionId)
      .eq('user_id', userId);
  }

  return { tone: resolvedTone, mode: resolvedMode };
}

async function runPostReplyJobs(
  supabase: ReturnType<typeof createClient>,
  openai: OpenAI,
  opts: {
    userId: string;
    sessionId: string;
    childId?: string;
    userMessage: string;
    reply: string;
    history: { role: string; content: string }[];
  }
) {
  void maybeUpdateSessionSummary(supabase, openai, opts.sessionId, opts.history);
  void extractAndSaveMemory(
    supabase,
    openai,
    opts.userId,
    opts.childId,
    opts.userMessage,
    opts.reply
  );
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }

  const startedAt = Date.now();

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) return jsonResponse({ error: 'Unauthorized' }, 401);

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) return jsonResponse({ error: 'Unauthorized' }, 401);

    const body = (await req.json()) as CoachRequestBody;
    const { sessionId, message, childId, tone, mode, goals, stream } = body;

    if (!sessionId?.trim() || !message?.trim()) {
      return jsonResponse({ error: 'sessionId and message are required' }, 400);
    }

    const ownsSession = await assertOwnsConversation(supabase, sessionId.trim(), user.id);
    if (!ownsSession) {
      return jsonResponse({ error: 'Conversation not found' }, 403);
    }

    const trimmedMessage = message.trim();
    const safetyRedirect: SafetyRedirect = detectSafetyRedirect(trimmedMessage);
    const intent = classifyIntent(trimmedMessage);

    let templateReply: string | null = null;
    if (safetyRedirect === 'crisis' || safetyRedirect === 'self_harm' || safetyRedirect === 'abuse') {
      templateReply = crisisTemplate(safetyRedirect);
    } else if (safetyRedirect === 'medical_refusal' || intent === 'medical_refusal') {
      templateReply = medicalRefusalTemplate();
    }

    if (templateReply) {
      await supabase.from('coach_messages').insert({
        session_id: sessionId,
        role: 'user',
        content: trimmedMessage,
      });

      const messageId = await saveAssistantMessage(supabase, sessionId, templateReply, {
        policy_version: COACH_POLICY_VERSION,
        safety_redirect: safetyRedirect ?? 'medical_refusal',
        model: null,
        latency_ms: Date.now() - startedAt,
      });

      return jsonResponse({
        reply: templateReply,
        messageId,
        safety_redirect: safetyRedirect ?? 'medical_refusal',
        suggested_followups: [],
      });
    }

    const { isPremium, tier, isSuperAdmin } = await getPremiumInfo(supabase, user.id);
    if (!isPremium) return jsonResponse({ error: 'Premium subscription required' }, 403);
    if (await checkRateLimit(supabase, user.id)) {
      return jsonResponse({ error: 'Rate limit exceeded' }, 429);
    }

    await supabase.from('coach_messages').insert({
      session_id: sessionId,
      role: 'user',
      content: trimmedMessage,
    });

    const { tone: resolvedTone, mode: resolvedMode } = await resolveSessionConfig(
      supabase,
      sessionId,
      user.id,
      tone,
      mode
    );

    const [{ prose: contextProse }, memoryProse, briefingProse] = await Promise.all([
      buildCoachContext(supabase, user.id, sessionId, childId, goals),
      loadUserMemoryProse(supabase, user.id, childId),
      loadTodayBriefingProse(supabase, user.id, childId),
    ]);

    const { data: history } = await supabase
      .from('coach_messages')
      .select('role, content')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true })
      .limit(HISTORY_LIMIT);

    const historyRows = history ?? [];
    const model = selectCoachModel(tier, isSuperAdmin);
    const systemPrompt = buildSystemPrompt({
      contextProse,
      memoryProse,
      briefingProse,
      tone: resolvedTone,
      mode: resolvedMode,
      intent,
    });

    const openai = new OpenAI({ apiKey: Deno.env.get('OPENAI_API_KEY')! });
    const chatMessages = [
      { role: 'system' as const, content: systemPrompt },
      ...historyRows.map((m: { role: string; content: string }) => ({
        role: m.role as 'user' | 'assistant' | 'system',
        content: m.content,
      })),
    ];

    if (stream) {
      const encoder = new TextEncoder();
      const oaiStream = await openai.chat.completions.create({
        model,
        messages: chatMessages,
        max_tokens: maxTokensForMode(resolvedMode),
        temperature: 0.7,
        stream: true,
        stream_options: { include_usage: true },
      });

      let fullReply = '';
      let usage: { prompt_tokens?: number; completion_tokens?: number } = {};

      const readable = new ReadableStream({
        async start(controller) {
          try {
            for await (const chunk of oaiStream) {
              const delta = chunk.choices[0]?.delta?.content ?? '';
              if (delta) {
                fullReply += delta;
                controller.enqueue(encoder.encode(sseLine({ type: 'chunk', text: delta })));
              }
              if (chunk.usage) {
                usage = {
                  prompt_tokens: chunk.usage.prompt_tokens,
                  completion_tokens: chunk.usage.completion_tokens,
                };
              }
            }

            let reply = fullReply.trim() || "I apologize — I couldn't generate a response.";
            const flagged = await moderateOutput(openai, reply);
            let postFilterApplied = false;
            if (flagged) {
              reply = SAFE_FALLBACK_REPLY;
              postFilterApplied = true;
            }

            const messageId = await saveAssistantMessage(supabase, sessionId, reply, {
              policy_version: COACH_POLICY_VERSION,
              model,
              prompt_tokens: usage.prompt_tokens ?? null,
              completion_tokens: usage.completion_tokens ?? null,
              intent,
              tone: resolvedTone,
              coach_mode: resolvedMode,
              post_filter_blocked: postFilterApplied,
              streamed: true,
              latency_ms: Date.now() - startedAt,
            });

            await supabase
              .from('ai_conversations')
              .update({ updated_at: new Date().toISOString(), model })
              .eq('id', sessionId)
              .eq('user_id', user.id);

            await logCoachUsage(supabase, {
              userId: user.id,
              conversationId: sessionId,
              messageId,
              model,
              promptTokens: usage.prompt_tokens ?? null,
              completionTokens: usage.completion_tokens ?? null,
              intent,
              coachMode: resolvedMode,
              streamed: true,
            });

            void runPostReplyJobs(supabase, openai, {
              userId: user.id,
              sessionId,
              childId,
              userMessage: trimmedMessage,
              reply,
              history: historyRows,
            });

            const suggested = postFilterApplied ? [] : extractSuggestedFollowups(reply);
            controller.enqueue(
              encoder.encode(
                sseLine({
                  type: 'done',
                  messageId,
                  reply,
                  safety_redirect: postFilterApplied ? 'moderation' : null,
                  suggested_followups: suggested,
                  model,
                })
              )
            );
            controller.close();
          } catch (err) {
            controller.enqueue(
              encoder.encode(sseLine({ type: 'error', error: (err as Error).message }))
            );
            controller.close();
          }
        },
      });

      return new Response(readable, {
        headers: {
          ...CORS_HEADERS,
          'Content-Type': 'text/event-stream',
          'Cache-Control': 'no-cache',
          Connection: 'keep-alive',
        },
      });
    }

    const completion = await openai.chat.completions.create({
      model,
      messages: chatMessages,
      max_tokens: maxTokensForMode(resolvedMode),
      temperature: 0.7,
    });

    let reply =
      completion.choices[0]?.message?.content?.trim() ??
      "I apologize — I couldn't generate a response. Please try again.";

    const usage = completion.usage;
    const flagged = await moderateOutput(openai, reply);
    let postFilterApplied = false;
    if (flagged) {
      reply = SAFE_FALLBACK_REPLY;
      postFilterApplied = true;
    }

    const messageId = await saveAssistantMessage(supabase, sessionId, reply, {
      policy_version: COACH_POLICY_VERSION,
      model,
      prompt_tokens: usage?.prompt_tokens ?? null,
      completion_tokens: usage?.completion_tokens ?? null,
      intent,
      tone: resolvedTone,
      coach_mode: resolvedMode,
      post_filter_blocked: postFilterApplied,
      streamed: false,
      latency_ms: Date.now() - startedAt,
    });

    await supabase
      .from('ai_conversations')
      .update({ updated_at: new Date().toISOString(), model })
      .eq('id', sessionId)
      .eq('user_id', user.id);

    await logCoachUsage(supabase, {
      userId: user.id,
      conversationId: sessionId,
      messageId,
      model,
      promptTokens: usage?.prompt_tokens ?? null,
      completionTokens: usage?.completion_tokens ?? null,
      intent,
      coachMode: resolvedMode,
      streamed: false,
    });

    void runPostReplyJobs(supabase, openai, {
      userId: user.id,
      sessionId,
      childId,
      userMessage: trimmedMessage,
      reply,
      history: historyRows,
    });

    return jsonResponse({
      reply,
      messageId,
      model,
      safety_redirect: postFilterApplied ? 'moderation' : null,
      suggested_followups: postFilterApplied ? [] : extractSuggestedFollowups(reply),
      usage: {
        prompt_tokens: usage?.prompt_tokens,
        completion_tokens: usage?.completion_tokens,
      },
    });
  } catch (error) {
    return jsonResponse({ error: (error as Error).message }, 500);
  }
});
