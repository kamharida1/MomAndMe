import { useAuthStore, useOfflineStore } from '@/core/stores';
import { getIsOnline } from '@/core/hooks/useNetworkStatus';
import { healthApi } from '@/features/health/api/health-api';
import { preferencesApi } from '@/features/onboarding/api/preferences-api';
import type { HealthCheckIn } from '@/features/health/stores/health-store';

const MAX_RETRIES = 5;

type OfflineQueueItem = ReturnType<typeof useOfflineStore.getState>['queue'][number];

async function processQueueItem(item: OfflineQueueItem): Promise<void> {
  switch (item.type) {
    case 'health_check_in': {
      const payload = item.payload as Omit<HealthCheckIn, 'date'>;
      await healthApi.syncTodayCheckIn(payload);
      return;
    }
    case 'onboarding_preferences': {
      const userId = useAuthStore.getState().user?.id;
      if (!userId) throw new Error('Not authenticated');

      const { goals, notificationsOptIn } = item.payload as {
        goals: string[];
        notificationsOptIn: boolean;
      };
      await preferencesApi.saveGoals(userId, goals, notificationsOptIn);
      return;
    }
    default:
      console.warn('[OfflineSync] Dropping unknown queue item type:', item.type);
  }
}

export async function drainOfflineQueue(): Promise<{ processed: number; failed: number }> {
  const online = await getIsOnline();
  if (!online) return { processed: 0, failed: 0 };

  const { queue, dequeue, incrementRetries, setLastSync } = useOfflineStore.getState();
  if (queue.length === 0) return { processed: 0, failed: 0 };

  let processed = 0;
  let failed = 0;

  for (const item of [...queue]) {
    if (item.retries >= MAX_RETRIES) {
      dequeue(item.id);
      failed += 1;
      continue;
    }

    try {
      await processQueueItem(item);
      dequeue(item.id);
      processed += 1;
    } catch (error) {
      incrementRetries(item.id);
      failed += 1;
      if (__DEV__) {
        console.warn('[OfflineSync] Failed to process queue item', item.type, error);
      }
    }
  }

  if (processed > 0) {
    setLastSync(new Date().toISOString());
  }

  return { processed, failed };
}
