import { env } from '@/core/config';
import { supabase } from '@/core/lib/supabase';
import type {
  ActivityResult,
  GamificationDashboard,
  RecordActivityInput,
} from '@/features/gamification/types';
import { FunctionsHttpError } from '@supabase/supabase-js';

async function getAccessToken(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

async function parseFunctionError(error: unknown): Promise<never> {
  if (error instanceof FunctionsHttpError) {
    const body = (await error.context.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error ?? error.message);
  }
  throw error instanceof Error ? error : new Error('Gamification request failed');
}

export const gamificationApi = {
  isRemoteEnabled(): boolean {
    return Boolean(env.supabaseUrl && env.supabaseAnonKey && env.gamificationEnabled);
  },

  async getDashboard(): Promise<GamificationDashboard> {
    const token = await getAccessToken();
    if (!token) throw new Error('Not authenticated');

    const { data, error } = await supabase.rpc('get_gamification_dashboard');
    if (error) throw error;
    return data as GamificationDashboard;
  },

  async recordActivity(input: RecordActivityInput): Promise<ActivityResult> {
    const token = await getAccessToken();
    if (!token) throw new Error('Not authenticated');

    const { data, error } = await supabase.rpc('record_gamification_activity', {
      p_event_type: input.eventType,
      p_challenge_slug: input.challengeSlug ?? null,
      p_value: input.value ?? null,
      p_metadata: input.metadata ?? {},
      p_idempotency_key: input.idempotencyKey ?? null,
    });

    if (error) throw error;
    return data as ActivityResult;
  },

  async redeemReward(rewardSlug: string) {
    const token = await getAccessToken();
    if (!token) throw new Error('Not authenticated');

    const { data, error } = await supabase.rpc('redeem_gamification_reward', {
      p_reward_slug: rewardSlug,
    });
    if (error) throw error;
    return data as { reward_slug: string; points_spent: number; spendable_points: number };
  },

  async recordViaEdge(input: RecordActivityInput): Promise<ActivityResult> {
    const token = await getAccessToken();
    if (!token) throw new Error('Not authenticated');

    const { data, error } = await supabase.functions.invoke('gamification-record', {
      body: {
        eventType: input.eventType,
        challengeSlug: input.challengeSlug,
        value: input.value,
        metadata: input.metadata,
        idempotencyKey: input.idempotencyKey,
      },
      headers: { Authorization: `Bearer ${token}` },
    });

    if (error) await parseFunctionError(error);
    return (data as { result: ActivityResult }).result;
  },
};
