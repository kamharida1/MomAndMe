import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import {
  MOCK_DAILY_TASKS,
  type DailyTask,
} from '@/features/dashboard/data/mock-daily-tasks';

interface DailyTasksState {
  tasks: DailyTask[];
  complete: (id: string) => void;
  uncomplete: (id: string) => void;
  snooze: (id: string, until: string) => void;
  skip: (id: string) => void;
  reset: () => void;
}

export const useDailyTasksStore = create<DailyTasksState>()(
  persist(
    (set, get) => ({
      tasks: MOCK_DAILY_TASKS,
      complete: (id) =>
        set({
          tasks: get().tasks.map((t) => (t.id === id ? { ...t, completed: true } : t)),
        }),
      uncomplete: (id) =>
        set({
          tasks: get().tasks.map((t) => (t.id === id ? { ...t, completed: false } : t)),
        }),
      snooze: (id, until) =>
        set({
          tasks: get().tasks.map((t) => (t.id === id ? { ...t, snoozedUntil: until } : t)),
        }),
      skip: (id) =>
        set({
          tasks: get().tasks.filter((t) => t.id !== id),
        }),
      reset: () => set({ tasks: MOCK_DAILY_TASKS }),
    }),
    {
      name: 'mama-me-daily-tasks',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);

export function useDailyTasks() {
  const { tasks, complete, uncomplete, snooze, skip } = useDailyTasksStore();

  const now = Date.now();
  const activeTasks = tasks.filter((t) => !t.snoozedUntil || new Date(t.snoozedUntil).getTime() <= now);
  const pending = activeTasks.filter((t) => !t.completed);
  const completed = activeTasks.filter((t) => t.completed);
  const progress = activeTasks.length === 0 ? 0 : completed.length / activeTasks.length;
  const allComplete = activeTasks.length > 0 && pending.length === 0;

  return {
    tasks: activeTasks,
    pending,
    completed,
    progress,
    allComplete,
    complete,
    uncomplete,
    snooze,
    skip,
  };
}
