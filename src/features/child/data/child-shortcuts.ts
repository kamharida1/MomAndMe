export const CHILD_SHORTCUTS = [
  { id: 'milestones', label: 'Milestones', emoji: '🎯', route: '/(app)/child/milestones' },
  { id: 'growth', label: 'Growth', emoji: '📈', route: '/(app)/child/growth' },
  { id: 'routines', label: 'Routines', emoji: '⏰', route: '/(app)/child/routines' },
  { id: 'feeding', label: 'Feeding', emoji: '🍼', route: '/(app)/child/feeding' },
  { id: 'sleep', label: 'Sleep', emoji: '😴', route: '/(app)/child/sleep' },
  { id: 'vaccines', label: 'Vaccines', emoji: '💉', route: '/(app)/child/vaccinations' },
] as const;

export const STAGE_LABELS: Record<string, string> = {
  newborn: 'Newborn',
  infant: 'Infant',
  toddler: 'Toddler',
  preschool: 'Preschool',
  school_age: 'School age',
  preteen: 'Preteen',
  teen: 'Teen',
};
