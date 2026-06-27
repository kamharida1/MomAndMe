import { env } from '@/core/config';
import type { Profile } from '@/core/types/database';

export const SUPER_ADMIN_EMAIL =
  process.env.EXPO_PUBLIC_SUPER_ADMIN_EMAIL ?? 'kamharida007@gmail.com';

export function isSuperAdminEmail(email?: string | null): boolean {
  if (!email) return false;
  return email.trim().toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase();
}

export function isSuperAdminProfile(profile?: Profile | null): boolean {
  if (!profile) return false;
  return profile.is_super_admin === true || isSuperAdminEmail(profile.email);
}

export function shouldBypassOnboarding(profile?: Profile | null): boolean {
  return isSuperAdminProfile(profile);
}

export function shouldGrantPremiumAccess(profile?: Profile | null): boolean {
  return isSuperAdminProfile(profile);
}

export const isDevEnvironment = env.appEnv === 'development';
