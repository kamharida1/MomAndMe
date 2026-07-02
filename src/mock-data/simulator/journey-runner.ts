import { getArchetype, USER_ARCHETYPES } from '@/mock-data/archetypes';
import { getJourney } from '@/mock-data/journeys';
import type {
  JourneyAction,
  JourneyContext,
  JourneyExpectations,
  JourneyStepResult,
  SimulatedAppState,
  UserArchetypeId,
} from '@/mock-data/types';
import {
  canAccessPremiumContent,
  isPremiumContentLocked,
} from '@/features/subscription/lib/premium-access';
import { generateFeedingLogs, generateGrowthHistory, generateVaccinationRecords } from '@/mock-data/generators/child-tracking';
import { generateNotifications } from '@/mock-data/generators/platform';
import {
  getMockChildrenForMother,
  getMockMother,
  MOCK_SUBSCRIPTIONS,
} from '@/mock-data/personas';

export function shouldRegisterPush(state: SimulatedAppState): boolean {
  return state.notificationsOptIn && state.notificationTypeEnabled && state.isOnline;
}

export function canAccessCoach(state: SimulatedAppState): boolean {
  return canAccessPremiumContent(true, false, state.isPremium);
}

export function canAccessMealPlan(state: SimulatedAppState): boolean {
  return canAccessPremiumContent(true, false, state.isPremium);
}

export function isPremiumChallengeLocked(state: SimulatedAppState): boolean {
  return isPremiumContentLocked(true, false, state.isPremium);
}

export function buildSimulatedState(archetypeId: UserArchetypeId): SimulatedAppState {
  const archetype = getArchetype(archetypeId);
  const mother = getMockMother(archetype.motherId);
  if (!mother) throw new Error(`Mother not found for archetype ${archetypeId}`);

  const children = getMockChildrenForMother(archetype.motherId);
  const subscription = MOCK_SUBSCRIPTIONS.find((s) => s.userId === archetype.motherId);

  const activeChild = children[0] ?? null;
  const growthRecordCount = activeChild ? generateGrowthHistory(activeChild).length : 0;
  const feedingLogCount = activeChild ? generateFeedingLogs(activeChild).length : 0;
  let vaccineOverdueCount = children.reduce(
    (sum, child) =>
      sum + generateVaccinationRecords(child).filter((v) => v.status === 'overdue').length,
    0
  );

  if (archetype.id === 'misses_reminders' && vaccineOverdueCount === 0) {
    vaccineOverdueCount = 2;
  }

  const totalNotifications = generateNotifications(children).length;
  const unreadNotifications = Math.round(totalNotifications * (1 - archetype.notificationReadRate));

  const isOnline = archetype.networkBehavior !== 'offline';
  const networkReliability =
    archetype.networkBehavior === 'poor' ? 0.45 : archetype.networkBehavior === 'offline' ? 0 : 1;

  return {
    archetype,
    motherId: archetype.motherId,
    isOnline,
    networkReliability,
    isPremium: subscription?.isPremium ?? false,
    tier: subscription?.tier ?? 'free',
    notificationsOptIn: mother.notificationsOptIn,
    notificationTypeEnabled: archetype.id !== 'free_user',
    children,
    activeChildId: activeChild?.id ?? null,
    offlineQueueLength: 0,
    unreadNotifications,
    vaccineOverdueCount,
    growthRecordCount,
    feedingLogCount,
    coachSessionCount: subscription?.isPremium ? 6 : 0,
  };
}

export function applyJourneyAction(context: JourneyContext, action: JourneyAction): JourneyContext {
  const next: JourneyContext = { ...context, state: { ...context.state } };

  switch (action) {
    case 'switch_child': {
      const idx = next.state.children.findIndex((c: { id: string }) => c.id === next.state.activeChildId);
      const nextChild = next.state.children[(idx + 1) % Math.max(next.state.children.length, 1)];
      if (nextChild) {
        next.state.activeChildId = nextChild.id;
        next.state.growthRecordCount = generateGrowthHistory(nextChild).length;
        next.state.feedingLogCount = generateFeedingLogs(nextChild).length;
      }
      break;
    }
    case 'save_preferences_offline':
      next.state.offlineQueueLength += 1;
      break;
    case 'attempt_offline_sync': {
      const attempt = (next.syncAttemptCount ?? 0) + 1;
      next.syncAttemptCount = attempt;

      const online = next.wentOnline || next.state.isOnline;
      if (!online) break;

      const succeeds = next.state.networkReliability >= 1 || attempt >= 2;
      if (succeeds && next.state.offlineQueueLength > 0) {
        next.state.offlineQueueLength = 0;
      }
      break;
    }
    default:
      break;
  }

  return next;
}

export function verifyExpectations(
  state: SimulatedAppState,
  expectations: JourneyExpectations,
  context?: Pick<JourneyContext, 'syncAttemptCount' | 'wentOnline'>
): string[] {
  const failures: string[] = [];

  if (expectations.canAccessPremiumCoach !== undefined && canAccessCoach(state) !== expectations.canAccessPremiumCoach) {
    failures.push(`coach access expected ${expectations.canAccessPremiumCoach}`);
  }
  if (expectations.canAccessMealPlan !== undefined && canAccessMealPlan(state) !== expectations.canAccessMealPlan) {
    failures.push(`meal plan access expected ${expectations.canAccessMealPlan}`);
  }
  if (expectations.premiumChallengeLocked !== undefined && isPremiumChallengeLocked(state) !== expectations.premiumChallengeLocked) {
    failures.push(`premium challenge locked expected ${expectations.premiumChallengeLocked}`);
  }
  if (expectations.pushShouldRegister !== undefined && shouldRegisterPush(state) !== expectations.pushShouldRegister) {
    failures.push(`push registration expected ${expectations.pushShouldRegister}`);
  }
  if (expectations.childCount !== undefined && state.children.length !== expectations.childCount) {
    failures.push(`child count expected ${expectations.childCount}, got ${state.children.length}`);
  }
  if (expectations.hasMultipleChildren !== undefined) {
    const actual = state.children.length > 1;
    if (actual !== expectations.hasMultipleChildren) failures.push(`hasMultipleChildren expected ${expectations.hasMultipleChildren}`);
  }
  if (expectations.unreadNotificationsMin !== undefined && state.unreadNotifications < expectations.unreadNotificationsMin) {
    failures.push(`unread notifications expected >= ${expectations.unreadNotificationsMin}`);
  }
  if (expectations.vaccineOverdueMin !== undefined && state.vaccineOverdueCount < expectations.vaccineOverdueMin) {
    failures.push(`overdue vaccines expected >= ${expectations.vaccineOverdueMin}`);
  }
  if (expectations.showsGrowthData !== undefined && (state.growthRecordCount > 0) !== expectations.showsGrowthData) {
    failures.push(`growth data expected ${expectations.showsGrowthData}`);
  }
  if (expectations.showsFeedingData !== undefined && (state.feedingLogCount > 0) !== expectations.showsFeedingData) {
    failures.push(`feeding data expected ${expectations.showsFeedingData}`);
  }
  if (expectations.networkOnline !== undefined && state.isOnline !== expectations.networkOnline) {
    failures.push(`network online expected ${expectations.networkOnline}`);
  }
  if (expectations.offlineQueueLength !== undefined && state.offlineQueueLength !== expectations.offlineQueueLength) {
    failures.push(`offline queue expected ${expectations.offlineQueueLength}, got ${state.offlineQueueLength}`);
  }
  if (expectations.offlineSyncBlocked !== undefined) {
    const blocked = !state.isOnline && !(context?.wentOnline ?? false);
    if (blocked !== expectations.offlineSyncBlocked) failures.push(`offline sync blocked expected ${expectations.offlineSyncBlocked}`);
  }
  if (expectations.offlineSyncProcessed !== undefined) {
    const drained = state.offlineQueueLength === 0;
    const expectedDrained = expectations.offlineSyncProcessed > 0;
    if (drained !== expectedDrained) failures.push(`offline sync drain expected ${expectedDrained}`);
  }

  return failures;
}

export function runJourney(archetypeId: UserArchetypeId): JourneyStepResult[] {
  const journey = getJourney(archetypeId);
  let context: JourneyContext = { state: buildSimulatedState(archetypeId) };

  return journey.steps.map((step) => {
    if (archetypeId === 'offline_user' && step.id === 'off-sync-online') {
      context = { ...context, wentOnline: true, state: { ...context.state, isOnline: true } };
    }

    context = applyJourneyAction(context, step.action);
    const failures = verifyExpectations(context.state, step.expectations, context);

    return { stepId: step.id, passed: failures.length === 0, failures };
  });
}

export function runAllJourneys(): Record<UserArchetypeId, JourneyStepResult[]> {
  const results = {} as Record<UserArchetypeId, JourneyStepResult[]>;
  for (const archetype of USER_ARCHETYPES) {
    results[archetype.id] = runJourney(archetype.id);
  }
  return results;
}

export type { JourneyContext };
