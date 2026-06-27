import { env } from '@/core/config';
import { supabase } from '@/core/lib/supabase';

export interface CoachMessageInput {
  sessionId: string;
  message: string;
  childId?: string;
}

export const coachApi = {
  async sendMessage({ sessionId, message, childId }: CoachMessageInput) {
    const { data: sessionData } = await supabase.auth.getSession();
    const token = sessionData.session?.access_token;

    if (!token) throw new Error('Not authenticated');

    const { data, error } = await supabase.functions.invoke('ai-coach', {
      body: { sessionId, message, childId },
      headers: { Authorization: `Bearer ${token}` },
    });

    if (error) throw error;
    return data as { reply: string; messageId: string };
  },

  async getSessions(userId: string) {
    const { data, error } = await supabase
      .from('coach_sessions')
      .select('*')
      .eq('user_id', userId)
      .order('updated_at', { ascending: false });
    if (error) throw error;
    return data;
  },

  async createSession(userId: string, title: string, childId?: string) {
    const { data, error } = await supabase
      .from('coach_sessions')
      .insert({ user_id: userId, title, child_id: childId ?? null })
      .select()
      .single();
    if (error) throw error;
    return data;
  },

  async getMessages(sessionId: string) {
    const { data, error } = await supabase
      .from('coach_messages')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true });
    if (error) throw error;
    return data;
  },
};

export const analyticsApi = {
  track(event: string, properties?: Record<string, string | number | boolean | null>) {
    if (!env.posthogApiKey) return;
    // PostHog initialized in AnalyticsProvider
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
