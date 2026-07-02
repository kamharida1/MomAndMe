import { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Redirect, router } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  BodyText,
  Button,
  Heading,
  MotionView,
} from '@/shared/components/ui';
import { useAuthStore } from '@/core/stores';
import { shouldBypassOnboarding } from '@/core/config/super-admin';
import { useAppGate } from '@/core/hooks/useAppGate';
import { LogoBadge } from '@/features/auth/components/welcome-components';

const SPLASH_MIN_MS = 800;
const AUTH_TIMEOUT_MS = 8000;

export default function Index() {
  const { isLoading, isAuthenticated, profile } = useAuthStore();
  const { needsMaintenance, needsForceUpdate } = useAppGate();
  const [ready, setReady] = useState(false);
  const [timedOut, setTimedOut] = useState(false);

  useEffect(() => {
    const minTimer = setTimeout(() => setReady(true), SPLASH_MIN_MS);
    const timeoutTimer = setTimeout(() => setTimedOut(true), AUTH_TIMEOUT_MS);
    return () => {
      clearTimeout(minTimer);
      clearTimeout(timeoutTimer);
    };
  }, []);

  if (needsMaintenance) {
    return <Redirect href={'/(system)/maintenance' as never} />;
  }

  if (needsForceUpdate) {
    return <Redirect href={'/(system)/force-update' as never} />;
  }

  const resolving = isLoading || !ready;

  if (resolving && !timedOut) {
    return (
      <AnimatedScreen ambient={false}>
        <AnimatedScreenBody className="flex-1 justify-center items-center">
          <MotionView delay={0} variant="zoomIn">
            <LogoBadge />
          </MotionView>
          <MotionView delay={120} variant="fadeIn">
            <Heading className="text-center text-2xl">Mama & Me</Heading>
            <BodyText muted className="text-center mt-2">Loading your journey…</BodyText>
          </MotionView>
        </AnimatedScreenBody>
      </AnimatedScreen>
    );
  }

  if (timedOut && isLoading) {
    return (
      <AnimatedScreen ambient={false}>
        <AnimatedScreenBody className="flex-1 justify-center items-center px-6">
          <LogoBadge />
          <Heading className="text-center text-xl mb-2">Connection slow</Heading>
          <BodyText muted className="text-center mb-6">
            We couldn&apos;t verify your session. Check your connection and try again.
          </BodyText>
          <Button title="Retry" fullWidth onPress={() => router.replace('/')} />
          <View style={{ marginTop: 12, width: '100%' }}>
            <Button title="Continue offline" variant="outline" fullWidth onPress={() => router.replace('/(auth)/welcome')} />
          </View>
        </AnimatedScreenBody>
      </AnimatedScreen>
    );
  }

  if (!isAuthenticated) {
    return <Redirect href="/(auth)/welcome" />;
  }

  if (profile && !profile.onboarding_completed && !shouldBypassOnboarding(profile)) {
    return <Redirect href="/(onboarding)" />;
  }

  return <Redirect href="/(app)/(tabs)" />;
}
