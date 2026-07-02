import { env } from '@/core/config';
import { supabase } from '@/core/lib/supabase';
import { resolveCoachChildId } from '@/features/coach/lib/session-id';
import type { DailyGuidanceItem, DailyGuidancePlan } from '@/features/guidance/types';
import { FunctionsHttpError } from '@supabase/supabase-js';

export interface DailyGuidanceResponse {
  plan: DailyGuidancePlan;
  items: DailyGuidanceItem[];
  cached: boolean;
  notification_scheduled_for?: string;
}

async function getAccessToken(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  return data.session?.access_token ?? null;
}

async function parseFunctionError(error: unknown): Promise<never> {
  if (error instanceof FunctionsHttpError) {
    const body = (await error.context.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error ?? error.message);
  }
  throw error instanceof Error ? error : new Error('Guidance request failed');
}

export const guidanceApi = {
  async getOrGenerateToday(childId?: string, goals?: string[]): Promise<DailyGuidanceResponse> {
    const token = await getAccessToken();
    if (!token) throw new Error('Not authenticated');

    const { data, error } = await supabase.functions.invoke('generate-daily-guidance', {
      body: {
        childId: resolveCoachChildId(childId),
        goals,
      },
      headers: { Authorization: `Bearer ${token}` },
    });

    if (error) await parseFunctionError(error);
    return data as DailyGuidanceResponse;
  },

  async markItemComplete(itemId: string, completed: boolean) {
    const { error } = await supabase
      .from('daily_guidance_items')
      .update({
        is_completed: completed,
        completed_at: completed ? new Date().toISOString() : null,
      })
      .eq('id', itemId);
    if (error) throw error;
  },

  isRemoteEnabled(): boolean {
    return Boolean(env.supabaseUrl && env.supabaseAnonKey);
  },
};
