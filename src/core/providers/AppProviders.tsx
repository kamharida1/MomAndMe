import { PersistQueryClientProvider } from '@tanstack/react-query-persist-client';
import { queryClient, asyncStoragePersister } from '@/core/lib/query-client';
import { useAuthListener } from '@/features/auth/hooks/useAuth';
import { initAnalytics } from '@/core/lib/analytics';
import { initErrorMonitoring } from '@/core/lib/error-monitoring';
import { type ReactNode } from 'react';

initErrorMonitoring();
initAnalytics();

function AuthSync({ children }: { children: ReactNode }) {
  useAuthListener();
  return <>{children}</>;
}

export function AppProviders({ children }: { children: ReactNode }) {
  return (
    <PersistQueryClientProvider
      client={queryClient}
      persistOptions={{ persister: asyncStoragePersister }}
    >
      <AuthSync>{children}</AuthSync>
    </PersistQueryClientProvider>
  );
}
