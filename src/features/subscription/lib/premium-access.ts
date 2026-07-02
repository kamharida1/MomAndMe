export function canAccessPremiumContent(
  requiresPremium: boolean,
  isLoading: boolean,
  isPremium: boolean
): boolean {
  if (requiresPremium && isLoading) return false;
  return !requiresPremium || isPremium;
}

export function isPremiumContentLocked(
  requiresPremium: boolean,
  isLoading: boolean,
  isPremium: boolean
): boolean {
  if (requiresPremium && isLoading) return true;
  return requiresPremium && !isPremium;
}
