import {
  MOCK_CHILDREN,
  MOCK_MOTHERS,
  MOCK_SUBSCRIPTIONS,
  getMockChildrenForMother,
} from '@/mock-data/personas';
import {
  generateChallengeEnrollments,
  generateCoachSessions,
  generateCommunityPosts,
  generateMotherExerciseLogs,
  generateMotherWeightLogs,
  generateNotifications,
  MEAL_PLAN_TEMPLATES,
} from '@/mock-data/generators/platform';
import {
  generateFeedingLogs,
  generateGrowthHistory,
  generateRoutines,
  generateSleepLogs,
  generateVaccinationRecords,
} from '@/mock-data/generators/child-tracking';

export interface MockWorldDataset {
  mothers: typeof MOCK_MOTHERS;
  children: typeof MOCK_CHILDREN;
  subscriptions: typeof MOCK_SUBSCRIPTIONS;
  growthByChildId: Record<string, ReturnType<typeof generateGrowthHistory>>;
  feedingByChildId: Record<string, ReturnType<typeof generateFeedingLogs>>;
  sleepByChildId: Record<string, ReturnType<typeof generateSleepLogs>>;
  routinesByChildId: Record<string, ReturnType<typeof generateRoutines>>;
  vaccinesByChildId: Record<string, ReturnType<typeof generateVaccinationRecords>>;
  coachByUserId: Record<string, ReturnType<typeof generateCoachSessions>>;
  communityByUserId: Record<string, ReturnType<typeof generateCommunityPosts>>;
  notifications: ReturnType<typeof generateNotifications>;
  challengeEnrollmentsByUserId: Record<string, ReturnType<typeof generateChallengeEnrollments>>;
  exerciseLogsByMotherId: Record<string, ReturnType<typeof generateMotherExerciseLogs>>;
  weightLogsByMotherId: Record<string, ReturnType<typeof generateMotherWeightLogs>>;
  mealPlan: typeof MEAL_PLAN_TEMPLATES;
}

function buildWorld(): MockWorldDataset {
  const growthByChildId: MockWorldDataset['growthByChildId'] = {};
  const feedingByChildId: MockWorldDataset['feedingByChildId'] = {};
  const sleepByChildId: MockWorldDataset['sleepByChildId'] = {};
  const routinesByChildId: MockWorldDataset['routinesByChildId'] = {};
  const vaccinesByChildId: MockWorldDataset['vaccinesByChildId'] = {};
  const coachByUserId: MockWorldDataset['coachByUserId'] = {};
  const communityByUserId: MockWorldDataset['communityByUserId'] = {};
  const challengeEnrollmentsByUserId: MockWorldDataset['challengeEnrollmentsByUserId'] = {};
  const exerciseLogsByMotherId: MockWorldDataset['exerciseLogsByMotherId'] = {};
  const weightLogsByMotherId: MockWorldDataset['weightLogsByMotherId'] = {};

  for (const child of MOCK_CHILDREN) {
    growthByChildId[child.id] = generateGrowthHistory(child);
    feedingByChildId[child.id] = generateFeedingLogs(child);
    sleepByChildId[child.id] = generateSleepLogs(child);
    routinesByChildId[child.id] = generateRoutines(child);
    vaccinesByChildId[child.id] = generateVaccinationRecords(child);
  }

  for (const mother of MOCK_MOTHERS) {
    const children = getMockChildrenForMother(mother.id);
    coachByUserId[mother.id] = generateCoachSessions(mother.id, children);
    communityByUserId[mother.id] = generateCommunityPosts(mother.id, mother.fullName);
    challengeEnrollmentsByUserId[mother.id] = generateChallengeEnrollments(mother.id);
    exerciseLogsByMotherId[mother.id] = generateMotherExerciseLogs(mother);
    weightLogsByMotherId[mother.id] = generateMotherWeightLogs(mother);
  }

  return {
    mothers: MOCK_MOTHERS,
    children: MOCK_CHILDREN,
    subscriptions: MOCK_SUBSCRIPTIONS,
    growthByChildId,
    feedingByChildId,
    sleepByChildId,
    routinesByChildId,
    vaccinesByChildId,
    coachByUserId,
    communityByUserId,
    notifications: generateNotifications(MOCK_CHILDREN),
    challengeEnrollmentsByUserId,
    exerciseLogsByMotherId,
    weightLogsByMotherId,
    mealPlan: MEAL_PLAN_TEMPLATES,
  };
}

/** Full multi-year demo dataset for all personas and tables. */
export const MOCK_WORLD: MockWorldDataset = buildWorld();

export function getMockWorldStats() {
  return {
    mothers: MOCK_WORLD.mothers.length,
    children: MOCK_WORLD.children.length,
    growthRecords: Object.values(MOCK_WORLD.growthByChildId).flat().length,
    feedingLogs: Object.values(MOCK_WORLD.feedingByChildId).flat().length,
    sleepLogs: Object.values(MOCK_WORLD.sleepByChildId).flat().length,
    vaccineRecords: Object.values(MOCK_WORLD.vaccinesByChildId).flat().length,
    coachSessions: Object.values(MOCK_WORLD.coachByUserId).flatMap((c) => c.sessions).length,
    coachMessages: Object.values(MOCK_WORLD.coachByUserId).flatMap((c) => c.messages).length,
    communityPosts: Object.values(MOCK_WORLD.communityByUserId).flatMap((c) => c.posts).length,
    notifications: MOCK_WORLD.notifications.length,
    exerciseLogs: Object.values(MOCK_WORLD.exerciseLogsByMotherId).flat().length,
    weightLogs: Object.values(MOCK_WORLD.weightLogsByMotherId).flat().length,
  };
}
