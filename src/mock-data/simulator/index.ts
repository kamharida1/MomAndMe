import { getArchetype, USER_ARCHETYPES } from '@/mock-data/archetypes';
import { getJourney } from '@/mock-data/journeys';
import {
  canAccessCoach,
  canAccessMealPlan,
  applyJourneyAction,
  buildSimulatedState,
  isPremiumChallengeLocked,
  runAllJourneys,
  runJourney,
  shouldRegisterPush,
  verifyExpectations,
} from '@/mock-data/simulator/journey-runner';
import type { JourneyContext } from '@/mock-data/simulator/journey-runner';
import type { UserArchetypeId } from '@/mock-data/types';

export {
  buildSimulatedState,
  applyJourneyAction,
  verifyExpectations,
  runJourney,
  runAllJourneys,
  shouldRegisterPush,
  canAccessCoach,
  canAccessMealPlan,
  isPremiumChallengeLocked,
};

export function simulateArchetypeJourney(archetypeId: UserArchetypeId) {
  const archetype = getArchetype(archetypeId);
  const journey = getJourney(archetypeId);
  let context: JourneyContext = { state: buildSimulatedState(archetypeId) };

  const steps = journey.steps.map((step) => {
    if (archetypeId === 'offline_user' && step.id === 'off-sync-online') {
      context = { ...context, wentOnline: true, state: { ...context.state, isOnline: true } };
    }

    context = applyJourneyAction(context, step.action);
    const failures = verifyExpectations(context.state, step.expectations, context);

    return {
      step,
      passed: failures.length === 0,
      failures,
      state: context.state,
    };
  });

  return { archetype, journey, steps, allPassed: steps.every((s) => s.passed) };
}

export { USER_ARCHETYPES, getArchetype };
