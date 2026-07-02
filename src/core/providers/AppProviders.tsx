import { useEffect, type ReactNode } from 'react';
import { View } from 'react-native';
import {
  useFonts,
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  Inter_700Bold,
} from '@expo-google-fonts/inter';
import * as SplashScreen from 'expo-splash-screen';
import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { queryClient, asyncStoragePersister } from '@/core/lib/query-client';
import { useAuthListener } from '@/features/auth/hooks/useAuth';
import { useSubscriptionSync } from '@/features/subscription/hooks/useSubscriptionSync';
import { useOfflineSync } from '@/core/hooks/useOfflineSync';
import { useAppLifecycle } from '@/core/hooks/useAppLifecycle';
import { usePushNotifications } from '@/features/notifications/hooks/usePushNotifications';
import { usePushNotificationResponses } from '@/features/notifications/hooks/usePushNotificationResponses';
import { useDeepLinks } from '@/core/hooks/useDeepLinks';
import { NetworkStatusProvider } from '@/core/providers/NetworkStatusProvider';
import { assertProductionConfig } from '@/core/config/validate-production';
import { ErrorBoundary } from '@/core/components/ErrorBoundary';
import { initAnalytics } from '@/core/lib/analytics';
import { initErrorMonitoring } from '@/core/lib/error-monitoring';

initErrorMonitoring();
initAnalytics();
assertProductionConfig();

SplashScreen.preventAutoHideAsync().catch(() => undefined);

function AuthSync({ children }: { children: ReactNode }) {
  useAuthListener();
  useSubscriptionSync();
  useOfflineSync();
  useAppLifecycle();
  usePushNotifications();
  usePushNotificationResponses();
  useDeepLinks();
  return <>{children}</>;
}

function FontGate({ children }: { children: ReactNode }) {
  const [fontsLoaded, fontError] = useFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Inter_700Bold,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync().catch(() => undefined);
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return <View style={{ flex: 1, backgroundColor: '#F2F3F3' }} />;
  }

  return <>{children}</>;
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{ persister: asyncStoragePersister }}
    >
      <NetworkStatusProvider>
        <FontGate>
          <ErrorBoundary>
            <AuthSync>{children}</AuthSync>
          </ErrorBoundary>
        </FontGate>
      </NetworkStatusProvider>
    </PersistQueryClientProvider>
  );
}
