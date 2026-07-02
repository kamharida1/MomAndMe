import * as Linking from 'expo-linking';
import { normalizeDeepLinkPath } from '@/navigation/deep-link-path';

/** Normalize expo-linking URLs into validated in-app router paths. */
export function resolveDeepLinkPath(url: string): string | undefined {
  if (!url.trim()) return undefined;
  if (url.includes('access_token')) return undefined;

  const parsed = Linking.parse(url);
  let path = parsed.path ?? '';

  if (!path && parsed.hostname) {
    path = `/${parsed.hostname}${parsed.path ? `/${parsed.path}` : ''}`;
  }

  return normalizeDeepLinkPath(path);
}

export { normalizeDeepLinkPath } from '@/navigation/deep-link-path';
