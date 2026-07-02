import { useEffect, useRef } from 'react';
import { AppState, type AppStateStatus } from 'react-native';
import { drainOfflineQueue } from '@/core/offline/offline-sync';

const RESUME_DEBOUNCE_MS = 750;

/**
 * Handles foreground resume after backgrounding, phone calls, or interruptions.
 * Debounces offline sync so rapid AppState flips do not stack work.
 */
export function useAppLifecycle() {
  const resumeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const appStateRef = useRef(AppState.currentState);

  useEffect(() => {
    const handleChange = (next: AppStateStatus) => {
      const previous = appStateRef.current;
      appStateRef.current = next;

      if (resumeTimerRef.current) {
        clearTimeout(resumeTimerRef.current);
        resumeTimerRef.current = null;
      }

      const returningToForeground =
        (previous === 'background' || previous === 'inactive') && next === 'active';

      if (returningToForeground) {
        resumeTimerRef.current = setTimeout(() => {
          resumeTimerRef.current = null;
          void drainOfflineQueue().catch(() => undefined);
        }, RESUME_DEBOUNCE_MS);
      }
    };

    const subscription = AppState.addEventListener('change', handleChange);

    return () => {
      subscription.remove();
      if (resumeTimerRef.current) {
        clearTimeout(resumeTimerRef.current);
        resumeTimerRef.current = null;
      }
    };
  }, []);
}
