import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

interface PrivacyStore {
  analyticsOptOut: boolean;
  exportStatus: 'idle' | 'pending' | 'failed';
  setAnalyticsOptOut: (optOut: boolean) => void;
  setExportStatus: (status: 'idle' | 'pending' | 'failed') => void;
}

export const usePrivacyStore = create<PrivacyStore>()(
  persist(
    (set) => ({
      analyticsOptOut: false,
      exportStatus: 'idle',
      setAnalyticsOptOut: (analyticsOptOut) => set({ analyticsOptOut }),
      setExportStatus: (exportStatus) => set({ exportStatus }),
    }),
    { name: 'mama-me-privacy', storage: createJSONStorage(() => AsyncStorage) }
  )
);
