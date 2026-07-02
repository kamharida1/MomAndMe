import type { DailyTip } from '@/features/guidance/data/daily-tips';

export const FALLBACK_DAILY_TIP: DailyTip = {
  id: 'encouragement',
  title: "You're doing great",
  body: 'Small consistent moments of care add up. Take a breath, hydrate, and celebrate one win today.',
  category: 'self_care',
  lifeStage: 'all',
};
