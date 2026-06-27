export interface OnboardingGoal {
  id: string;
  label: string;
  emoji: string;
}

export const ONBOARDING_GOALS: OnboardingGoal[] = [
  { id: 'recovery', label: 'Postpartum recovery', emoji: '💗' },
  { id: 'development', label: 'Baby development tracking', emoji: '👶' },
  { id: 'nutrition', label: 'Nutrition guidance', emoji: '🥗' },
  { id: 'exercise', label: 'Exercise & fitness', emoji: '🏃‍♀️' },
  { id: 'mental', label: 'Mental wellbeing', emoji: '🧠' },
  { id: 'community', label: 'Community support', emoji: '👥' },
];
