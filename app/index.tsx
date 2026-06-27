import { Redirect } from 'expo-router';
import { useAuthStore } from '@/core/stores';
import { shouldBypassOnboarding } from '@/core/config/super-admin';

export default function Index() {
  const { isLoading, isAuthenticated, profile } = useAuthStore();

  if (isLoading) return null;

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/welcome" />;
  }

  if (profile && !profile.onboarding_completed && !shouldBypassOnboarding(profile)) {
    return <Redirect href="/(onboarding)" />;
  }

  return <Redirect href="/(app)/(tabs)" />;
}
