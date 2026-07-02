/** In-app route prefixes that notification deep links may navigate to. */
const ALLOWED_ROUTE_PREFIXES = [
  '/(app)/(tabs)/',
  '/(app)/child/',
  '/(app)/coach',
  '/(app)/community',
  '/(app)/challenges',
  '/(app)/nutrition',
  '/(app)/health',
  '/(app)/notifications',
  '/(app)/daily-guidance',
  '/(app)/daily-tasks',
  '/(app)/gamification',
  '/(app)/paywall',
  '/(app)/subscription',
  '/(app)/settings',
] as const;

export function isSafeInAppRoute(route: string): boolean {
  const trimmed = route.trim();
  if (!trimmed.startsWith('/(app)/')) return false;
  if (trimmed.includes('..') || trimmed.includes('//') || trimmed.includes('\0')) return false;
  if (/^https?:/i.test(trimmed) || /^javascript:/i.test(trimmed)) return false;

  return ALLOWED_ROUTE_PREFIXES.some((prefix) => {
    if (!trimmed.startsWith(prefix)) return false;
    if (trimmed === prefix) return true;
    if (prefix.endsWith('/')) return true;
    const next = trimmed.charAt(prefix.length);
    return next === '/' || next === '[';
  });
}

export function resolveNotificationRoute(route?: string | null): string | undefined {
  if (!route) return undefined;
  return isSafeInAppRoute(route) ? route.trim() : undefined;
}
