import { useEffect } from 'react';
import { useAuthStore, useAppStore } from '@/core/stores';
import { pushApi } from '@/features/notifications/api/push-api';
import {
  hasAnyNotificationTypeEnabled,
  useNotificationPrefsStore,
} from '@/features/settings/stores/notification-prefs-store';

/** Registers the device push token when the user is signed in and opted in. */
export function usePushNotifications() {
  const userId = useAuthStore((state) => state.user?.id);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const notificationsOptIn = useAppStore((state) => state.notificationsOptIn);
  const typePrefs = useNotificationPrefsStore((state) => state.enabled);

  useEffect(() => {
    if (!isAuthenticated || !userId || !notificationsOptIn) return;
    if (!hasAnyNotificationTypeEnabled(typePrefs)) return;

    void pushApi.registerPushToken(userId).catch((error) => {
      if (__DEV__) console.warn('[Push] Token registration failed', error);
    });
  }, [isAuthenticated, userId, notificationsOptIn, typePrefs]);
}
