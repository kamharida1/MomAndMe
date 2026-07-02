import type { ReactNode } from 'react';
import { Redirect, useSegments } from 'expo-router';
import { LoadingSkeleton } from '@/shared/components/ui';
import { shouldBypassOnboarding } from '@/core/config/super-admin';
import { useAuthStore } from '@/core/stores';

const AUTH_ROUTES_WHILE_SIGNED_IN = new Set(['reset-password', 'verify-email']);

export function AppNavigationGate({ children }: { children: ReactNode }) {
  const { isLoading, isAuthenticated, profile } = useAuthStore();

  if (isLoading) {
    return <LoadingSkeleton message="Loading…" />;
  }

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/welcome" />;
  }

  if (profile && !profile.onboarding_completed && !shouldBypassOnboarding(profile)) {
    return <Redirect href="/(onboarding)" />;
  }

  return <>{children}</>;
}

export function AuthNavigationGate({ children }: { children: ReactNode }) {
  const { isLoading, isAuthenticated } = useAuthStore();
  const segments = useSegments();
  const currentScreen = segments[segments.length - 1];
  const allowWhileSignedIn = AUTH_ROUTES_WHILE_SIGNED_IN.has(currentScreen ?? '');

  if (isLoading) {
    return <LoadingSkeleton message="Loading…" />;
  }

  if (isAuthenticated && !allowWhileSignedIn) {
    return <Redirect href="/" />;
  }

  return <>{children}</>;
}

export function OnboardingNavigationGate({ children }: { children: ReactNode }) {
  const { isLoading, isAuthenticated, profile } = useAuthStore();

  if (isLoading) {
    return <LoadingSkeleton message="Loading…" />;
  }

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/welcome" />;
  }

  if (profile?.onboarding_completed || shouldBypassOnboarding(profile)) {
    return <Redirect href="/(app)/(tabs)" />;
  }

  return <>{children}</>;
}
