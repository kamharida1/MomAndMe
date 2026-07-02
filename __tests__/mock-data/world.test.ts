import { getMockWorldStats, MOCK_WORLD } from '@/mock-data/world';
import { MOCK_CHILDREN, MOCK_MOTHERS } from '@/mock-data/personas';

describe('MOCK_WORLD', () => {
  it('includes diverse mother personas and subscription tiers', () => {
    expect(MOCK_MOTHERS.length).toBeGreaterThanOrEqual(9);
    const tiers = new Set(MOCK_WORLD.subscriptions.map((s) => s.tier));
    expect(tiers.has('free')).toBe(true);
    expect(tiers.has('premium')).toBe(true);
    expect(tiers.has('family')).toBe(true);
  });

  it('covers newborn through teen ages, twins, and prematurity', () => {
    const names = MOCK_CHILDREN.map((c) => c.name);
    expect(names).toEqual(expect.arrayContaining(['Aria', 'Noah', 'Nora', 'Jordan']));

    const premature = MOCK_CHILDREN.filter((c) => c.isPremature);
    expect(premature.length).toBeGreaterThanOrEqual(2);

    const twins = MOCK_CHILDREN.filter((c) => c.twinGroupId);
    expect(twins.length).toBeGreaterThanOrEqual(2);

    const teen = MOCK_CHILDREN.find((c) => c.name === 'Jordan');
    expect(teen).toBeDefined();
    const birthYear = new Date(teen!.birthDate).getFullYear();
    expect(new Date().getFullYear() - birthYear).toBeGreaterThanOrEqual(16);
  });

  it('generates multi-year volume across tracking tables', () => {
    const stats = getMockWorldStats();
    expect(stats.growthRecords).toBeGreaterThan(40);
    expect(stats.sleepLogs).toBeGreaterThan(100);
    expect(stats.feedingLogs).toBeGreaterThan(50);
    expect(stats.vaccineRecords).toBeGreaterThan(30);
    expect(stats.coachSessions).toBeGreaterThan(20);
    expect(stats.communityPosts).toBeGreaterThan(20);
    expect(stats.notifications).toBeGreaterThan(30);
    expect(stats.exerciseLogs).toBeGreaterThan(50);
    expect(stats.weightLogs).toBeGreaterThan(20);
  });
});
