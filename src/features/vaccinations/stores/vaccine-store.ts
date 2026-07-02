import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { runMockSeed } from '@/core/config/mock-data';
import { generateVaccinationRecords } from '@/mock-data/generators/child-tracking';
import { resolveChildProfileForSeed } from '@/mock-data/resolve-child';

export type VaccineStatus = 'upcoming' | 'completed' | 'overdue';

export interface VaccineRecord {
  id: string;
  childId: string;
  name: string;
  dose: string;
  scheduledDate: string;
  administeredDate?: string;
  status: VaccineStatus;
  provider?: string;
  lot?: string;
  notes?: string;
}

export function buildMockVaccines(childId: string): VaccineRecord[] {
  return generateVaccinationRecords(resolveChildProfileForSeed(childId));
}

interface VaccineStore {
  records: VaccineRecord[];
  remindersEnabled: boolean;
  leadDays: number;
  pushEnabled: boolean;
  emailEnabled: boolean;
  seedIfEmpty: (childId: string) => void;
  generateSchedule: (childId: string) => void;
  forChild: (childId: string) => VaccineRecord[];
  markAdministered: (id: string, date: string, provider?: string) => void;
  reschedule: (id: string, date: string) => void;
  update: (id: string, updates: Partial<VaccineRecord>) => void;
  remove: (id: string) => void;
  setReminders: (enabled: boolean, leadDays: number, pushEnabled?: boolean, emailEnabled?: boolean) => void;
}

export const useVaccineStore = create<VaccineStore>()(
  persist(
    (set, get) => ({
      records: [],
      remindersEnabled: true,
      leadDays: 7,
      pushEnabled: true,
      emailEnabled: false,
      seedIfEmpty: (childId) => {
        runMockSeed(() => {
          if (get().records.some((r) => r.childId === childId)) return;
          set({ records: [...get().records, ...buildMockVaccines(childId)] });
        });
      },
      generateSchedule: (childId) => {
        if (get().records.some((r) => r.childId === childId)) return;
        set({ records: [...get().records, ...buildMockVaccines(childId)] });
      },
      forChild: (childId) =>
        get().records
          .filter((r) => r.childId === childId)
          .sort((a, b) => a.scheduledDate.localeCompare(b.scheduledDate)),
      markAdministered: (id, date, provider) =>
        set({
          records: get().records.map((r) =>
            r.id === id
              ? {
                  ...r,
                  status: 'completed' as const,
                  administeredDate: date,
                  provider: provider ?? r.provider,
                }
              : r
          ),
        }),
      reschedule: (id, date) =>
        set({
          records: get().records.map((r) =>
            r.id === id
              ? {
                  ...r,
                  scheduledDate: date,
                  status: r.status === 'overdue' ? ('upcoming' as const) : r.status,
                }
              : r
          ),
        }),
      update: (id, updates) =>
        set({
          records: get().records.map((r) => (r.id === id ? { ...r, ...updates } : r)),
        }),
      remove: (id) => set({ records: get().records.filter((r) => r.id !== id) }),
      setReminders: (remindersEnabled, leadDays, pushEnabled, emailEnabled) =>
        set({
          remindersEnabled,
          leadDays,
          ...(pushEnabled !== undefined ? { pushEnabled } : {}),
          ...(emailEnabled !== undefined ? { emailEnabled } : {}),
        }),
    }),
    { name: 'mama-me-vaccines', storage: createJSONStorage(() => AsyncStorage) }
  )
);
