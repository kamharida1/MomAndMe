export const APP_NAME = 'Mama & Me';
export const APP_SLUG = 'mama-and-me';

export const env = {
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
  superAdminEmail: process.env.EXPO_PUBLIC_SUPER_ADMIN_EMAIL ?? 'kamharida007@gmail.com',
  revenueCatIosKey: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY ?? '',
  revenueCatAndroidKey: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY ?? '',
  oneSignalAppId: process.env.EXPO_PUBLIC_ONESIGNAL_APP_ID ?? '',
  posthogApiKey: process.env.EXPO_PUBLIC_POSTHOG_API_KEY ?? '',
  posthogHost: process.env.EXPO_PUBLIC_POSTHOG_HOST ?? 'https://us.i.posthog.com',
  sentryDsn: process.env.EXPO_PUBLIC_SENTRY_DSN ?? '',
  appEnv: (process.env.EXPO_PUBLIC_APP_ENV ?? 'development') as 'development' | 'staging' | 'production',
  aiCoachEnabled: process.env.EXPO_PUBLIC_AI_COACH_ENABLED === 'true',
} as const;

export const isProduction = env.appEnv === 'production';

export const SUBSCRIPTION_ENTITLEMENTS = {
  PREMIUM: 'premium',
  FAMILY: 'family',
} as const;

export const SUBSCRIPTION_PRODUCTS = {
  MONTHLY: 'mama_me_premium_monthly',
  ANNUAL: 'mama_me_premium_annual',
  FAMILY_ANNUAL: 'mama_me_family_annual',
} as const;

export const QUERY_KEYS = {
  profile: ['profile'] as const,
  children: ['children'] as const,
  child: (id: string) => ['children', id] as const,
  milestones: (childId: string) => ['milestones', childId] as const,
  growth: (childId: string) => ['growth', childId] as const,
  vaccinations: (childId: string) => ['vaccinations', childId] as const,
  healthLogs: ['health-logs'] as const,
  dailyGuidance: (childId: string) => ['daily-guidance', childId] as const,
  routines: ['routines'] as const,
  challenges: ['challenges'] as const,
  nutrition: ['nutrition'] as const,
  coachSessions: ['coach-sessions'] as const,
  communityPosts: ['community-posts'] as const,
  subscription: ['subscription'] as const,
} as const;

export const STORAGE_KEYS = {
  theme: 'mama_me_theme',
  onboardingComplete: 'mama_me_onboarding_complete',
  activeChildId: 'mama_me_active_child_id',
  offlineQueue: 'mama_me_offline_queue',
  lastSync: 'mama_me_last_sync',
} as const;
