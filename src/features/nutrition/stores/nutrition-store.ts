import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { RESOURCE_LIMITS } from '@/core/limits';
import { trimNewest } from '@/shared/utils/bounded-collection';
import { MEAL_PLAN_TEMPLATES } from '@/mock-data/generators/platform';

export type FoodLogType = 'meal' | 'snack' | 'water' | 'supplement' | 'symptom';

export interface FoodLogEntry {
  id: string;
  type: FoodLogType;
  label: string;
  loggedAt: string;
  notes?: string;
}

export interface MealPlanDay {
  day: string;
  breakfast: string;
  lunch: string;
  dinner: string;
  snack: string;
}

export const MOCK_MEAL_PLAN: MealPlanDay[] = MEAL_PLAN_TEMPLATES;

interface NutritionStore {
  bookmarks: string[];
  foodLogs: FoodLogEntry[];
  mealPlanGenerated: boolean;
  mealPlan: MealPlanDay[];
  cookedKeys: string[];
  toggleBookmark: (guideId: string) => void;
  isBookmarked: (guideId: string) => boolean;
  addFoodLog: (type: FoodLogType, label: string, notes?: string) => void;
  removeFoodLog: (id: string) => void;
  todayLogs: () => FoodLogEntry[];
  generateMealPlan: () => void;
  swapMeal: (day: string, meal: keyof Omit<MealPlanDay, 'day'>, value: string) => void;
  toggleCooked: (day: string, meal: string) => void;
  isCooked: (day: string, meal: string) => boolean;
}

export const MEAL_SWAP_OPTIONS = [
  'Greek yogurt parfait',
  'Veggie omelet',
  'Salmon & rice bowl',
  'Lentil soup',
  'Chicken salad wrap',
  'Tofu stir-fry',
];

export const useNutritionStore = create<NutritionStore>()(
  persist(
    (set, get) => ({
      bookmarks: [],
      foodLogs: [],
      mealPlanGenerated: false,
      mealPlan: MOCK_MEAL_PLAN,
      cookedKeys: [],
      toggleBookmark: (guideId) => {
        const { bookmarks } = get();
        set({
          bookmarks: bookmarks.includes(guideId)
            ? bookmarks.filter((id) => id !== guideId)
            : [...bookmarks, guideId],
        });
      },
      isBookmarked: (guideId) => get().bookmarks.includes(guideId),
      addFoodLog: (type, label, notes) =>
        set({
          foodLogs: trimNewest(
            [
              {
                id: `food-${Date.now()}`,
                type,
                label,
                notes,
                loggedAt: new Date().toISOString(),
              },
              ...get().foodLogs,
            ],
            RESOURCE_LIMITS.FOOD_LOGS_MAX
          ),
        }),
      removeFoodLog: (id) =>
        set({ foodLogs: get().foodLogs.filter((l) => l.id !== id) }),
      todayLogs: () => {
        const today = new Date().toISOString().slice(0, 10);
        return get().foodLogs.filter((l) => l.loggedAt.startsWith(today));
      },
      generateMealPlan: () =>
        set({ mealPlanGenerated: true, mealPlan: [...MOCK_MEAL_PLAN], cookedKeys: [] }),
      swapMeal: (day, meal, value) =>
        set({
          mealPlan: get().mealPlan.map((d) => (d.day === day ? { ...d, [meal]: value } : d)),
        }),
      toggleCooked: (day, meal) => {
        const key = `${day}-${meal}`;
        const cooked = get().cookedKeys;
        set({
          cookedKeys: cooked.includes(key) ? cooked.filter((k) => k !== key) : [...cooked, key],
        });
      },
      isCooked: (day, meal) => get().cookedKeys.includes(`${day}-${meal}`),
    }),
    { name: 'mama-me-nutrition', storage: createJSONStorage(() => AsyncStorage) }
  )
);

export const QUICK_LOG_ITEMS: { type: FoodLogType; label: string; emoji: string }[] = [
  { type: 'meal', label: 'Breakfast', emoji: '🍳' },
  { type: 'meal', label: 'Lunch', emoji: '🥗' },
  { type: 'meal', label: 'Dinner', emoji: '🍽️' },
  { type: 'snack', label: 'Snack', emoji: '🍎' },
  { type: 'water', label: 'Water', emoji: '💧' },
  { type: 'supplement', label: 'Vitamin', emoji: '💊' },
  { type: 'symptom', label: 'Symptom', emoji: '📝' },
];

export const NUTRITION_STAGE_TABS = [
  { id: 'postpartum', label: 'Postpartum' },
  { id: 'breastfeeding', label: 'Nursing' },
  { id: 'infant', label: 'Baby' },
  { id: 'toddler', label: 'Toddler' },
] as const;
