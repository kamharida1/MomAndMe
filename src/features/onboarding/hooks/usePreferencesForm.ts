import { useState } from 'react';
import { Alert } from 'react-native';
import { router } from 'expo-router';
import NetInfo from '@react-native-community/netinfo';
import { useAuthStore, useAppStore, useOfflineStore } from '@/core/stores';
import { preferencesApi } from '@/features/onboarding/api/preferences-api';
import { ONBOARDING_GOALS } from '@/features/onboarding/data/onboarding-goals';

type ScreenState = 'ready' | 'submitting';

export function usePreferencesForm() {
  const { user } = useAuthStore();
  const storedGoals = useAppStore((s) => s.onboardingGoals);
  const storedNotifications = useAppStore((s) => s.notificationsOptIn);
  const [selected, setSelected] = useState<string[]>(storedGoals);
  const [notificationsOptIn, setNotificationsOptIn] = useState(storedNotifications);
  const [screenState, setScreenState] = useState<ScreenState>('ready');
  const [showEmptyHint, setShowEmptyHint] = useState(false);

  const toggleGoal = (goalId: string) => {
    setShowEmptyHint(false);
    setSelected((prev) =>
      prev.includes(goalId) ? prev.filter((id) => id !== goalId) : [...prev, goalId]
    );
  };

  const finish = async (force = false) => {
    if (!force && selected.length === 0) {
      setShowEmptyHint(true);
      Alert.alert(
        'Select your priorities',
        'Choose at least one goal to personalize your feed, or continue anyway.',
        [
          { text: 'Select goals', style: 'cancel' },
          { text: 'Continue anyway', onPress: () => void finish(true) },
        ]
      );
      return false;
    }

    if (!user?.id) {
      router.push('/(onboarding)/permissions' as never);
      return true;
    }

    setScreenState('submitting');

    try {
      const net = await NetInfo.fetch();
      if (!net.isConnected) {
        useOfflineStore.getState().enqueue({
          type: 'onboarding_preferences',
          payload: { goals: selected, notificationsOptIn },
        });
        useAppStore.getState().setOnboardingGoals(selected);
        useAppStore.getState().setNotificationsOptIn(notificationsOptIn);
        Alert.alert(
          'Saved offline',
          'Your preferences will sync when you are back online.'
        );
        router.push('/(onboarding)/permissions' as never);
        return true;
      }

      await preferencesApi.saveGoals(user.id, selected, notificationsOptIn);
      setScreenState('ready');
      router.push('/(onboarding)/permissions' as never);
      return true;
    } catch (error) {
      setScreenState('ready');
      Alert.alert('Could not save preferences', (error as Error).message, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Retry', onPress: () => void finish(force) },
      ]);
      return false;
    }
  };

  return {
    goals: ONBOARDING_GOALS,
    selected,
    notificationsOptIn,
    setNotificationsOptIn,
    toggleGoal,
    finish,
    screenState,
    showEmptyHint,
    isSubmitting: screenState === 'submitting',
  };
}
