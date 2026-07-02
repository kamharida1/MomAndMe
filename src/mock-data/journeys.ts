import type { JourneyStep, UserArchetypeId } from '@/mock-data/types';

function baseJourney(archetypeId: UserArchetypeId, steps: JourneyStep[]): { archetypeId: UserArchetypeId; steps: JourneyStep[] } {
  return { archetypeId, steps };
}

export const USER_JOURNEYS: Record<UserArchetypeId, { archetypeId: UserArchetypeId; steps: JourneyStep[] }> = {
  first_time_mother: baseJourney('first_time_mother', [
    {
      id: 'ftm-sign-in',
      action: 'sign_in',
      label: 'Sign in after onboarding',
      expectations: { childCount: 1, networkOnline: true },
    },
    {
      id: 'ftm-home',
      action: 'open_home',
      label: 'Open home dashboard',
      expectations: { showsGrowthData: true, pushShouldRegister: true },
    },
    {
      id: 'ftm-feeding',
      action: 'log_feeding',
      label: 'Log a bottle feed',
      expectations: { showsFeedingData: true },
    },
    {
      id: 'ftm-growth',
      action: 'open_growth',
      label: 'Review growth chart',
      expectations: { showsGrowthData: true },
    },
    {
      id: 'ftm-coach',
      action: 'open_coach',
      label: 'Ask coach about sleep',
      expectations: { canAccessPremiumCoach: true },
    },
  ]),

  busy_working_mother: baseJourney('busy_working_mother', [
    {
      id: 'bwm-sign-in',
      action: 'sign_in',
      label: 'Quick morning sign-in',
      expectations: { childCount: 1, pushShouldRegister: true },
    },
    {
      id: 'bwm-home',
      action: 'open_home',
      label: 'Glance at daily tasks',
      expectations: { unreadNotificationsMin: 1 },
    },
    {
      id: 'bwm-feeding',
      action: 'log_feeding',
      label: 'One-tap feeding log',
      expectations: { showsFeedingData: true },
    },
    {
      id: 'bwm-notifications',
      action: 'open_notifications',
      label: 'Skim unread reminders',
      expectations: { unreadNotificationsMin: 2 },
    },
  ]),

  single_mother: baseJourney('single_mother', [
    {
      id: 'sm-sign-in',
      action: 'sign_in',
      label: 'Sign in',
      expectations: { childCount: 2, hasMultipleChildren: true },
    },
    {
      id: 'sm-switch',
      action: 'switch_child',
      label: 'Switch between toddler and infant',
      expectations: { childCount: 2, hasMultipleChildren: true },
    },
    {
      id: 'sm-coach-blocked',
      action: 'open_coach',
      label: 'Try AI coach on free plan',
      expectations: { canAccessPremiumCoach: false },
    },
    {
      id: 'sm-meal-blocked',
      action: 'open_meal_plan',
      label: 'Try meal plan on free plan',
      expectations: { canAccessMealPlan: false, premiumChallengeLocked: true },
    },
  ]),

  mother_with_twins: baseJourney('mother_with_twins', [
    {
      id: 'twin-sign-in',
      action: 'sign_in',
      label: 'Sign in',
      expectations: { childCount: 2, hasMultipleChildren: true },
    },
    {
      id: 'twin-switch-noah',
      action: 'switch_child',
      label: 'Select twin Noah',
      expectations: { childCount: 2, showsGrowthData: true },
    },
    {
      id: 'twin-switch-nora',
      action: 'switch_child',
      label: 'Select twin Nora',
      expectations: { childCount: 2, showsGrowthData: true },
    },
    {
      id: 'twin-coach',
      action: 'open_coach',
      label: 'Coach session about corrected age',
      expectations: { canAccessPremiumCoach: true },
    },
    {
      id: 'twin-vaccines',
      action: 'check_vaccines',
      label: 'Review twin vaccine schedules',
      expectations: { vaccineOverdueMin: 0 },
    },
  ]),

  mother_with_five_children: baseJourney('mother_with_five_children', [
    {
      id: 'five-sign-in',
      action: 'sign_in',
      label: 'Sign in',
      expectations: { childCount: 5, hasMultipleChildren: true },
    },
    {
      id: 'five-switch',
      action: 'switch_child',
      label: 'Cycle through children',
      expectations: { childCount: 5, hasMultipleChildren: true },
    },
    {
      id: 'five-growth-youngest',
      action: 'open_growth',
      label: 'Track youngest child growth',
      expectations: { showsGrowthData: true },
    },
    {
      id: 'five-coach',
      action: 'open_coach',
      label: 'Coach for school-age routines',
      expectations: { canAccessPremiumCoach: true },
    },
  ]),

  misses_reminders: baseJourney('misses_reminders', [
    {
      id: 'mr-sign-in',
      action: 'sign_in',
      label: 'Sign in after a week away',
      expectations: { childCount: 1 },
    },
    {
      id: 'mr-notifications',
      action: 'open_notifications',
      label: 'Open piled-up notifications',
      expectations: { unreadNotificationsMin: 5 },
    },
    {
      id: 'mr-vaccines',
      action: 'check_vaccines',
      label: 'See overdue vaccine alerts',
      expectations: { vaccineOverdueMin: 1 },
    },
    {
      id: 'mr-home',
      action: 'open_home',
      label: 'Home still shows actionable reminders',
      expectations: { unreadNotificationsMin: 3 },
    },
  ]),

  premium_subscriber: baseJourney('premium_subscriber', [
    {
      id: 'prem-sign-in',
      action: 'sign_in',
      label: 'Sign in',
      expectations: { childCount: 2 },
    },
    {
      id: 'prem-coach',
      action: 'open_coach',
      label: 'Open AI coach',
      expectations: { canAccessPremiumCoach: true },
    },
    {
      id: 'prem-meal',
      action: 'open_meal_plan',
      label: 'Open weekly meal plan',
      expectations: { canAccessMealPlan: true },
    },
    {
      id: 'prem-challenges',
      action: 'open_challenges',
      label: 'Enroll in premium challenge',
      expectations: { premiumChallengeLocked: false },
    },
  ]),

  free_user: baseJourney('free_user', [
    {
      id: 'free-sign-in',
      action: 'sign_in',
      label: 'Sign in',
      expectations: { childCount: 1 },
    },
    {
      id: 'free-coach',
      action: 'open_coach',
      label: 'Hit coach paywall',
      expectations: { canAccessPremiumCoach: false },
    },
    {
      id: 'free-meal',
      action: 'open_meal_plan',
      label: 'Hit meal plan paywall',
      expectations: { canAccessMealPlan: false },
    },
    {
      id: 'free-challenges',
      action: 'open_challenges',
      label: 'Premium challenge locked',
      expectations: { premiumChallengeLocked: true },
    },
    {
      id: 'free-push',
      action: 'open_home',
      label: 'Push not registered when opted out',
      expectations: { pushShouldRegister: false },
    },
  ]),

  offline_user: baseJourney('offline_user', [
    {
      id: 'off-sign-in',
      action: 'sign_in',
      label: 'Sign in while offline',
      expectations: { networkOnline: false },
    },
    {
      id: 'off-save',
      action: 'save_preferences_offline',
      label: 'Save onboarding preferences offline',
      expectations: { offlineQueueLength: 1, offlineSyncBlocked: true },
    },
    {
      id: 'off-home',
      action: 'open_home',
      label: 'Browse cached home content',
      expectations: { showsGrowthData: true, networkOnline: false },
    },
    {
      id: 'off-sync-blocked',
      action: 'attempt_offline_sync',
      label: 'Sync blocked while offline',
      expectations: { offlineSyncBlocked: true, offlineSyncProcessed: 0 },
    },
    {
      id: 'off-sync-online',
      action: 'attempt_offline_sync',
      label: 'Sync succeeds when online',
      expectations: { networkOnline: true, offlineSyncProcessed: 1, offlineQueueLength: 0 },
    },
  ]),

  poor_network_user: baseJourney('poor_network_user', [
    {
      id: 'poor-sign-in',
      action: 'sign_in',
      label: 'Sign in on flaky connection',
      expectations: { networkOnline: true },
    },
    {
      id: 'poor-save',
      action: 'save_preferences_offline',
      label: 'Queue preference save after timeout',
      expectations: { offlineQueueLength: 1 },
    },
    {
      id: 'poor-sync-partial',
      action: 'attempt_offline_sync',
      label: 'First sync attempt may fail',
      expectations: { offlineSyncProcessed: 0 },
    },
    {
      id: 'poor-sync-retry',
      action: 'attempt_offline_sync',
      label: 'Retry succeeds on better connection',
      expectations: { offlineSyncProcessed: 1, offlineQueueLength: 0 },
    },
    {
      id: 'poor-twins',
      action: 'switch_child',
      label: 'Switch twin profiles after sync',
      expectations: { childCount: 2, hasMultipleChildren: true },
    },
  ]),
};

export function getJourney(archetypeId: UserArchetypeId) {
  return USER_JOURNEYS[archetypeId];
}
