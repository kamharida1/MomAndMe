import { format } from 'date-fns';
import { supabase } from '@/core/lib/supabase';
import { env } from '@/core/config';
import type { HealthCheckIn } from '@/features/health/stores/health-store';

async function getUserId(): Promise<string | null> {
  const { data } = await supabase.auth.getSession();
  return data.session?.user?.id ?? null;
}

export const healthApi = {
  isRemoteEnabled(): boolean {
    return Boolean(env.supabaseUrl && env.supabaseAnonKey);
  },

  async ensureMotherProfile(userId: string) {
    const { error } = await supabase.from('mothers').upsert({ id: userId }, { onConflict: 'id' });
    if (error) throw error;
  },

  async syncCheckIn(checkIn: HealthCheckIn): Promise<void> {
    if (!this.isRemoteEnabled()) return;

    const userId = await getUserId();
    if (!userId) return;

    await this.ensureMotherProfile(userId);

    const row = {
      mother_id: userId,
      logged_at: checkIn.date,
      mood: checkIn.mood,
      sleep_hours: checkIn.sleep,
      energy_level: checkIn.energy,
      pain_level: checkIn.pain,
      notes: checkIn.notes ?? null,
    };

    if (checkIn.weightKg != null && checkIn.weightKg > 0) {
      const { error } = await supabase.from('weight_logs').upsert(
        {
          ...row,
          weight_kg: checkIn.weightKg,
        },
        { onConflict: 'mother_id,logged_at' }
      );
      if (error) throw error;
      return;
    }

    const { data: existing } = await supabase
      .from('weight_logs')
      .select('id, weight_kg')
      .eq('mother_id', userId)
      .eq('logged_at', checkIn.date)
      .is('deleted_at', null)
      .maybeSingle();

    if (existing?.weight_kg) {
      const { error } = await supabase
        .from('weight_logs')
        .update({
          mood: checkIn.mood,
          sleep_hours: checkIn.sleep,
          energy_level: checkIn.energy,
          pain_level: checkIn.pain,
          notes: checkIn.notes ?? null,
        })
        .eq('id', existing.id);
      if (error) throw error;
    }
  },

  async syncTodayCheckIn(data: Omit<HealthCheckIn, 'date'>): Promise<void> {
    const checkIn: HealthCheckIn = {
      ...data,
      date: format(new Date(), 'yyyy-MM-dd'),
    };

    await this.syncCheckIn(checkIn);
  },
};
