import { router } from 'expo-router';
import { resolveDeepLinkPath } from '@/navigation/deep-links';
import { resolveNotificationRoute } from '@/shared/utils/safe-route';
import { useAuthStore } from '@/core/stores';

/** Pure push-tap routing — testable without mounting the hook. */
export function navigateFromNotificationData(
  data: Record<string, unknown> | undefined,
  options?: { isAuthenticated?: boolean }
): string | undefined {
  const isAuthenticated = options?.isAuthenticated ?? useAuthStore.getState().isAuthenticated;
  if (!isAuthenticated) return undefined;

  const actionUrl = data?.action_url;
  if (typeof actionUrl !== 'string' || !actionUrl.trim()) return undefined;

  const route =
    resolveDeepLinkPath(actionUrl) ?? resolveNotificationRoute(actionUrl) ?? undefined;
  if (route) {
    router.push(route as never);
  }
  return route;
}
