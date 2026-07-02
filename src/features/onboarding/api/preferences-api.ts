import { useAppStore } from '@/core/stores';
import { authApi } from '@/features/auth/api/auth-api';

export const preferencesApi = {
  async saveGoals(userId: string, goals: string[], notificationsOptIn: boolean) {
    const { setOnboardingGoals, setNotificationsOptIn } = useAppStore.getState();
    setOnboardingGoals(goals);
    setNotificationsOptIn(notificationsOptIn);

    await authApi.saveUserPreferences(userId, { goals, notificationsOptIn });
    await authApi.updateProfile(userId, {
      locale: 'en',
    });
  },
};
