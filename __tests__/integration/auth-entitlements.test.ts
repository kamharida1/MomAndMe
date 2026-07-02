import { canAccessPremiumContent } from '@/features/subscription/lib/premium-access';

describe('auth and entitlement integration', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('production build disables mock seeding even with Supabase configured', () => {
    process.env.EXPO_PUBLIC_APP_ENV = 'production';
    process.env.EXPO_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = 'anon';

    jest.isolateModules(() => {
      const { shouldUseMockData: check } = require('@/core/config/mock-data');
      expect(check()).toBe(false);
    });
  });

  it('premium gate blocks content while subscription is loading', () => {
    expect(canAccessPremiumContent(true, true, false)).toBe(false);
    expect(canAccessPremiumContent(true, false, true)).toBe(true);
  });

  it('development without backend enables mock data', () => {
    process.env.EXPO_PUBLIC_APP_ENV = 'development';
    process.env.EXPO_PUBLIC_SUPABASE_URL = '';
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = '';

    jest.isolateModules(() => {
      expect(require('@/core/config/mock-data').shouldUseMockData()).toBe(true);
    });
  });
});
