import type { Profile } from '@/core/types/database';

/** Server-set flag only — never infer admin status from email in the client. */
export function isSuperAdminProfile(profile?: Profile | null): boolean {
  return profile?.is_super_admin === true;
}

export function shouldBypassOnboarding(profile?: Profile | null): boolean {
  return isSuperAdminProfile(profile);
}

export function shouldGrantPremiumAccess(profile?: Profile | null): boolean {
  return isSuperAdminProfile(profile);
}
