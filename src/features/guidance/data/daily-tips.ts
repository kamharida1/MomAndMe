import type { LifeStage } from '@/features/guidance/data/milestones';

export interface DailyTip {
  id: string;
  title: string;
  body: string;
  category: 'bonding' | 'health' | 'nutrition' | 'development' | 'self_care';
  lifeStage: LifeStage | 'postpartum' | 'all';
  isPremium?: boolean;
}

export const DAILY_TIPS: DailyTip[] = [
  {
    id: 'skin-to-skin',
    title: 'Skin-to-skin contact',
    body: 'Hold your baby chest-to-chest for 15–20 minutes today. It regulates temperature, heart rate, and strengthens bonding.',
    category: 'bonding',
    lifeStage: 'newborn',
  },
  {
    id: 'hydration',
    title: 'Stay hydrated',
    body: 'Aim for 10–12 glasses of water if breastfeeding. Keep a water bottle within reach during feeds.',
    category: 'health',
    lifeStage: 'postpartum',
  },
  {
    id: 'tummy-time',
    title: 'Tummy time',
    body: '3–5 minutes of supervised tummy time helps build neck and shoulder strength. Start after the umbilical cord falls off.',
    category: 'development',
    lifeStage: 'newborn',
  },
  {
    id: 'pelvic-floor',
    title: 'Pelvic floor exercises',
    body: 'Gentle Kegels (5 seconds hold, 5 seconds release, 10 reps) support recovery. Check with your provider before starting.',
    category: 'self_care',
    lifeStage: 'postpartum',
  },
  {
    id: 'solid-food-ready',
    title: 'Signs of solid food readiness',
    body: 'Around 6 months, look for: sitting with support, good head control, interest in food, and loss of tongue-thrust reflex.',
    category: 'nutrition',
    lifeStage: 'infant',
  },
  {
    id: 'iron-rich-foods',
    title: 'Iron-rich first foods',
    body: 'Try pureed lentils, fortified cereals, or mashed sweet potato. Iron is critical as breast milk stores deplete around 6 months.',
    category: 'nutrition',
    lifeStage: 'infant',
  },
  {
    id: 'read-aloud',
    title: 'Read aloud daily',
    body: 'Even 5 minutes of reading builds vocabulary and emotional connection. Point at pictures and use expressive voices.',
    category: 'bonding',
    lifeStage: 'toddler',
  },
  {
    id: 'core-breathing',
    title: 'Diaphragmatic breathing',
    body: 'Lie on your back, breathe into your belly for 5 minutes. This activates deep core muscles and reduces stress hormones.',
    category: 'self_care',
    lifeStage: 'postpartum',
    isPremium: true,
  },
];

export function getDailyTip(lifeStage: LifeTip['lifeStage'], dayOfYear: number): DailyTip {
  const relevant = DAILY_TIPS.filter(
    (t) => t.lifeStage === lifeStage || t.lifeStage === 'all'
  );
  if (relevant.length === 0) return DAILY_TIPS[0];
  return relevant[dayOfYear % relevant.length] ?? DAILY_TIPS[0];
}

type LifeTip = DailyTip;
