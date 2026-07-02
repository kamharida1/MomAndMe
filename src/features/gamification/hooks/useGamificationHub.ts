import { useCallback, useEffect, useState } from 'react';
import { gamificationApi } from '@/features/gamification/api/gamification-api';
import { buildOfflineDashboard } from '@/features/gamification/lib/offline-gamification';
import type {
  ActivityResult,
  GamificationDashboard,
  RecordActivityInput,
} from '@/features/gamification/types';

export function useGamificationHub() {
  const [dashboard, setDashboard] = useState<GamificationDashboard | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastResult, setLastResult] = useState<ActivityResult | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      if (gamificationApi.isRemoteEnabled()) {
        const data = await gamificationApi.getDashboard();
        setDashboard(data);
      } else {
        setDashboard(buildOfflineDashboard());
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load gamification');
      setDashboard(buildOfflineDashboard());
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  const recordActivity = useCallback(
    async (input: RecordActivityInput) => {
      if (!gamificationApi.isRemoteEnabled()) {
        return null;
      }
      const result = await gamificationApi.recordActivity(input);
      setLastResult(result);
      await load();
      return result;
    },
    [load]
  );

  const completeChallenge = useCallback(
    async (slug: string, value: number) => {
      const today = new Date().toISOString().slice(0, 10);
      return recordActivity({
        eventType: 'challenge_complete',
        challengeSlug: slug,
        value,
        idempotencyKey: `${slug}:${today}:${value}`,
      });
    },
    [recordActivity]
  );

  const checkIn = useCallback(async () => {
    const today = new Date().toISOString().slice(0, 10);
    return recordActivity({
      eventType: 'daily_check_in',
      idempotencyKey: `check-in:${today}`,
    });
  }, [recordActivity]);

  const redeemReward = useCallback(
    async (slug: string) => {
      if (!gamificationApi.isRemoteEnabled()) return null;
      await gamificationApi.redeemReward(slug);
      await load();
      return true;
    },
    [load]
  );

  return {
    dashboard,
    loading,
    error,
    lastResult,
    refresh: load,
    recordActivity,
    completeChallenge,
    checkIn,
    redeemReward,
    isRemote: gamificationApi.isRemoteEnabled(),
  };
}
