export type LifeStage = 'newborn' | 'infant' | 'toddler' | 'preschool' | 'school_age' | 'preteen' | 'teen';

export interface Milestone {
  id: string;
  title: string;
  description: string;
  lifeStage: LifeStage;
  ageRangeMonths: [number, number];
  category: 'motor' | 'cognitive' | 'language' | 'social' | 'feeding';
}

export const MILESTONES: Milestone[] = [
  { id: 'lifts-head', title: 'Lifts head during tummy time', description: 'Briefly raises head 45° when on stomach', lifeStage: 'newborn', ageRangeMonths: [0, 2], category: 'motor' },
  { id: 'social-smile', title: 'Social smile', description: 'Smiles in response to your face or voice', lifeStage: 'newborn', ageRangeMonths: [1, 3], category: 'social' },
  { id: 'rolls-over', title: 'Rolls over', description: 'Rolls from tummy to back', lifeStage: 'infant', ageRangeMonths: [3, 6], category: 'motor' },
  { id: 'sits-unsupported', title: 'Sits without support', description: 'Sits independently for several seconds', lifeStage: 'infant', ageRangeMonths: [5, 8], category: 'motor' },
  { id: 'babbles', title: 'Babbles consonants', description: 'Says "ba-ba" or "ma-ma" sounds', lifeStage: 'infant', ageRangeMonths: [6, 9], category: 'language' },
  { id: 'crawls', title: 'Crawls', description: 'Moves on hands and knees', lifeStage: 'infant', ageRangeMonths: [7, 10], category: 'motor' },
  { id: 'first-words', title: 'First words', description: 'Says 1–3 meaningful words', lifeStage: 'toddler', ageRangeMonths: [10, 14], category: 'language' },
  { id: 'walks', title: 'Walks independently', description: 'Takes steps without holding on', lifeStage: 'toddler', ageRangeMonths: [11, 15], category: 'motor' },
  { id: 'uses-spoon', title: 'Uses spoon', description: 'Attempts self-feeding with a spoon', lifeStage: 'toddler', ageRangeMonths: [14, 20], category: 'feeding' },
  { id: 'two-word-phrases', title: 'Two-word phrases', description: 'Combines words like "more milk"', lifeStage: 'toddler', ageRangeMonths: [18, 24], category: 'language' },
  { id: 'potty-interest', title: 'Shows potty interest', description: 'Notices wet/dirty diaper or asks to use potty', lifeStage: 'toddler', ageRangeMonths: [24, 36], category: 'social' },
  { id: 'draws-circle', title: 'Draws a circle', description: 'Copies a circle shape', lifeStage: 'preschool', ageRangeMonths: [36, 48], category: 'cognitive' },
];

export function getMilestonesForStage(stage: LifeStage): Milestone[] {
  return MILESTONES.filter((m) => m.lifeStage === stage);
}

export function getMilestonesForAge(months: number): Milestone[] {
  return MILESTONES.filter(
    (m) => months >= m.ageRangeMonths[0] && months <= m.ageRangeMonths[1] + 3
  );
}
