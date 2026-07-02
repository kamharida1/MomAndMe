import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import type { CommunityCategory } from '@/features/community/data/community-data';

interface PostDraft {
  content: string;
  category: string;
  anonymous: boolean;
  photoUri: string | null;
  updatedAt: string;
}

interface CommunityDraftStore {
  draft: PostDraft | null;
  saveDraft: (draft: Omit<PostDraft, 'updatedAt'>) => void;
  clearDraft: () => void;
}

export const useCommunityDraftStore = create<CommunityDraftStore>()(
  persist(
    (set) => ({
      draft: null,
      saveDraft: (draft) =>
        set({ draft: { ...draft, updatedAt: new Date().toISOString() } }),
      clearDraft: () => set({ draft: null }),
    }),
    { name: 'mama-me-community-draft', storage: createJSONStorage(() => AsyncStorage) }
  )
);

export type { CommunityCategory };
