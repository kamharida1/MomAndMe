/** Recommendation scoring for daily guidance catalog items. */

export type LifeStage =
  | 'newborn'
  | 'infant'
  | 'toddler'
  | 'preschool'
  | 'school_age'
  | 'preteen'
  | 'teen';

export const MOTHER_CATEGORIES = [
  'health_tip',
  'exercise',
  'nutrition',
  'mental_health',
] as const;

export const CHILD_CATEGORIES = [
  'development',
  'bonding',
  'educational',
  'health_reminder',
] as const;

export type MotherCategory = (typeof MOTHER_CATEGORIES)[number];
export type ChildCategory = (typeof CHILD_CATEGORIES)[number];

export interface CatalogItem {
  id: string;
  slug: string;
  audience: 'mother' | 'child';
  mother_category: MotherCategory | null;
  child_category: ChildCategory | null;
  life_stage: string | null;
  weeks_postpartum_min: number | null;
  weeks_postpartum_max: number | null;
  title: string;
  body: string;
  action_url: string | null;
  priority: number;
  tags: string[];
  is_premium: boolean;
}

export interface GuidanceContext {
  lifeStage: LifeStage;
  weeksPostpartum: number | null;
  breastfeedingStatus: string | null;
  goals: string[];
  recentMood: number | null;
  recentEnergy: number | null;
  upcomingMilestones: string[];
  recentCatalogSlugs: string[];
  isPremium: boolean;
  dayOfYear: number;
}

function goalTagBoost(tags: string[], goals: string[]): number {
  const normalizedGoals = goals.map((g) => g.toLowerCase());
  let boost = 0;
  for (const tag of tags) {
    const t = tag.toLowerCase();
    if (normalizedGoals.some((g) => g.includes(t) || t.includes(g))) boost += 12;
  }
  return boost;
}

function moodBoost(category: MotherCategory, mood: number | null): number {
  if (mood == null) return 0;
  if (mood <= 2 && category === 'mental_health') return 25;
  if (mood <= 3 && category === 'mental_health') return 12;
  return 0;
}

function energyBoost(category: MotherCategory, energy: number | null): number {
  if (energy == null) return 0;
  if (energy <= 2 && category === 'exercise') return -15;
  if (energy <= 2 && category === 'health_tip') return 10;
  return 0;
}

export function scoreMotherItem(item: CatalogItem, category: MotherCategory, ctx: GuidanceContext): number {
  if (item.mother_category !== category) return -Infinity;

  let score = item.priority;

  if (ctx.weeksPostpartum != null) {
    const min = item.weeks_postpartum_min ?? 0;
    const max = item.weeks_postpartum_max ?? 52;
    if (ctx.weeksPostpartum >= min && ctx.weeksPostpartum <= max) score += 28;
    else score -= 20;
  }

  if (ctx.breastfeedingStatus === 'exclusive' || ctx.breastfeedingStatus === 'mixed') {
    if (item.tags.includes('breastfeeding')) score += 15;
  }

  score += goalTagBoost(item.tags, ctx.goals);
  score += moodBoost(category, ctx.recentMood);
  score += energyBoost(category, ctx.recentEnergy);

  if (ctx.recentCatalogSlugs.includes(item.slug)) score -= 120;

  if (item.is_premium && !ctx.isPremium) score -= 200;

  // Deterministic tie-breaker rotates catalog over the year
  score += (ctx.dayOfYear + item.slug.length) % 7;

  return score;
}

export function scoreChildItem(item: CatalogItem, category: ChildCategory, ctx: GuidanceContext): number {
  if (item.child_category !== category) return -Infinity;

  let score = item.priority;

  if (!item.life_stage || item.life_stage === ctx.lifeStage) score += 30;
  else if (item.life_stage === 'infant' && ctx.lifeStage === 'newborn') score += 15;
  else score -= 15;

  score += goalTagBoost(item.tags, ctx.goals);

  if (category === 'development' && ctx.upcomingMilestones.length > 0) {
    score += 10;
  }

  if (ctx.recentCatalogSlugs.includes(item.slug)) score -= 120;

  if (item.is_premium && !ctx.isPremium) score -= 200;

  score += (ctx.dayOfYear + item.slug.length) % 7;

  return score;
}

export function pickBestForCategory<T extends string>(
  catalog: CatalogItem[],
  category: T,
  scorer: (item: CatalogItem, category: T) => number
): CatalogItem | null {
  let best: CatalogItem | null = null;
  let bestScore = -Infinity;

  for (const item of catalog) {
    const score = scorer(item, category);
    if (score > bestScore) {
      bestScore = score;
      best = item;
    }
  }

  return best;
}

export function buildDailyGuidanceSelection(
  catalog: CatalogItem[],
  ctx: GuidanceContext
): CatalogItem[] {
  const motherItems = MOTHER_CATEGORIES.map((cat) =>
    pickBestForCategory(catalog, cat, (item, c) => scoreMotherItem(item, c, ctx))
  ).filter((item): item is CatalogItem => item != null);

  const childItems = CHILD_CATEGORIES.map((cat) =>
    pickBestForCategory(catalog, cat, (item, c) => scoreChildItem(item, c, ctx))
  ).filter((item): item is CatalogItem => item != null);

  return [...motherItems, ...childItems];
}

export function lifeStageFromBirthDate(birthDate: string): LifeStage {
  const birth = new Date(birthDate);
  const now = new Date();
  const months = Math.max(
    0,
    (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth())
  );
  const years = Math.floor(months / 12);

  if (months < 1) return 'newborn';
  if (months < 12) return 'infant';
  if (months < 36) return 'toddler';
  if (years < 5) return 'preschool';
  if (years < 12) return 'school_age';
  if (years < 13) return 'preteen';
  return 'teen';
}

export function weeksPostpartumFromDelivery(deliveryDate: string | null): number | null {
  if (!deliveryDate) return null;
  const days = Math.floor((Date.now() - new Date(deliveryDate).getTime()) / 86400000);
  return Math.max(1, Math.ceil(days / 7));
}
