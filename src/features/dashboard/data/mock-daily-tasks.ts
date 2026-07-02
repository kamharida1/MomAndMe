export interface DailyTask {
  id: string;
  title: string;
  emoji: string;
  scheduledTime?: string;
  completed: boolean;
  snoozedUntil: string | null;
}

export const MOCK_DAILY_TASKS: DailyTask[] = [
  { id: 't1', title: 'Morning feeding', emoji: '🍼', scheduledTime: '07:30', completed: false, snoozedUntil: null },
  { id: 't2', title: 'Tummy time', emoji: '🤸', scheduledTime: '10:00', completed: false, snoozedUntil: null },
  { id: 't3', title: 'Afternoon walk', emoji: '🚶‍♀️', scheduledTime: '15:00', completed: false, snoozedUntil: null },
  { id: 't4', title: 'Evening check-in', emoji: '📝', scheduledTime: '20:00', completed: false, snoozedUntil: null },
];
