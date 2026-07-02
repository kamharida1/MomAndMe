import type { SubscriptionTier } from '@/core/types/database';

export type MockLifeStage = 'newborn' | 'infant' | 'toddler' | 'child' | 'teen';

export interface MockMotherProfile {
  id: string;
  email: string;
  fullName: string;
  timezone: string;
  locale: string;
  subscriptionTier: SubscriptionTier;
  onboardingCompleted: boolean;
  deliveryDate: string | null;
  dueDate: string | null;
  deliveryType: 'vaginal' | 'cesarean' | 'other' | null;
  breastfeedingStatus: 'exclusive' | 'mixed' | 'formula' | 'weaning' | 'not_applicable' | null;
  weeksPostpartum: number | null;
  prePregnancyWeightKg: number | null;
  currentWeightKg: number | null;
  heightCm: number | null;
  memberSince: string;
  onboardingGoals: string[];
  notificationsOptIn: boolean;
}

export interface MockChildProfile {
  id: string;
  userId: string;
  name: string;
  birthDate: string;
  gender: 'male' | 'female' | 'other' | 'prefer_not_to_say' | null;
  birthWeightKg: number | null;
  birthHeightCm: number | null;
  birthHeadCm: number | null;
  notes: string | null;
  gestationalWeeksAtBirth: number | null;
  twinGroupId: string | null;
  isPremature: boolean;
}

export interface MockSubscriptionState {
  userId: string;
  tier: SubscriptionTier;
  isPremium: boolean;
  expirationDate: string | null;
  revenueCatCustomerId: string | null;
  startedAt: string;
}

export type NetworkBehavior = 'online' | 'offline' | 'poor';

export type UserArchetypeId =
  | 'first_time_mother'
  | 'busy_working_mother'
  | 'single_mother'
  | 'mother_with_twins'
  | 'mother_with_five_children'
  | 'misses_reminders'
  | 'premium_subscriber'
  | 'free_user'
  | 'offline_user'
  | 'poor_network_user';

export interface UserArchetype {
  id: UserArchetypeId;
  label: string;
  description: string;
  motherId: string;
  networkBehavior: NetworkBehavior;
  /** Fraction of notifications left unread (0–1). */
  notificationReadRate: number;
  /** Logs feeding/sleep at least once per day on average. */
  dailyTrackingEngagement: 'high' | 'medium' | 'low' | 'none';
  household: 'first_child' | 'single_parent' | 'twins' | 'large_family' | 'standard';
  isSingleParent: boolean;
}

export type JourneyAction =
  | 'sign_in'
  | 'open_home'
  | 'open_child_hub'
  | 'switch_child'
  | 'open_growth'
  | 'open_coach'
  | 'open_meal_plan'
  | 'open_challenges'
  | 'open_notifications'
  | 'save_preferences_offline'
  | 'attempt_offline_sync'
  | 'log_feeding'
  | 'check_vaccines';

export interface JourneyStep {
  id: string;
  action: JourneyAction;
  label: string;
  expectations: JourneyExpectations;
}

export interface JourneyExpectations {
  canAccessPremiumCoach?: boolean;
  canAccessMealPlan?: boolean;
  premiumChallengeLocked?: boolean;
  pushShouldRegister?: boolean;
  offlineQueueLength?: number;
  offlineSyncProcessed?: number;
  offlineSyncBlocked?: boolean;
  childCount?: number;
  hasMultipleChildren?: boolean;
  unreadNotificationsMin?: number;
  showsGrowthData?: boolean;
  showsFeedingData?: boolean;
  vaccineOverdueMin?: number;
  networkOnline?: boolean;
}

export interface SimulatedAppState {
  archetype: UserArchetype;
  motherId: string;
  isOnline: boolean;
  networkReliability: number;
  isPremium: boolean;
  tier: SubscriptionTier;
  notificationsOptIn: boolean;
  notificationTypeEnabled: boolean;
  children: MockChildProfile[];
  activeChildId: string | null;
  offlineQueueLength: number;
  unreadNotifications: number;
  vaccineOverdueCount: number;
  growthRecordCount: number;
  feedingLogCount: number;
  coachSessionCount: number;
}

export interface JourneyStepResult {
  stepId: string;
  passed: boolean;
  failures: string[];
}

export interface JourneyContext {
  state: SimulatedAppState;
  wentOnline?: boolean;
  syncAttemptCount?: number;
}

export interface ChildAgeContext {
  birthDate: Date;
  ageDays: number;
  ageMonths: number;
  ageYears: number;
  lifeStage: MockLifeStage;
  isPremature: boolean;
  gestationalWeeksAtBirth: number | null;
  correctedAgeMonths: number;
}
