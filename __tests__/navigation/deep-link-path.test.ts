import { normalizeDeepLinkPath } from '@/navigation/deep-link-path';

describe('normalizeDeepLinkPath', () => {
  it('adds leading slash to bare paths', () => {
    expect(normalizeDeepLinkPath('child/growth')).toBe('/(app)/child/growth');
  });

  it('passes through safe grouped app routes', () => {
    expect(normalizeDeepLinkPath('/(app)/(tabs)/home')).toBe('/(app)/(tabs)/home');
    expect(normalizeDeepLinkPath('/(app)/settings')).toBe('/(app)/settings');
  });

  it('maps short app prefixes under the app group', () => {
    expect(normalizeDeepLinkPath('/coach')).toBe('/(app)/coach');
    expect(normalizeDeepLinkPath('/notifications')).toBe('/(app)/notifications');
    expect(normalizeDeepLinkPath('/paywall')).toBe('/(app)/paywall');
  });

  it('maps legacy tab paths', () => {
    expect(normalizeDeepLinkPath('/(tabs)/home')).toBe('/(app)/(tabs)/home');
  });

  it('rejects unsafe grouped routes', () => {
    expect(normalizeDeepLinkPath('/(app)/settings-evil')).toBeUndefined();
    expect(normalizeDeepLinkPath('/(auth)/../escape')).toBeUndefined();
  });

  it('rejects empty input', () => {
    expect(normalizeDeepLinkPath('   ')).toBeUndefined();
  });
});
