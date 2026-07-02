import { useEffect } from 'react';
import * as Notifications from 'expo-notifications';
import { navigateFromNotificationData } from '@/features/notifications/lib/push-routing';

/** Routes the user when they tap a push notification. */
export function usePushNotificationResponses() {
  useEffect(() => {
    const handleResponse = (response: Notifications.NotificationResponse | null) => {
      if (!response) return;
      navigateFromNotificationData(
        response.notification.request.content.data as Record<string, unknown> | undefined
      );
    };

    void Notifications.getLastNotificationResponseAsync().then(handleResponse);

    const subscription = Notifications.addNotificationResponseReceivedListener(handleResponse);
    return () => subscription.remove();
  }, []);
}
