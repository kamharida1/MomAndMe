import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuthStore, useAppStore } from '@/core/stores';
import { useNetworkStatus } from '@/core/hooks/useNetworkStatus';
import { useActiveChild } from '@/features/child/hooks/useActiveChild';
import { childrenApi } from '@/features/children/api/children-api';
import { getDailyTip } from '@/features/guidance/data/daily-tips';
import { FALLBACK_DAILY_TIP } from '@/features/dashboard/data/fallback-tip';
import { getChildAge, getLifeStage } from '@/shared/utils/age';
import type { Child } from '@/core/types/database';
import type { DailyTip } from '@/features/guidance/data/daily-tips';

export type HomeDashboardStatus = 'loading' | 'loaded' | 'refreshing' | 'error';

export function useHomeDashboard() {
  const { user, profile } = useAuthStore();
  const { children, setActiveChildId } = useAppStore();
  const activeChild = useActiveChild();
  const { isOnline, isOffline } = useNetworkStatus();
  const [status, setStatus] = useState<HomeDashboardStatus>('loading');
  const [error, setError] = useState<string | null>(null);
  const [lastFetchedAt, setLastFetchedAt] = useState<string | null>(null);

  const load = useCallback(
    async (refreshing = false) => {
      if (!user?.id) {
        setStatus('loaded');
        return;
      }

      setStatus(refreshing ? 'refreshing' : children.length === 0 ? 'loading' : 'loaded');
      setError(null);

      try {
        if (isOnline) {
          await childrenApi.syncToStore(user.id);
          setLastFetchedAt(new Date().toISOString());
        } else if (children.length === 0) {
          throw new Error('No connection and no saved children.');
        }
        setStatus('loaded');
      } catch (err) {
        if (children.length > 0) {
          setStatus('loaded');
          setError((err as Error).message);
        } else {
          setStatus('error');
          setError((err as Error).message);
        }
      }
    },
    [user?.id, isOnline, children.length]
  );

  useEffect(() => {
    void load();
  }, [user?.id, isOnline]);

  const refresh = useCallback(() => load(true), [load]);

  const dailyTip: DailyTip = useMemo(() => {
    if (!activeChild) return FALLBACK_DAILY_TIP;
    const stage = getLifeStage(activeChild.birth_date);
    const dayOfYear = Math.floor(
      (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
    );
    const tip = getDailyTip(stage, dayOfYear);
    return tip ?? FALLBACK_DAILY_TIP;
  }, [activeChild]);

  const age = activeChild ? getChildAge(activeChild.birth_date) : null;
  const stage = activeChild ? getLifeStage(activeChild.birth_date) : null;
  const firstName = profile?.full_name?.split(' ')[0];
  const isStale = isOffline && !!lastFetchedAt;

  return {
    status,
    error,
    refresh,
    children,
    activeChild,
    setActiveChildId,
    dailyTip,
    age,
    stage,
    firstName,
    isOffline,
    isStale,
    lastFetchedAt,
    hasChildren: children.length > 0,
  };
}
