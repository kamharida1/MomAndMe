import {
  canAccessPremiumContent,
  isPremiumContentLocked,
} from '@/features/subscription/lib/premium-access';

describe('premium access helpers', () => {
  it('denies premium access while subscription state is loading', () => {
    expect(canAccessPremiumContent(true, true, false)).toBe(false);
    expect(isPremiumContentLocked(true, true, false)).toBe(true);
  });

  it('locks premium content for free users after loading', () => {
    expect(canAccessPremiumContent(true, false, false)).toBe(false);
    expect(isPremiumContentLocked(true, false, false)).toBe(true);
  });

  it('unlocks premium content for subscribers', () => {
    expect(canAccessPremiumContent(true, false, true)).toBe(true);
    expect(isPremiumContentLocked(true, false, true)).toBe(false);
  });

  it('always allows free content', () => {
    expect(canAccessPremiumContent(false, false, false)).toBe(true);
    expect(isPremiumContentLocked(false, false, false)).toBe(false);
  });
});
