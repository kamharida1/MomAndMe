export type PermissionId = 'notifications' | 'camera' | 'health';

export type PermissionStatus = 'undetermined' | 'granted' | 'denied';

export interface PermissionItem {
  id: PermissionId;
  emoji: string;
  title: string;
  description: string;
}

export const ONBOARDING_PERMISSIONS: PermissionItem[] = [
  {
    id: 'notifications',
    emoji: '🔔',
    title: 'Notifications',
    description: 'Milestone reminders, vaccine schedules, and daily tips.',
  },
  {
    id: 'camera',
    emoji: '📷',
    title: 'Camera & photos',
    description: 'Add a profile photo and capture precious moments.',
  },
  {
    id: 'health',
    emoji: '❤️',
    title: 'Health insights',
    description: 'Optional — sync recovery metrics when Apple Health is available.',
  },
];
