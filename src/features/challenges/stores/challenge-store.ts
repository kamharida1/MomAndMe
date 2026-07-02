import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { runMockSeed } from '@/core/config/mock-data';
import { useAuthStore } from '@/core/stores';
import { MOCK_IDS } from '@/mock-data/personas';

export type EnrollmentStatus = 'active' | 'completed' | 'paused';

export interface ChallengeEnrollment {
  challengeId: string;
  startedAt: string;
  currentDay: number;
  completedDayIndices: number[];
  completionDates: string[];
  status: EnrollmentStatus;
  streak: number;
  lastCompletedDate?: string;
  completedAt?: string;
}

interface ChallengeStore {
  enrollments: ChallengeEnrollment[];
  seedIfEmpty: () => void;
  getEnrollment: (challengeId: string) => ChallengeEnrollment | null;
  getActive: () => ChallengeEnrollment | null;
  getPaused: () => ChallengeEnrollment | null;
  getCompletionDates: () => string[];
  enroll: (challengeId: string) => void;
  completeToday: (challengeId: string, totalDays: number) => boolean;
  skipToday: (challengeId: string, totalDays: number) => void;
  pause: (challengeId: string) => void;
  resume: (challengeId: string) => void;
  abandon: (challengeId: string) => void;
}

export const useChallengeStore = create<ChallengeStore>()(
  persist(
    (set, get) => ({
      enrollments: [],
      seedIfEmpty: () => {
        runMockSeed(() => {
          if (get().enrollments.length > 0) return;
          const { MOCK_WORLD } = require('@/mock-data/world') as typeof import('@/mock-data/world');
          const userId = useAuthStore.getState().user?.id;
          const seed =
            (userId ? MOCK_WORLD.challengeEnrollmentsByUserId[userId] : undefined) ??
            MOCK_WORLD.challengeEnrollmentsByUserId[MOCK_IDS.mothers.maya];
          set({ enrollments: seed });
        });
      },
      getEnrollment: (challengeId) =>
        get().enrollments.find((e) => e.challengeId === challengeId) ?? null,
      getActive: () =>
        get().enrollments.find((e) => e.status === 'active') ?? null,
      getPaused: () =>
        get().enrollments.find((e) => e.status === 'paused') ?? null,
      getCompletionDates: () =>
        get().enrollments.flatMap((e) => e.completionDates ?? []),
      enroll: (challengeId) => {
        const existing = get().enrollments.filter((e) => e.challengeId !== challengeId);
        set({
          enrollments: [
            ...existing.map((e) =>
              e.status === 'active' ? { ...e, status: 'paused' as const } : e
            ),
            {
              challengeId,
              startedAt: new Date().toISOString(),
              currentDay: 1,
              completedDayIndices: [],
              completionDates: [],
              status: 'active',
              streak: 0,
            },
          ],
        });
      },
      completeToday: (challengeId, totalDays) => {
        const today = new Date().toISOString().slice(0, 10);
        let finished = false;
        set({
          enrollments: get().enrollments.map((e) => {
            if (e.challengeId !== challengeId) return e;
            const dayIndex = e.currentDay - 1;
            if (e.completedDayIndices.includes(dayIndex)) return e;
            const completed = [...e.completedDayIndices, dayIndex];
            const dates = [...(e.completionDates ?? []), today];
            const streak = e.lastCompletedDate === today ? e.streak : e.streak + 1;
            const allDone = completed.length >= totalDays;
            if (allDone) finished = true;
            return {
              ...e,
              completedDayIndices: completed,
              completionDates: dates,
              currentDay: Math.min(e.currentDay + 1, totalDays),
              streak,
              lastCompletedDate: today,
              status: allDone ? ('completed' as const) : e.status,
              completedAt: allDone ? new Date().toISOString() : e.completedAt,
            };
          }),
        });
        return finished;
      },
      skipToday: (challengeId, totalDays) =>
        set({
          enrollments: get().enrollments.map((e) =>
            e.challengeId === challengeId
              ? { ...e, currentDay: Math.min(e.currentDay + 1, totalDays) }
              : e
          ),
        }),
      pause: (challengeId) =>
        set({
          enrollments: get().enrollments.map((e) =>
            e.challengeId === challengeId ? { ...e, status: 'paused' as const } : e
          ),
        }),
      resume: (challengeId) => {
        set({
          enrollments: get().enrollments.map((e) => {
            if (e.challengeId === challengeId) {
              return { ...e, status: 'active' as const };
            }
            if (e.status === 'active') {
              return { ...e, status: 'paused' as const };
            }
            return e;
          }),
        });
      },
      abandon: (challengeId) =>
        set({
          enrollments: get().enrollments.filter((e) => e.challengeId !== challengeId),
        }),
    }),
    { name: 'mama-me-challenges', storage: createJSONStorage(() => AsyncStorage) }
  )
);

export const CHALLENGE_CATEGORIES = [
  { id: 'all', label: 'All' },
  { id: 'postpartum', label: 'Postpartum' },
  { id: 'core', label: 'Core' },
  { id: 'cardio', label: 'Cardio' },
  { id: 'pelvic_floor', label: 'Pelvic floor' },
] as const;
