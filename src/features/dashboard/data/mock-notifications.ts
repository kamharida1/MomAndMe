import { MOCK_WORLD } from '@/mock-data/world';

export type NotificationCategory = 'milestone' | 'vaccine' | 'community' | 'coach';

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  category: NotificationCategory;
  createdAt: string;
  read: boolean;
  route?: string;
}

export const MOCK_NOTIFICATIONS: AppNotification[] = MOCK_WORLD.notifications;

export const NOTIFICATION_CATEGORY_EMOJI: Record<NotificationCategory, string> = {
  milestone: '🎯',
  vaccine: '💉',
  community: '💬',
  coach: '✨',
};
