import { MOCK_IDS } from '@/mock-data/personas';
import type { UserArchetype, UserArchetypeId } from '@/mock-data/types';

export const USER_ARCHETYPES: UserArchetype[] = [
  {
    id: 'first_time_mother',
    label: 'First-time mother',
    description: 'Maya — newborn at home, learning routines, high app engagement.',
    motherId: MOCK_IDS.mothers.maya,
    networkBehavior: 'online',
    notificationReadRate: 0.7,
    dailyTrackingEngagement: 'high',
    household: 'first_child',
    isSingleParent: false,
  },
  {
    id: 'busy_working_mother',
    label: 'Busy working mother',
    description: 'Rachel — premium subscriber, quick check-ins between meetings.',
    motherId: MOCK_IDS.mothers.rachel,
    networkBehavior: 'online',
    notificationReadRate: 0.35,
    dailyTrackingEngagement: 'low',
    household: 'standard',
    isSingleParent: false,
  },
  {
    id: 'single_mother',
    label: 'Single mother',
    description: 'Priya — two children, free tier, relies on community tips.',
    motherId: MOCK_IDS.mothers.priya,
    networkBehavior: 'online',
    notificationReadRate: 0.55,
    dailyTrackingEngagement: 'medium',
    household: 'single_parent',
    isSingleParent: true,
  },
  {
    id: 'mother_with_twins',
    label: 'Mother with twins',
    description: 'Amara — premature twins, family plan, synchronized tracking.',
    motherId: MOCK_IDS.mothers.amara,
    networkBehavior: 'online',
    notificationReadRate: 0.5,
    dailyTrackingEngagement: 'high',
    household: 'twins',
    isSingleParent: false,
  },
  {
    id: 'mother_with_five_children',
    label: 'Mother with five children',
    description: 'Maria — large family, child switcher power user, family plan.',
    motherId: MOCK_IDS.mothers.maria,
    networkBehavior: 'online',
    notificationReadRate: 0.4,
    dailyTrackingEngagement: 'medium',
    household: 'large_family',
    isSingleParent: false,
  },
  {
    id: 'misses_reminders',
    label: 'Mother who misses reminders',
    description: 'Diane — notifications pile up, overdue vaccines, snoozes tasks.',
    motherId: MOCK_IDS.mothers.diane,
    networkBehavior: 'online',
    notificationReadRate: 0.05,
    dailyTrackingEngagement: 'low',
    household: 'standard',
    isSingleParent: false,
  },
  {
    id: 'premium_subscriber',
    label: 'Premium subscriber',
    description: 'Elena — full premium access, coach and meal plan user.',
    motherId: MOCK_IDS.mothers.elena,
    networkBehavior: 'online',
    notificationReadRate: 0.8,
    dailyTrackingEngagement: 'high',
    household: 'standard',
    isSingleParent: false,
  },
  {
    id: 'free_user',
    label: 'Free user',
    description: 'Sarah — free tier, premium gates on coach and meal plan.',
    motherId: MOCK_IDS.mothers.sarah,
    networkBehavior: 'online',
    notificationReadRate: 0.3,
    dailyTrackingEngagement: 'medium',
    household: 'standard',
    isSingleParent: false,
  },
  {
    id: 'offline_user',
    label: 'Offline user',
    description: 'Maya persona — saves preferences offline, syncs when back online.',
    motherId: MOCK_IDS.mothers.maya,
    networkBehavior: 'offline',
    notificationReadRate: 0.6,
    dailyTrackingEngagement: 'medium',
    household: 'first_child',
    isSingleParent: false,
  },
  {
    id: 'poor_network_user',
    label: 'Poor network user',
    description: 'Amara persona — flaky connection, intermittent sync failures.',
    motherId: MOCK_IDS.mothers.amara,
    networkBehavior: 'poor',
    notificationReadRate: 0.45,
    dailyTrackingEngagement: 'medium',
    household: 'twins',
    isSingleParent: false,
  },
];

export function getArchetype(id: UserArchetypeId): UserArchetype {
  const archetype = USER_ARCHETYPES.find((a) => a.id === id);
  if (!archetype) throw new Error(`Unknown archetype: ${id}`);
  return archetype;
}

export function getArchetypeByMotherId(motherId: string): UserArchetype | undefined {
  return USER_ARCHETYPES.find((a) => a.motherId === motherId);
}
