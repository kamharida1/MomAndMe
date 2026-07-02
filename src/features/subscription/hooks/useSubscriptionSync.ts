import { useEffect } from 'react';
import { useAuthStore, useSubscriptionStore } from '@/core/stores';
import { devWarn } from '@/core/lib/dev-log';
import {
  addRevenueCatCustomerInfoListener,
  initializeRevenueCat,
  logoutRevenueCat,
  subscriptionApi,
} from '@/features/subscription/api/subscription-api';

export function useSubscriptionSync() {
  const userId = useAuthStore((state) => state.user?.id);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  useEffect(() => {
    if (!isAuthenticated || !userId) {
      void logoutRevenueCat();
      useSubscriptionStore.getState().reset();
      return;
    }

    let cancelled = false;
    let removeListener: (() => void) | undefined;

    const sync = async () => {
      try {
        await initializeRevenueCat(userId);
        if (cancelled) return;

        removeListener = await addRevenueCatCustomerInfoListener();
        if (cancelled) return;

        await subscriptionApi.getCustomerInfo();
      } catch (error) {
        devWarn('[RevenueCat] Subscription sync failed', error);
      }
    };

    void sync();

    return () => {
      cancelled = true;
      removeListener?.();
    };
  }, [isAuthenticated, userId]);
}
