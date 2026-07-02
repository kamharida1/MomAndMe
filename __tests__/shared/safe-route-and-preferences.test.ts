import { isSafeInAppRoute, resolveNotificationRoute } from '@/shared/utils/safe-route';
import { buildUserPreferencesMetadata } from '@/features/onboarding/lib/user-preferences';

describe('safe-route', () => {
  it('allows known in-app routes', () => {
    expect(isSafeInAppRoute('/(app)/(tabs)/child')).toBe(true);
    expect(isSafeInAppRoute('/(app)/child/growth')).toBe(true);
    expect(resolveNotificationRoute('/(app)/(tabs)/coach')).toBe('/(app)/(tabs)/coach');
  });

  it('rejects external and traversal routes', () => {
    expect(isSafeInAppRoute('https://evil.test')).toBe(false);
    expect(isSafeInAppRoute('/(app)/../secret')).toBe(false);
    expect(isSafeInAppRoute('/(app)/settings-evil')).toBe(false);
    expect(resolveNotificationRoute('javascript:alert(1)')).toBeUndefined();
  });
});

describe('user-preferences metadata', () => {
  it('normalizes goals when saving metadata', () => {
    expect(buildUserPreferencesMetadata(['feeding', 'bad value'], true)).toEqual({
      onboarding_goals: ['feeding'],
      notifications_opt_in: true,
    });
  });

  it('defaults opt-in to true when omitted in builder', () => {
    expect(buildUserPreferencesMetadata([], false).notifications_opt_in).toBe(false);
  });
});
