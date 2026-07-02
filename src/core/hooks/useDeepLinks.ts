import { useEffect } from 'react';
import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { resolveDeepLinkPath } from '@/navigation/deep-links';
import { parseAuthTokensFromUrl } from '@/features/auth/utils/auth-linking';
import { authApi } from '@/features/auth/api/auth-api';
import { useAuthStore } from '@/core/stores';

async function handleIncomingUrl(url: string, isAuthenticated: boolean) {
  const tokens = await parseAuthTokensFromUrl(url);
  if (tokens) {
    await authApi.setSessionFromTokens(tokens.accessToken, tokens.refreshToken);
    if (tokens.type === 'recovery') {
      router.push('/(auth)/reset-password' as never);
    }
    return;
  }

  if (!isAuthenticated) return;

  const route = resolveDeepLinkPath(url);
  if (route) {
    router.push(route as never);
  }
}

/** Handles auth recovery links and in-app notification deep links. */
export function useDeepLinks() {
  useEffect(() => {
    const onUrl = (url: string) => {
      void handleIncomingUrl(url, useAuthStore.getState().isAuthenticated);
    };

    Linking.getInitialURL().then((url) => {
      if (url) onUrl(url);
    });

    const subscription = Linking.addEventListener('url', ({ url }) => onUrl(url));
    return () => subscription.remove();
  }, []);
}
