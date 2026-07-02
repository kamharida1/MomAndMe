import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { RESOURCE_LIMITS } from '@/core/limits';
import { runMockSeed } from '@/core/config/mock-data';
import { trimNewest } from '@/shared/utils/bounded-collection';
import { generateSleepLogs } from '@/mock-data/generators/child-tracking';
import { resolveChildProfileForSeed } from '@/mock-data/resolve-child';

export type SleepQuality = 'poor' | 'fair' | 'good';

export interface SleepLog {
  id: string;
  childId: string;
  startedAt: string;
  endedAt: string;
  quality?: SleepQuality;
}

export function buildMockSleep(childId: string): SleepLog[] {
  return generateSleepLogs(resolveChildProfileForSeed(childId));
}

interface SleepStore {
  logs: SleepLog[];
  activeSleepChildId: string | null;
  activeSleepStartedAt: string | null;
  seedIfEmpty: (childId: string) => void;
  forChild: (childId: string) => SleepLog[];
  hasOverlap: (childId: string, startedAt: string, endedAt: string) => boolean;
  startSleep: (childId: string) => void;
  endSleep: (childId: string, quality?: SleepQuality) => string | null;
  logPast: (childId: string, startedAt: string, endedAt: string, quality?: SleepQuality) => string | null;
  remove: (id: string) => void;
}

export const useSleepStore = create<SleepStore>()(
  persist(
    (set, get) => ({
      logs: [],
      activeSleepChildId: null,
      activeSleepStartedAt: null,
      seedIfEmpty: (childId) => {
        runMockSeed(() => {
          if (get().logs.some((l) => l.childId === childId)) return;
          set({ logs: [...get().logs, ...buildMockSleep(childId)] });
        });
      },
      forChild: (childId) =>
        get()
          .logs.filter((l) => l.childId === childId)
          .sort((a, b) => b.endedAt.localeCompare(a.endedAt)),
      hasOverlap: (childId, startedAt, endedAt) => {
        const start = new Date(startedAt).getTime();
        const end = new Date(endedAt).getTime();
        if (end <= start) return true;
        return get().logs.some((l) => {
          if (l.childId !== childId) return false;
          const ls = new Date(l.startedAt).getTime();
          const le = new Date(l.endedAt).getTime();
          return start < le && end > ls;
        });
      },
      startSleep: (childId) =>
        set({ activeSleepChildId: childId, activeSleepStartedAt: new Date().toISOString() }),
      endSleep: (childId, quality) => {
        const { activeSleepChildId, activeSleepStartedAt } = get();
        if (!activeSleepStartedAt || activeSleepChildId !== childId) {
          return 'No active sleep session for this child.';
        }
        const endedAt = new Date().toISOString();
        if (get().hasOverlap(childId, activeSleepStartedAt, endedAt)) {
          return 'This session overlaps with an existing log.';
        }
        set({
          logs: trimNewest(
            [
              {
                id: `s-${Date.now()}`,
                childId,
                startedAt: activeSleepStartedAt,
                endedAt,
                quality,
              },
              ...get().logs,
            ],
            RESOURCE_LIMITS.SLEEP_LOGS_MAX
          ),
          activeSleepChildId: null,
          activeSleepStartedAt: null,
        });
        return null;
      },
      logPast: (childId, startedAt, endedAt, quality) => {
        if (get().hasOverlap(childId, startedAt, endedAt)) {
          return 'This session overlaps with an existing log.';
        }
        if (new Date(endedAt).getTime() <= new Date(startedAt).getTime()) {
          return 'End time must be after start time.';
        }
        set({
          logs: trimNewest(
            [{ id: `s-${Date.now()}`, childId, startedAt, endedAt, quality }, ...get().logs],
            RESOURCE_LIMITS.SLEEP_LOGS_MAX
          ),
        });
        return null;
      },
      remove: (id) => set({ logs: get().logs.filter((l) => l.id !== id) }),
    }),
    { name: 'mama-me-sleep', storage: createJSONStorage(() => AsyncStorage) }
  )
);

export function formatSleepDuration(startedAt: string, endedAt: string): string {
  const mins = Math.round((new Date(endedAt).getTime() - new Date(startedAt).getTime()) / 60000);
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  if (h === 0) return `${m}m`;
  return `${h}h ${m}m`;
}
