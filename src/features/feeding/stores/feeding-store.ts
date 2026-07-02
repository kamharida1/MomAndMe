import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { RESOURCE_LIMITS } from '@/core/limits';
import { runMockSeed } from '@/core/config/mock-data';
import { trimNewest } from '@/shared/utils/bounded-collection';
import { generateFeedingLogs } from '@/mock-data/generators/child-tracking';
import { resolveChildProfileForSeed } from '@/mock-data/resolve-child';

export type FeedType = 'breast' | 'bottle' | 'solid';

export interface FeedLog {
  id: string;
  childId: string;
  type: FeedType;
  amountMl?: number;
  durationMin?: number;
  loggedAt: string;
  notes?: string;
}

export function buildMockFeeds(childId: string): FeedLog[] {
  return generateFeedingLogs(resolveChildProfileForSeed(childId));
}

interface FeedingStore {
  logs: FeedLog[];
  activeTimerChildId: string | null;
  activeTimerStartedAt: string | null;
  activeTimerType: FeedType | null;
  seedIfEmpty: (childId: string) => void;
  forChild: (childId: string) => FeedLog[];
  todayForChild: (childId: string) => FeedLog[];
  startTimer: (childId: string, type: FeedType) => void;
  stopTimer: (childId: string) => void;
  quickLog: (childId: string, type: FeedType, amountMl?: number, notes?: string) => void;
  update: (id: string, updates: Partial<FeedLog>) => void;
  remove: (id: string) => void;
}

export const useFeedingStore = create<FeedingStore>()(
  persist(
    (set, get) => ({
      logs: [],
      activeTimerChildId: null,
      activeTimerStartedAt: null,
      activeTimerType: null,
      seedIfEmpty: (childId) => {
        runMockSeed(() => {
          if (get().logs.some((l) => l.childId === childId)) return;
          set({ logs: [...get().logs, ...buildMockFeeds(childId)] });
        });
      },
      forChild: (childId) =>
        get()
          .logs.filter((l) => l.childId === childId)
          .sort((a, b) => b.loggedAt.localeCompare(a.loggedAt)),
      todayForChild: (childId) => {
        const today = new Date().toISOString().slice(0, 10);
        return get()
          .logs.filter((l) => l.childId === childId && l.loggedAt.startsWith(today))
          .sort((a, b) => b.loggedAt.localeCompare(a.loggedAt));
      },
      startTimer: (childId, type) =>
        set({
          activeTimerChildId: childId,
          activeTimerStartedAt: new Date().toISOString(),
          activeTimerType: type,
        }),
      stopTimer: (childId) => {
        const { activeTimerChildId, activeTimerStartedAt, activeTimerType } = get();
        if (!activeTimerStartedAt || !activeTimerType || activeTimerChildId !== childId) return;
        const durationMin = Math.max(
          1,
          Math.round((Date.now() - new Date(activeTimerStartedAt).getTime()) / 60000)
        );
        set({
          logs: trimNewest(
            [
              {
                id: `f-${Date.now()}`,
                childId,
                type: activeTimerType,
                durationMin,
                loggedAt: new Date().toISOString(),
              },
              ...get().logs,
            ],
            RESOURCE_LIMITS.FEEDING_LOGS_MAX
          ),
          activeTimerChildId: null,
          activeTimerStartedAt: null,
          activeTimerType: null,
        });
      },
      quickLog: (childId, type, amountMl, notes) =>
        set({
          logs: trimNewest(
            [
              {
                id: `f-${Date.now()}`,
                childId,
                type,
                amountMl,
                notes,
                loggedAt: new Date().toISOString(),
              },
              ...get().logs,
            ],
            RESOURCE_LIMITS.FEEDING_LOGS_MAX
          ),
        }),
      update: (id, updates) =>
        set({
          logs: get().logs.map((l) => (l.id === id ? { ...l, ...updates } : l)),
        }),
      remove: (id) => set({ logs: get().logs.filter((l) => l.id !== id) }),
    }),
    { name: 'mama-me-feeding', storage: createJSONStorage(() => AsyncStorage) }
  )
);
