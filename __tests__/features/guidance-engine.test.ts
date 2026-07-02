import {
  buildDailyGuidanceSelection,
  scoreMotherItem,
  type CatalogItem,
  type GuidanceContext,
} from '@/features/guidance/lib/recommendation-engine';

const sampleCatalog: CatalogItem[] = [
  {
    id: '1',
    slug: 'pp-hydration',
    audience: 'mother',
    mother_category: 'health_tip',
    child_category: null,
    life_stage: null,
    weeks_postpartum_min: 0,
    weeks_postpartum_max: 12,
    title: 'Hydration',
    body: 'Drink water',
    action_url: null,
    priority: 80,
    tags: ['breastfeeding'],
    is_premium: false,
  },
  {
    id: '2',
    slug: 'pp-rest',
    audience: 'mother',
    mother_category: 'health_tip',
    child_category: null,
    life_stage: null,
    weeks_postpartum_min: 0,
    weeks_postpartum_max: 8,
    title: 'Rest',
    body: 'Sleep',
    action_url: null,
    priority: 75,
    tags: ['sleep'],
    is_premium: false,
  },
  {
    id: '3',
    slug: 'nb-skin',
    audience: 'child',
    mother_category: null,
    child_category: 'bonding',
    life_stage: 'newborn',
    weeks_postpartum_min: null,
    weeks_postpartum_max: null,
    title: 'Skin to skin',
    body: 'Hold baby',
    action_url: null,
    priority: 90,
    tags: ['bonding'],
    is_premium: false,
  },
];

const baseContext: GuidanceContext = {
  lifeStage: 'newborn',
  weeksPostpartum: 4,
  breastfeedingStatus: 'exclusive',
  goals: ['recovery'],
  recentMood: 3,
  recentEnergy: 3,
  upcomingMilestones: [],
  recentCatalogSlugs: [],
  isPremium: false,
  dayOfYear: 100,
};

describe('daily guidance recommendation engine', () => {
  it('returns 2 mother + 1 child items from minimal catalog', () => {
    const selection = buildDailyGuidanceSelection(sampleCatalog, baseContext);
    expect(selection.length).toBeGreaterThanOrEqual(2);
    expect(selection.some((s) => s.audience === 'mother')).toBe(true);
    expect(selection.some((s) => s.audience === 'child')).toBe(true);
  });

  it('boosts breastfeeding-tagged health tips when exclusively breastfeeding', () => {
    const hydrationScore = scoreMotherItem(sampleCatalog[0], 'health_tip', baseContext);
    const restScore = scoreMotherItem(sampleCatalog[1], 'health_tip', baseContext);
    expect(hydrationScore).toBeGreaterThan(restScore);
  });

  it('penalizes recently shown catalog items', () => {
    const ctx: GuidanceContext = { ...baseContext, recentCatalogSlugs: ['pp-hydration'] };
    const hydrationScore = scoreMotherItem(sampleCatalog[0], 'health_tip', ctx);
    const restScore = scoreMotherItem(sampleCatalog[1], 'health_tip', ctx);
    expect(restScore).toBeGreaterThan(hydrationScore);
  });
});
