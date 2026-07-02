import {
  buildDailyGuidanceSelection,
  type CatalogItem,
  type GuidanceContext,
} from '@/features/guidance/lib/recommendation-engine';

function makeCatalogItem(overrides: Partial<CatalogItem>): CatalogItem {
  return {
    id: 'item-1',
    slug: 'test-item',
    audience: 'mother',
    mother_category: 'health_tip',
    child_category: null,
    life_stage: null,
    weeks_postpartum_min: 0,
    weeks_postpartum_max: 52,
    title: 'Test',
    body: 'Body',
    action_url: null,
    priority: 50,
    tags: [],
    is_premium: false,
    ...overrides,
  };
}

describe('guidance recommendation performance', () => {
  it('scores 500 catalog items within budget', () => {
    const catalog: CatalogItem[] = Array.from({ length: 500 }, (_, i) =>
      makeCatalogItem({
        id: `item-${i}`,
        slug: `slug-${i}`,
        priority: i % 100,
        is_premium: i % 7 === 0,
        audience: i % 2 === 0 ? 'mother' : 'child',
        mother_category: i % 2 === 0 ? 'health_tip' : null,
        child_category: i % 2 === 0 ? null : 'development',
        life_stage: i % 2 === 0 ? null : 'infant',
      })
    );

    const ctx: GuidanceContext = {
      lifeStage: 'infant',
      weeksPostpartum: 8,
      breastfeedingStatus: 'exclusive',
      goals: ['feeding'],
      recentMood: 3,
      recentEnergy: 3,
      upcomingMilestones: [],
      recentCatalogSlugs: [],
      isPremium: false,
      dayOfYear: 100,
    };

    const start = performance.now();
    const result = buildDailyGuidanceSelection(catalog, ctx);
    const elapsed = performance.now() - start;

    expect(result.length).toBeGreaterThan(0);
    expect(elapsed).toBeLessThan(150);
  });
});
