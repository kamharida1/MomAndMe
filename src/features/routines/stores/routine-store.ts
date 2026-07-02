import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { runMockSeed } from '@/core/config/mock-data';
import { generateRoutines } from '@/mock-data/generators/child-tracking';
import { resolveChildProfileForSeed } from '@/mock-data/resolve-child';

export type RoutineType = 'feeding' | 'nap' | 'bedtime' | 'play';

export interface Routine {
  id: string;
  childId: string;
  title: string;
  time: string;
  days: string[];
  type: RoutineType;
  active: boolean;
}

export function buildMockRoutines(childId: string): Routine[] {
  return generateRoutines(resolveChildProfileForSeed(childId));
}

interface RoutineStore {
  routines: Routine[];
  seedIfEmpty: (childId: string) => void;
  forChild: (childId: string) => Routine[];
  toggle: (id: string) => void;
  add: (routine: Omit<Routine, 'id'>) => void;
  remove: (id: string) => void;
  addFromTemplate: (childId: string, template: 'feeding' | 'bedtime') => void;
}

export const useRoutineStore = create<RoutineStore>()(
  persist(
    (set, get) => ({
      routines: [],
      seedIfEmpty: (childId) => {
        runMockSeed(() => {
          if (get().routines.some((r) => r.childId === childId)) return;
          set({ routines: [...get().routines, ...buildMockRoutines(childId)] });
        });
      },
      forChild: (childId) => get().routines.filter((r) => r.childId === childId),
      toggle: (id) =>
        set({
          routines: get().routines.map((r) =>
            r.id === id ? { ...r, active: !r.active } : r
          ),
        }),
      add: (routine) =>
        set({
          routines: [...get().routines, { ...routine, id: `r-${Date.now()}` }],
        }),
      remove: (id) => set({ routines: get().routines.filter((r) => r.id !== id) }),
      addFromTemplate: (childId, template) => {
        const templateRoutine =
          template === 'feeding'
            ? { title: 'Morning feed', time: '07:00', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], type: 'feeding' as const, active: true }
            : { title: 'Bedtime routine', time: '19:30', days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'], type: 'bedtime' as const, active: true };
        get().add({ childId, ...templateRoutine });
      },
    }),
    { name: 'mama-me-routines', storage: createJSONStorage(() => AsyncStorage) }
  )
);

export const ROUTINE_TYPE_EMOJI: Record<RoutineType, string> = {
  feeding: '🍼',
  nap: '😴',
  bedtime: '🌙',
  play: '🧸',
};
