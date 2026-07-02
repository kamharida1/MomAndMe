import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuthStore, useAppStore } from '@/core/stores';
import { useNetworkStatus } from '@/core/hooks/useNetworkStatus';
import { useActiveChild } from '@/features/child/hooks/useActiveChild';
import { useDisplayChildren } from '@/features/children/hooks/useDisplayChildren';
import { childrenApi } from '@/features/children/api/children-api';
import { getMockActivityForChild } from '@/features/child/data/mock-activity';
import { getChildAge, getLifeStage } from '@/shared/utils/age';
import type { Child } from '@/core/types/database';
import type { ActivityItem } from '@/features/child/data/mock-activity';

export type ChildOverviewStatus = 'loading' | 'loaded' | 'refreshing' | 'error';

export function useChildOverview() {
  const { user } = useAuthStore();
  const { children, setActiveChildId } = useAppStore();
  const displayChildren = useDisplayChildren();
  const activeChild = useActiveChild();
  const { isOnline } = useNetworkStatus();
  const [status, setStatus] = useState<ChildOverviewStatus>('loading');
  const [error, setError] = useState<string | null>(null);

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

  const activity: ActivityItem[] = useMemo(() => {
    if (!activeChild) return [];
    return getMockActivityForChild(activeChild.name);
  }, [activeChild]);

  const age = activeChild ? getChildAge(activeChild.birth_date) : null;
  const stage = activeChild ? getLifeStage(activeChild.birth_date) : null;

  return {
    status,
    error,
    refresh: () => load(true),
    children,
    activeChild,
    setActiveChildId,
    activity,
    age,
    stage,
    hasChildren: children.length > 0,
    hasMultipleChildren: displayChildren.length > 1,
  };
}
