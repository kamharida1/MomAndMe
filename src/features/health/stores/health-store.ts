import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { format } from 'date-fns';
import { RESOURCE_LIMITS } from '@/core/limits';
import { trimNewest } from '@/shared/utils/bounded-collection';

export interface HealthCheckIn {
  date: string;
  mood: number;
  sleep: number;
  energy: number;
  pain: number;
  weightKg?: number;
  notes?: string;
}

interface HealthStore {
  checkIns: HealthCheckIn[];
  getToday: () => HealthCheckIn | null;
  saveToday: (data: Omit<HealthCheckIn, 'date'>) => void;
  recentWeights: () => { date: string; value: number }[];
  hasAnyCheckIn: () => boolean;
  getHistory: () => HealthCheckIn[];
}

export const useHealthStore = create<HealthStore>()(
  persist(
    (set, get) => ({
      checkIns: [],
      getToday: () => {
        const today = format(new Date(), 'yyyy-MM-dd');
        return get().checkIns.find((c) => c.date === today) ?? null;
      },
      saveToday: (data) => {
        const today = format(new Date(), 'yyyy-MM-dd');
        const next = trimNewest(
          [
            ...get().checkIns.filter((c) => c.date !== today),
            { ...data, date: today },
          ],
          RESOURCE_LIMITS.HEALTH_CHECKINS_MAX
        );
        set({ checkIns: next });
      },
      recentWeights: () =>
        get()
          .checkIns.filter((c) => c.weightKg != null)
          .slice(-8)
          .map((c) => ({ date: c.date, value: c.weightKg! })),
      hasAnyCheckIn: () => get().checkIns.length > 0,
      getHistory: () =>
        [...get().checkIns].sort((a, b) => b.date.localeCompare(a.date)),
    }),
    { name: 'mama-me-health', storage: createJSONStorage(() => AsyncStorage) }
  )
);

export const CHECK_IN_METRICS = [
  { key: 'mood' as const, label: 'Mood', emoji: '😊' },
  { key: 'sleep' as const, label: 'Sleep', emoji: '😴' },
  { key: 'energy' as const, label: 'Energy', emoji: '⚡' },
  { key: 'pain' as const, label: 'Pain level', emoji: '💢' },
];
