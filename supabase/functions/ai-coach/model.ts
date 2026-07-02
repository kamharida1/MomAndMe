export type CoachMode = 'default' | 'teen_roleplay' | 'milestone_deepdive';

export const DEFAULT_MODEL = 'gpt-4o-mini';
export const FAMILY_MODEL = 'gpt-4o';

export function selectCoachModel(subscriptionTier: string, isSuperAdmin: boolean): string {
  if (isSuperAdmin) return FAMILY_MODEL;
  if (subscriptionTier === 'family') return FAMILY_MODEL;
  return DEFAULT_MODEL;
}

export function maxTokensForMode(mode: CoachMode): number {
  if (mode === 'milestone_deepdive') return 800;
  if (mode === 'teen_roleplay') return 700;
  return 600;
}
