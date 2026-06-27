export const ONBOARDING_TOTAL_STEPS = 5;

export const ONBOARDING_STEP_LABELS = [
  'Overview',
  'Your profile',
  'Your baby',
  'Preferences',
  'Permissions',
] as const;

export type OnboardingOverviewStep = {
  id: string;
  emoji: string;
  title: string;
  description: string;
  accent: 'brand' | 'sage';
};

export const ONBOARDING_OVERVIEW_STEPS: OnboardingOverviewStep[] = [
  {
    id: 'track-baby',
    emoji: '👶',
    title: 'Track your baby',
    description: 'Growth, milestones, and vaccinations in one place',
    accent: 'brand',
  },
  {
    id: 'recover-thrive',
    emoji: '💪',
    title: 'Recover & thrive',
    description: 'Postpartum health, nutrition, and gentle exercise',
    accent: 'sage',
  },
  {
    id: 'ai-coach',
    emoji: '✨',
    title: 'AI parenting coach',
    description: 'Personalized guidance whenever you need it',
    accent: 'brand',
  },
];
