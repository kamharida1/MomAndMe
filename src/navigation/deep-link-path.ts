import { isSafeInAppRoute, resolveNotificationRoute } from '@/shared/utils/safe-route';

const APP_PREFIX = '/(app)';

const SHORT_APP_PATH_PREFIXES = [
  '/child/',
  '/challenges/',
  '/nutrition/',
  '/health/',
  '/coach',
  '/community/',
  '/notifications',
  '/daily-guidance',
  '/daily-tasks',
  '/gamification',
  '/paywall',
  '/subscription',
  '/settings',
] as const;

/** Pure path normalization — safe to unit test without expo-linking. */
export function normalizeDeepLinkPath(inputPath: string): string | undefined {
  let path = inputPath.trim();
  if (!path) return undefined;

  if (!path.startsWith('/')) {
    path = `/${path}`;
  }

  if (path.startsWith('/(app)/') || path.startsWith('/(auth)/') || path.startsWith('/(onboarding)/')) {
    return isSafeInAppRoute(path) ? path : undefined;
  }

  if (
    SHORT_APP_PATH_PREFIXES.some(
      (prefix) => path === prefix.replace(/\/$/, '') || path.startsWith(prefix)
    )
  ) {
    return resolveNotificationRoute(`${APP_PREFIX}${path}`);
  }

  if (path.startsWith('/(tabs)/')) {
    return resolveNotificationRoute(`${APP_PREFIX}${path}`);
  }

  return resolveNotificationRoute(path);
}
