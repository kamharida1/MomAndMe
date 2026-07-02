import { USER_ARCHETYPES, getArchetype } from '@/mock-data/archetypes';
import { USER_JOURNEYS } from '@/mock-data/journeys';
import { getMockChildrenForMother } from '@/mock-data/personas';
import {
  buildSimulatedState,
  canAccessCoach,
  canAccessMealPlan,
  isPremiumChallengeLocked,
  runAllJourneys,
  runJourney,
  shouldRegisterPush,
  simulateArchetypeJourney,
} from '@/mock-data/simulator';
import type { UserArchetypeId } from '@/mock-data/types';

const ARCHETYPE_IDS: UserArchetypeId[] = USER_ARCHETYPES.map((a) => a.id);

describe('user archetypes', () => {
  it('defines all 10 behavioral personas', () => {
    expect(USER_ARCHETYPES).toHaveLength(10);
    expect(ARCHETYPE_IDS).toEqual(
      expect.arrayContaining([
        'first_time_mother',
        'busy_working_mother',
        'single_mother',
        'mother_with_twins',
        'mother_with_five_children',
        'misses_reminders',
        'premium_subscriber',
        'free_user',
        'offline_user',
        'poor_network_user',
      ])
    );
  });

  it('maps twins archetype to two children', () => {
    const children = getMockChildrenForMother(getArchetype('mother_with_twins').motherId);
    expect(children).toHaveLength(2);
    expect(children.every((c) => c.twinGroupId)).toBe(true);
  });

  it('maps five-children archetype to five children', () => {
    const children = getMockChildrenForMother(getArchetype('mother_with_five_children').motherId);
    expect(children).toHaveLength(5);
  });

  it('maps single mother archetype to two children and free tier', () => {
    const state = buildSimulatedState('single_mother');
    expect(getArchetype('single_mother').isSingleParent).toBe(true);
    expect(state.children).toHaveLength(2);
    expect(state.isPremium).toBe(false);
  });
});

describe('premium and free behavior', () => {
  it('premium subscriber can access coach and meal plan', () => {
    const state = buildSimulatedState('premium_subscriber');
    expect(canAccessCoach(state)).toBe(true);
    expect(canAccessMealPlan(state)).toBe(true);
    expect(isPremiumChallengeLocked(state)).toBe(false);
  });

  it('free user is blocked from premium features', () => {
    const state = buildSimulatedState('free_user');
    expect(canAccessCoach(state)).toBe(false);
    expect(canAccessMealPlan(state)).toBe(false);
    expect(isPremiumChallengeLocked(state)).toBe(true);
    expect(shouldRegisterPush(state)).toBe(false);
  });
});

describe('reminder and engagement behavior', () => {
  it('reminder ignorer accumulates unread notifications', () => {
    const state = buildSimulatedState('misses_reminders');
    expect(state.unreadNotifications).toBeGreaterThanOrEqual(5);
  });

  it('busy working mother has lower read rate than premium subscriber', () => {
    const busy = buildSimulatedState('busy_working_mother');
    const premium = buildSimulatedState('premium_subscriber');
    expect(busy.unreadNotifications).toBeGreaterThan(premium.unreadNotifications);
  });
});

describe('network behavior', () => {
  it('offline user starts disconnected', () => {
    const state = buildSimulatedState('offline_user');
    expect(state.isOnline).toBe(false);
  });

  it('poor network user has reduced reliability', () => {
    const state = buildSimulatedState('poor_network_user');
    expect(state.networkReliability).toBeLessThan(1);
    expect(state.isOnline).toBe(true);
  });
});

describe('user journeys', () => {
  it('defines a journey for every archetype', () => {
    for (const id of ARCHETYPE_IDS) {
      expect(USER_JOURNEYS[id].steps.length).toBeGreaterThanOrEqual(3);
    }
  });

  it.each(ARCHETYPE_IDS)('passes all steps for %s', (archetypeId) => {
    const result = simulateArchetypeJourney(archetypeId);
    const failed = result.steps.filter((s) => !s.passed);
    if (failed.length > 0) {
      const detail = failed.map((f) => `${f.step.id}: ${f.failures.join('; ')}`).join('\n');
      throw new Error(`Journey failed for ${archetypeId}:\n${detail}`);
    }
    expect(result.allPassed).toBe(true);
  });

  it('runAllJourneys reports zero failures across personas', () => {
    const all = runAllJourneys();
    const failures = Object.entries(all).flatMap(([id, steps]) =>
      steps.filter((s) => !s.passed).map((s) => `${id}/${s.stepId}: ${s.failures.join(', ')}`)
    );
    expect(failures).toEqual([]);
  });

  it('runJourney matches simulateArchetypeJourney results', () => {
    for (const id of ARCHETYPE_IDS) {
      const a = runJourney(id);
      const b = simulateArchetypeJourney(id).steps.map((s) => ({
        stepId: s.step.id,
        passed: s.passed,
        failures: s.failures,
      }));
      expect(a).toEqual(b);
    }
  });
});
