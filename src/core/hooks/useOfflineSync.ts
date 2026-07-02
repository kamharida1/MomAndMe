import { useEffect, useRef } from 'react';
import { useAuthStore, useOfflineStore } from '@/core/stores';
import { useNetworkStatus } from '@/core/hooks/useNetworkStatus';
import { drainOfflineQueue } from '@/core/offline/offline-sync';

const RETRY_MS = 30_000;

/** Drains the offline mutation queue when the user is authenticated and online. */
export function useOfflineSync() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const queueLength = useOfflineStore((state) => state.queue.length);
  const { isOnline } = useNetworkStatus();
  const isSyncing = useRef(false);
  const retryTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !isOnline || queueLength === 0) {
      if (retryTimerRef.current) {
        clearTimeout(retryTimerRef.current);
        retryTimerRef.current = null;
      }
      return;
    }

    const scheduleRetry = () => {
      if (retryTimerRef.current) clearTimeout(retryTimerRef.current);
      retryTimerRef.current = setTimeout(() => {
        retryTimerRef.current = null;
        void runDrain();
      }, RETRY_MS);
    };

    const runDrain = async () => {
      if (isSyncing.current) return;
      if (!useOfflineStore.getState().queue.length) return;

      isSyncing.current = true;
      try {
        const { processed, failed } = await drainOfflineQueue();
        const remaining = useOfflineStore.getState().queue.length;
        if (remaining > 0 && (failed > 0 || processed === 0)) {
          scheduleRetry();
        }
      } catch (error) {
        if (__DEV__) console.warn('[OfflineSync] Drain failed', error);
        scheduleRetry();
      } finally {
        isSyncing.current = false;
        if (useOfflineStore.getState().queue.length > 0 && !retryTimerRef.current) {
          void runDrain();
        }
      }
    };

    void runDrain();

    return () => {
      if (retryTimerRef.current) {
        clearTimeout(retryTimerRef.current);
        retryTimerRef.current = null;
      }
    };
  }, [isAuthenticated, isOnline, queueLength]);
}
