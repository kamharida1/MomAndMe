import { useAuthStore, useSubscriptionStore } from '@/core/stores';
import { syncSubscriptionFromCustomerInfo } from '@/features/subscription/api/subscription-api';
import { SUBSCRIPTION_ENTITLEMENTS } from '@/core/config';

describe('subscription sync', () => {
  beforeEach(() => {
    useSubscriptionStore.getState().reset();
    useAuthStore.getState().reset();
  });

  it('maps RevenueCat entitlements to premium tier', () => {
    const result = syncSubscriptionFromCustomerInfo({
      entitlements: {
        active: {
          [SUBSCRIPTION_ENTITLEMENTS.PREMIUM]: {
            identifier: SUBSCRIPTION_ENTITLEMENTS.PREMIUM,
            expirationDate: '2026-12-31T00:00:00.000Z',
          },
        },
      },
    } as never);

    expect(result.isPremium).toBe(true);
    expect(result.tier).toBe('premium');
    expect(useSubscriptionStore.getState().isPremium).toBe(true);
  });

  it('preserves super-admin premium after RevenueCat reports free', () => {
    useAuthStore.getState().setProfile({
      id: 'admin-1',
      email: 'ops@example.com',
      full_name: 'Ops',
      is_super_admin: true,
      subscription_tier: 'family',
    } as never);

    const result = syncSubscriptionFromCustomerInfo({
      entitlements: { active: {} },
    } as never);

    expect(result.isPremium).toBe(true);
    expect(result.tier).toBe('family');
  });

  it('reports free tier when no entitlements and not super-admin', () => {
    const result = syncSubscriptionFromCustomerInfo({
      entitlements: { active: {} },
    } as never);

    expect(result.isPremium).toBe(false);
    expect(result.tier).toBe('free');
  });
});
