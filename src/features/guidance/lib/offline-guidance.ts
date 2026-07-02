import { getLifeStage } from '@/shared/utils/age';
import type { CatalogItem, GuidanceContext } from '@/features/guidance/lib/recommendation-engine';
import {
  buildDailyGuidanceSelection,
  scoreChildItem,
  scoreMotherItem,
  MOTHER_CATEGORIES,
  CHILD_CATEGORIES,
} from '@/features/guidance/lib/recommendation-engine';
import { OFFLINE_GUIDANCE_CATALOG } from '@/features/guidance/data/guidance-catalog';

export function buildOfflineGuidance(
  lifeStage: ReturnType<typeof getLifeStage>,
  weeksPostpartum: number | null,
  goals: string[] = []
) {
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
  );

  const ctx: GuidanceContext = {
    lifeStage,
    weeksPostpartum,
    breastfeedingStatus: null,
    goals,
    recentMood: null,
    recentEnergy: null,
    upcomingMilestones: [],
    recentCatalogSlugs: [],
    isPremium: false,
    dayOfYear,
  };

  return buildDailyGuidanceSelection(OFFLINE_GUIDANCE_CATALOG as CatalogItem[], ctx);
}

export { MOTHER_CATEGORIES, CHILD_CATEGORIES, scoreMotherItem, scoreChildItem };
