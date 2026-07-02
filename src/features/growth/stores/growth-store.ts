import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { RESOURCE_LIMITS } from '@/core/limits';
import { runMockSeed } from '@/core/config/mock-data';
import { trimNewest } from '@/shared/utils/bounded-collection';
import { generateGrowthHistory } from '@/mock-data/generators/child-tracking';
import { resolveChildProfileForSeed } from '@/mock-data/resolve-child';

export interface GrowthMeasurement {
  id: string;
  childId: string;
  date: string;
  weightKg?: number;
  heightCm?: number;
  headCm?: number;
  notes?: string;
}

export function buildMockGrowth(childId: string): GrowthMeasurement[] {
  return generateGrowthHistory(resolveChildProfileForSeed(childId));
}

interface GrowthStore {
  measurements: GrowthMeasurement[];
  seedIfEmpty: (childId: string) => void;
  add: (measurement: Omit<GrowthMeasurement, 'id'>) => void;
  update: (id: string, updates: Partial<GrowthMeasurement>) => void;
  remove: (id: string) => void;
  getById: (id: string) => GrowthMeasurement | null;
  forChild: (childId: string) => GrowthMeasurement[];
}

export const useGrowthStore = create<GrowthStore>()(
  persist(
    (set, get) => ({
      measurements: [],
      seedIfEmpty: (childId) => {
        runMockSeed(() => {
          const existing = get().measurements.filter((m) => m.childId === childId);
          if (existing.length === 0) {
            set({ measurements: [...get().measurements, ...buildMockGrowth(childId)] });
          }
        });
      },
      add: (measurement) =>
        set({
          measurements: trimNewest(
            [
              ...get().measurements,
              { ...measurement, id: `g-${Date.now()}` },
            ],
            RESOURCE_LIMITS.GROWTH_MEASUREMENTS_MAX
          ),
        }),
      update: (id, updates) =>
        set({
          measurements: get().measurements.map((m) => (m.id === id ? { ...m, ...updates } : m)),
        }),
      remove: (id) =>
        set({ measurements: get().measurements.filter((m) => m.id !== id) }),
      getById: (id) => get().measurements.find((m) => m.id === id) ?? null,
      forChild: (childId) =>
        get()
          .measurements.filter((m) => m.childId === childId)
          .sort((a, b) => b.date.localeCompare(a.date)),
    }),
    { name: 'mama-me-growth', storage: createJSONStorage(() => AsyncStorage) }
  )
);

export function estimateWeightPercentile(weightKg: number, months: number): number {
  const baseline = 3.2 + months * 0.55;
  const diff = weightKg - baseline;
  return Math.min(99, Math.max(5, Math.round(50 + diff * 12)));
}
