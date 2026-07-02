describe('mock data gating', () => {
  const originalEnv = process.env;

  beforeEach(() => {
    jest.resetModules();
    process.env = { ...originalEnv };
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('disables mock data in production', () => {
    process.env.EXPO_PUBLIC_APP_ENV = 'production';
    process.env.EXPO_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = 'anon-key';

    jest.isolateModules(() => {
      const mockData = require('@/core/config/mock-data');
      expect(mockData.shouldUseMockData()).toBe(false);
      expect(mockData.allowDemoSibling()).toBe(false);
    });
  });

  it('disables mock data in staging', () => {
    process.env.EXPO_PUBLIC_APP_ENV = 'staging';
    process.env.EXPO_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = 'anon-key';

    jest.isolateModules(() => {
      const mockData = require('@/core/config/mock-data');
      expect(mockData.shouldUseMockData()).toBe(false);
    });
  });

  it('allows mock data in development without backend', () => {
    process.env.EXPO_PUBLIC_APP_ENV = 'development';
    process.env.EXPO_PUBLIC_SUPABASE_URL = '';
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = '';

    jest.isolateModules(() => {
      const mockData = require('@/core/config/mock-data');
      expect(mockData.shouldUseMockData()).toBe(true);
      expect(mockData.allowDemoSibling()).toBe(true);
    });
  });

  it('skips mock seeders when mock data is disabled', () => {
    process.env.EXPO_PUBLIC_APP_ENV = 'production';
    process.env.EXPO_PUBLIC_SUPABASE_URL = 'https://example.supabase.co';
    process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = 'anon-key';

    jest.isolateModules(() => {
      const { runMockSeed } = require('@/core/config/mock-data');
      const seeder = jest.fn();
      runMockSeed(seeder);
      expect(seeder).not.toHaveBeenCalled();
    });
  });
});

describe('premium access fail-closed', () => {
  it('blocks premium routes while entitlements load', () => {
    const { canAccessPremiumContent, isPremiumContentLocked } = require(
      '@/features/subscription/lib/premium-access'
    );
    expect(canAccessPremiumContent(true, true, false)).toBe(false);
    expect(isPremiumContentLocked(true, true, false)).toBe(true);
  });
});
