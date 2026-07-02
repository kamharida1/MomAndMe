import { useCallback, useMemo, useState } from 'react';
import { Alert, Linking, Platform } from 'react-native';
import { router } from 'expo-router';
import * as ImagePicker from 'expo-image-picker';
import * as Notifications from 'expo-notifications';
import { pushApi } from '@/features/notifications/api/push-api';
import { authApi } from '@/features/auth/api/auth-api';
import { useAuthStore, useAppStore } from '@/core/stores';
import {
  ONBOARDING_PERMISSIONS,
  type PermissionId,
  type PermissionStatus,
} from '@/features/onboarding/data/permissions';

type ScreenState = 'ready' | 'submitting';

const initialStatus = (): Record<PermissionId, PermissionStatus> => ({
  notifications: 'undetermined',
  camera: 'undetermined',
  health: 'undetermined',
});

export function usePermissionsOnboarding() {
  const { user, setProfile } = useAuthStore();
  const notificationsOptIn = useAppStore((s) => s.notificationsOptIn);
  const [statuses, setStatuses] = useState(initialStatus);
  const [screenState, setScreenState] = useState<ScreenState>('ready');

  const setStatus = (id: PermissionId, status: PermissionStatus) => {
    setStatuses((prev) => ({ ...prev, [id]: status }));
  };

  const requestPermission = useCallback(async (id: PermissionId) => {
    try {
      if (id === 'notifications') {
        const { status } = await Notifications.requestPermissionsAsync();
        setStatus('notifications', status === 'granted' ? 'granted' : 'denied');
        if (status === 'granted' && user?.id) {
          void pushApi.registerPushToken(user.id).catch(() => undefined);
        }
        if (status === 'denied') {
          Alert.alert(
            'Notifications disabled',
            'You can enable notifications later in Settings.',
            [
              { text: 'Not now', style: 'cancel' },
              { text: 'Open Settings', onPress: () => Linking.openSettings() },
            ]
          );
        }
        return;
      }

      if (id === 'camera') {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        const media = await ImagePicker.requestMediaLibraryPermissionsAsync();
        const granted = status === 'granted' || media.status === 'granted';
        setStatus('camera', granted ? 'granted' : 'denied');
        if (!granted) {
          Alert.alert(
            'Camera access denied',
            'You can enable camera access in Settings to add photos.',
            [
              { text: 'Not now', style: 'cancel' },
              { text: 'Open Settings', onPress: () => Linking.openSettings() },
            ]
          );
        }
        return;
      }

      if (id === 'health') {
        if (Platform.OS === 'ios') {
          Alert.alert(
            'Coming soon',
            'Apple Health integration will be available in a future update. You can continue without it.'
          );
        }
        setStatus('health', 'granted');
      }
    } catch (error) {
      Alert.alert('Permission error', (error as Error).message);
    }
  }, [user?.id]);

  const skipPermission = (id: PermissionId) => {
    setStatus(id, 'denied');
  };

  const completeOnboarding = async () => {
    if (!user?.id) {
      useAppStore.getState().setOnboardingComplete(true);
      router.replace('/(app)/(tabs)');
      return;
    }

    setScreenState('submitting');
    try {
      const profile = await authApi.completeOnboarding(user.id);
      setProfile(profile);
      useAppStore.getState().setOnboardingComplete(true);
      router.replace('/(app)/(tabs)');
    } catch (error) {
      setScreenState('ready');
      Alert.alert('Could not finish setup', (error as Error).message, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Retry', onPress: () => void completeOnboarding() },
      ]);
    }
  };

  const permissions = useMemo(
    () =>
      ONBOARDING_PERMISSIONS.filter(
        (permission) => permission.id !== 'notifications' || notificationsOptIn
      ),
    [notificationsOptIn]
  );

  return {
    permissions,
    statuses,
    notificationsOptIn,
    requestPermission,
    skipPermission,
    completeOnboarding,
    isSubmitting: screenState === 'submitting',
  };
}
