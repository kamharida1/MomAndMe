/**
 * Canonical in-app routes used for navigation audits and deep-link validation.
 * Dynamic segments use placeholder tokens.
 */
export const APP_ROUTES = [
  '/(app)/(tabs)',
  '/(app)/(tabs)/index',
  '/(app)/(tabs)/child',
  '/(app)/(tabs)/health',
  '/(app)/(tabs)/coach',
  '/(app)/(tabs)/community',
  '/(app)/settings',
  '/(app)/settings/profile',
  '/(app)/settings/appearance',
  '/(app)/settings/notifications',
  '/(app)/settings/privacy',
  '/(app)/settings/help',
  '/(app)/settings/coach-memory',
  '/(app)/child/milestones',
  '/(app)/child/milestones/[id]',
  '/(app)/child/growth',
  '/(app)/child/growth/add',
  '/(app)/child/growth/history',
  '/(app)/child/routines',
  '/(app)/child/feeding',
  '/(app)/child/sleep',
  '/(app)/child/vaccinations',
  '/(app)/child/vaccinations/reminders',
  '/(app)/child/vaccinations/[id]',
  '/(app)/child/edit',
  '/(app)/challenges',
  '/(app)/challenges/active',
  '/(app)/challenges/progress',
  '/(app)/challenges/[id]',
  '/(app)/nutrition',
  '/(app)/nutrition/log',
  '/(app)/nutrition/meal-plan',
  '/(app)/nutrition/[id]',
  '/(app)/health/check-in',
  '/(app)/health/history',
  '/(app)/coach',
  '/(app)/coach/[sessionId]',
  '/(app)/coach/[sessionId]/settings',
  '/(app)/community',
  '/(app)/community/create',
  '/(app)/community/me',
  '/(app)/community/[postId]',
  '/(app)/notifications',
  '/(app)/daily-guidance',
  '/(app)/daily-tasks',
  '/(app)/gamification',
  '/(app)/gamification/badges',
  '/(app)/gamification/rewards',
  '/(app)/paywall',
  '/(app)/paywall/compare',
  '/(app)/subscription',
  '/(app)/subscription/family',
] as const;

export const AUTH_ROUTES = [
  '/(auth)/welcome',
  '/(auth)/sign-in',
  '/(auth)/sign-up',
  '/(auth)/forgot-password',
  '/(auth)/verify-email',
  '/(auth)/reset-password',
] as const;

export const ONBOARDING_ROUTES = [
  '/(onboarding)',
  '/(onboarding)/mother-profile',
  '/(onboarding)/add-child',
  '/(onboarding)/preferences',
  '/(onboarding)/permissions',
] as const;

export const SYSTEM_ROUTES = ['/(system)/maintenance', '/(system)/force-update'] as const;

/** Routes referenced from home shortcuts, child hub, and mock notifications. */
export const NAVIGATION_LINK_TARGETS = [
  ...APP_ROUTES,
  '/(onboarding)/add-child',
] as const;

export type AppRoute = (typeof APP_ROUTES)[number];
