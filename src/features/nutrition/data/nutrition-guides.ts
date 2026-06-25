export interface NutritionGuide {
  id: string;
  title: string;
  description: string;
  lifeStage: 'postpartum' | 'breastfeeding' | 'newborn' | 'infant' | 'toddler' | 'child';
  foods: string[];
  avoid?: string[];
  tips: string[];
}

export const NUTRITION_GUIDES: NutritionGuide[] = [
  {
    id: 'postpartum-recovery',
    title: 'Postpartum Recovery Nutrition',
    description: 'Support healing with nutrient-dense whole foods.',
    lifeStage: 'postpartum',
    foods: ['Oats', 'Salmon', 'Leafy greens', 'Eggs', 'Sweet potatoes', 'Bone broth', 'Berries', 'Nuts & seeds'],
    avoid: ['Excess caffeine (>200mg/day)', 'High-mercury fish', 'Unpasteurized dairy'],
    tips: [
      'Eat protein at every meal to support tissue repair',
      'Include iron-rich foods to replenish blood loss',
      'Small frequent meals help stabilize energy',
    ],
  },
  {
    id: 'breastfeeding-foods',
    title: 'Breastfeeding Nutrition',
    description: 'You need ~300–500 extra calories daily while nursing.',
    lifeStage: 'breastfeeding',
    foods: ['Whole grains', 'Avocado', 'Greek yogurt', 'Lentils', 'Spinach', 'Chia seeds', 'Water (3+ liters)'],
    tips: [
      'Eat when hungry — restriction can affect milk supply',
      'Oatmeal may support lactation for some mothers',
      'Limit alcohol; it passes into breast milk',
    ],
  },
  {
    id: 'starting-solids',
    title: 'Starting Solid Foods (6+ months)',
    description: 'Introduce one new food every 3–5 days to watch for allergies.',
    lifeStage: 'infant',
    foods: ['Iron-fortified cereal', 'Pureed avocado', 'Mashed banana', 'Pureed sweet potato', 'Pureed peas', 'Full-fat yogurt'],
    avoid: ['Honey (before 12 months)', 'Cow milk as drink (before 12 months)', 'Choking hazards (whole grapes, nuts)'],
    tips: [
      'Start with single-ingredient purees',
      'Offer allergenic foods early (peanut, egg) unless advised otherwise',
      'Let baby explore textures — messy is normal',
    ],
  },
  {
    id: 'toddler-meals',
    title: 'Toddler Balanced Meals',
    description: 'Aim for variety across food groups at each meal.',
    lifeStage: 'toddler',
    foods: ['Finger foods', 'Colorful vegetables', 'Whole grains', 'Soft fruits', 'Cheese', 'Beans', 'Chicken or fish'],
    tips: [
      'Serve small portions — toddlers eat small amounts frequently',
      'Model healthy eating; avoid pressure or bribing',
      'Limit juice to 4oz/day maximum',
    ],
  },
];

export interface ExerciseChallenge {
  id: string;
  title: string;
  description: string;
  category: 'postpartum' | 'core' | 'cardio' | 'flexibility' | 'pelvic_floor';
  difficulty: 'beginner' | 'intermediate' | 'advanced';
  durationDays: number;
  dailyTasks: string[];
  isPremium: boolean;
}

export const EXERCISE_CHALLENGES: ExerciseChallenge[] = [
  {
    id: 'gentle-recovery-week1',
    title: 'Gentle Recovery — Week 1',
    description: 'Rebuild safely in the first postpartum week with provider clearance.',
    category: 'postpartum',
    difficulty: 'beginner',
    durationDays: 7,
    isPremium: false,
    dailyTasks: [
      '5 min diaphragmatic breathing',
      '10 gentle pelvic floor contractions',
      '5 min gentle walking',
      'Rest & hydration check',
      '5 min gentle stretching',
      '10 min restorative walk',
      'Self-care reflection journal',
    ],
  },
  {
    id: 'core-rebuild-30',
    title: '30-Day Core Rebuild',
    description: 'Progressive core strengthening for diastasis recti recovery.',
    category: 'core',
    difficulty: 'intermediate',
    durationDays: 30,
    isPremium: true,
    dailyTasks: Array.from({ length: 30 }, (_, i) => `Day ${i + 1}: Core activation + progressive holds`),
  },
  {
    id: 'pelvic-floor-14',
    title: '14-Day Pelvic Floor Reset',
    description: 'Structured pelvic floor rehabilitation program.',
    category: 'pelvic_floor',
    difficulty: 'beginner',
    durationDays: 14,
    isPremium: true,
    dailyTasks: Array.from({ length: 14 }, (_, i) => `Day ${i + 1}: Kegels + breathing coordination`),
  },
];
