import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

export type NotificationType =
  | 'milestones'
  | 'vaccines'
  | 'dailyTips'
  | 'community'
  | 'coach'
  | 'challenges';

interface NotificationPrefs {
  enabled: Record<NotificationType, boolean>;
  quietHoursEnabled: boolean;
  quietHoursStart: string;
  quietHoursEnd: string;
  syncStatus: 'synced' | 'saving';
  setTypeEnabled: (type: NotificationType, enabled: boolean) => void;
  setQuietHours: (enabled: boolean, start?: string, end?: string) => void;
  markSaving: () => void;
  markSynced: () => void;
}

const DEFAULT_ENABLED: Record<NotificationType, boolean> = {
  milestones: true,
  vaccines: true,
  dailyTips: true,
  community: false,
  coach: true,
  challenges: true,
};

export function hasAnyNotificationTypeEnabled(
  enabled: Record<NotificationType, boolean>
): boolean {
  return Object.values(enabled).some(Boolean);
}

export const useNotificationPrefsStore = create<NotificationPrefs>()(
  persist(
    (set, get) => ({
      enabled: DEFAULT_ENABLED,
      quietHoursEnabled: false,
      quietHoursStart: '22:00',
      quietHoursEnd: '07:00',
      syncStatus: 'synced',
      setTypeEnabled: (type, enabled) => {
        set({
          enabled: { ...get().enabled, [type]: enabled },
          syncStatus: 'saving',
        });
        setTimeout(() => set({ syncStatus: 'synced' }), 500);
      },
      setQuietHours: (quietHoursEnabled, start, end) => {
        set({
          quietHoursEnabled,
          ...(start ? { quietHoursStart: start } : {}),
          ...(end ? { quietHoursEnd: end } : {}),
          syncStatus: 'saving',
        });
        setTimeout(() => set({ syncStatus: 'synced' }), 500);
      },
      markSaving: () => set({ syncStatus: 'saving' }),
      markSynced: () => set({ syncStatus: 'synced' }),
    }),
    { name: 'mama-me-notification-prefs', storage: createJSONStorage(() => AsyncStorage) }
  )
);

export const NOTIFICATION_TYPE_LABELS: Record<NotificationType, { label: string; description: string }> = {
  milestones: { label: 'Milestone reminders', description: 'When your baby hits development windows' },
  vaccines: { label: 'Vaccine reminders', description: 'Upcoming immunization due dates' },
  dailyTips: { label: 'Daily tips & tasks', description: 'Morning guidance and checklist nudges' },
  community: { label: 'Community replies', description: 'When someone replies to your posts' },
  coach: { label: 'AI coach tips', description: 'Follow-up suggestions from your coach' },
  challenges: { label: 'Challenge updates', description: 'Progress and new wellness programs' },
};
