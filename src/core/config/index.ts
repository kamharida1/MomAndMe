export const APP_NAME = 'Mama & Me';
export const APP_SLUG = 'mama-and-me';

export const env = {
  supabaseUrl: process.env.EXPO_PUBLIC_SUPABASE_URL ?? '',
  supabaseAnonKey: process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY ?? '',
  revenueCatIosKey: process.env.EXPO_PUBLIC_REVENUECAT_IOS_KEY ?? '',
  revenueCatAndroidKey: process.env.EXPO_PUBLIC_REVENUECAT_ANDROID_KEY ?? '',
  oneSignalAppId: process.env.EXPO_PUBLIC_ONESIGNAL_APP_ID ?? '',
  posthogApiKey: process.env.EXPO_PUBLIC_POSTHOG_API_KEY ?? '',
  posthogHost: process.env.EXPO_PUBLIC_POSTHOG_HOST ?? 'https://us.i.posthog.com',
  sentryDsn: process.env.EXPO_PUBLIC_SENTRY_DSN ?? '',
  appEnv: (process.env.EXPO_PUBLIC_APP_ENV ?? 'development') as 'development' | 'staging' | 'production',
  aiCoachEnabled: process.env.EXPO_PUBLIC_AI_COACH_ENABLED === 'true',
  gamificationEnabled: process.env.EXPO_PUBLIC_GAMIFICATION_ENABLED !== 'false',
  maintenanceMode: process.env.EXPO_PUBLIC_MAINTENANCE_MODE === 'true',
  minAppVersion: process.env.EXPO_PUBLIC_MIN_APP_VERSION ?? '1.0.0',
  recommendedAppVersion: process.env.EXPO_PUBLIC_RECOMMENDED_APP_VERSION ?? '1.0.0',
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
  gamification: ['gamification'] as const,
  routines: ['routines'] as const,
  challenges: ['challenges'] as const,
  nutrition: ['nutrition'] as const,
  coachSessions: ['coach-sessions'] as const,
  coachBriefing: (childId?: string) => ['coach-briefing', childId ?? 'none'] as const,
  coachMemory: ['coach-memory'] as const,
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
