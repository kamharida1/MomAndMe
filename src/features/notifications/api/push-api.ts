import { Platform } from 'react-native';
import Constants from 'expo-constants';
import * as Notifications from 'expo-notifications';
import { supabase } from '@/core/lib/supabase';
import { env } from '@/core/config';
import { devWarn } from '@/core/lib/dev-log';
import { isExpoGo } from '@/core/lib/runtime';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

function getExpoProjectId(): string | null {
  const projectId = Constants.expoConfig?.extra?.eas?.projectId;
  if (!projectId || projectId === 'your-eas-project-id') return null;
  return projectId;
}

export const pushApi = {
  isRemoteEnabled(): boolean {
    return Boolean(env.supabaseUrl && env.supabaseAnonKey);
  },

  async registerPushToken(userId: string): Promise<boolean> {
    if (!this.isRemoteEnabled() || isExpoGo || Platform.OS === 'web') {
      return false;
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;
    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      return false;
    }

    const projectId = getExpoProjectId();
    if (!projectId) {
      devWarn('[Push] Configure extra.eas.projectId in app.json for push tokens');
      return false;
    }

    const tokenResult = await Notifications.getExpoPushTokenAsync({ projectId });
    const platform = Platform.OS === 'ios' ? 'ios' : 'android';

    const { error } = await supabase.from('push_tokens').upsert(
      {
        user_id: userId,
        token: tokenResult.data,
        platform,
        provider: 'expo',
        device_id: Constants.sessionId ?? null,
        last_seen_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,token' }
    );

    if (error) throw error;
    return true;
  },

  async unregisterPushTokens(userId: string): Promise<void> {
    if (!this.isRemoteEnabled() || isExpoGo || Platform.OS === 'web') return;

    const { error } = await supabase.from('push_tokens').delete().eq('user_id', userId);
    if (error) throw error;
  },
};
