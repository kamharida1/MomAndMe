export const HOME_QUICK_ACTIONS = [
  { id: 'health', label: 'Log health', emoji: '📝', route: '/(app)/(tabs)/health' },
  { id: 'growth', label: 'Growth', emoji: '📈', route: '/(app)/child/growth' },
  { id: 'tasks', label: 'Daily tasks', emoji: '✅', route: '/(app)/daily-tasks' },
  { id: 'challenges', label: 'Challenges', emoji: '🏃‍♀️', route: '/(app)/challenges' },
  { id: 'rewards', label: 'Rewards', emoji: '🏆', route: '/(app)/gamification' },
] as const;
