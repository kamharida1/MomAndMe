import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type MilestoneStatus = 'pending' | 'achieved' | 'skipped';

export interface MilestoneProgress {
  milestoneId: string;
  childId: string;
  status: MilestoneStatus;
  achievedAt?: string;
  note?: string;
}

interface MilestoneStore {
  records: MilestoneProgress[];
  photos: Record<string, string[]>;
  getStatus: (childId: string, milestoneId: string) => MilestoneStatus;
  getPhotos: (childId: string, milestoneId: string) => string[];
  addPhoto: (childId: string, milestoneId: string, uri: string) => void;
  removePhoto: (childId: string, milestoneId: string, uri: string) => void;
  markAchieved: (childId: string, milestoneId: string, note?: string) => void;
  markSkipped: (childId: string, milestoneId: string) => void;
  resetPending: (childId: string, milestoneId: string) => void;
}

function photoKey(childId: string, milestoneId: string) {
  return `${childId}:${milestoneId}`;
}

export const useMilestoneStore = create<MilestoneStore>()(
  persist(
    (set, get) => ({
      records: [],
      photos: {},
      getStatus: (childId, milestoneId) => {
        const record = get().records.find(
          (r) => r.childId === childId && r.milestoneId === milestoneId
        );
        return record?.status ?? 'pending';
      },
      getPhotos: (childId, milestoneId) => get().photos[photoKey(childId, milestoneId)] ?? [],
      addPhoto: (childId, milestoneId, uri) => {
        const key = photoKey(childId, milestoneId);
        const existing = get().photos[key] ?? [];
        set({ photos: { ...get().photos, [key]: [...existing, uri] } });
      },
      removePhoto: (childId, milestoneId, uri) => {
        const key = photoKey(childId, milestoneId);
        set({
          photos: {
            ...get().photos,
            [key]: (get().photos[key] ?? []).filter((u) => u !== uri),
          },
        });
      },
      markAchieved: (childId, milestoneId, note) =>
        set({
          records: [
            ...get().records.filter(
              (r) => !(r.childId === childId && r.milestoneId === milestoneId)
            ),
            {
              childId,
              milestoneId,
              status: 'achieved',
              achievedAt: new Date().toISOString(),
              note,
            },
          ],
        }),
      markSkipped: (childId, milestoneId) =>
        set({
          records: [
            ...get().records.filter(
              (r) => !(r.childId === childId && r.milestoneId === milestoneId)
            ),
            { childId, milestoneId, status: 'skipped' },
          ],
        }),
      resetPending: (childId, milestoneId) =>
        set({
          records: get().records.filter(
            (r) => !(r.childId === childId && r.milestoneId === milestoneId)
          ),
        }),
    }),
    { name: 'mama-me-milestones', storage: createJSONStorage(() => AsyncStorage) }
  )
);

export const MILESTONE_CATEGORY_LABELS: Record<string, string> = {
  motor: 'Motor',
  cognitive: 'Cognitive',
  language: 'Language',
  social: 'Social',
  feeding: 'Feeding',
};
