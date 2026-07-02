import type { AppNotification, NotificationCategory } from '@/features/dashboard/data/mock-notifications';
import { resolveNotificationRoute } from '@/shared/utils/safe-route';
import { sanitizeText } from '@/shared/utils/input-safety';

const NOTIFICATION_TITLE_MAX = 200;
const NOTIFICATION_BODY_MAX = 2000;

function mapCategory(type: unknown): NotificationCategory {
  const value = typeof type === 'string' ? type : '';
  switch (value) {
    case 'milestone':
      return 'milestone';
    case 'vaccination':
      return 'vaccine';
    case 'community':
      return 'community';
    case 'coach':
    case 'challenge':
    case 'gamification':
    case 'daily_guidance':
      return 'coach';
    default:
      return 'milestone';
  }
}

/** Tolerates null, missing fields, and malformed API rows without throwing. */
export function parseNotificationRow(row: unknown): AppNotification | null {
  if (!row || typeof row !== 'object') return null;

  const record = row as Record<string, unknown>;
  const id = typeof record.id === 'string' ? record.id.trim() : '';
  if (!id) return null;

  const title =
    typeof record.title === 'string'
      ? sanitizeText(record.title, NOTIFICATION_TITLE_MAX)
      : 'Notification';
  const body =
    typeof record.body === 'string'
      ? sanitizeText(record.body, NOTIFICATION_BODY_MAX)
      : '';

  const createdAt =
    typeof record.created_at === 'string' && record.created_at.trim()
      ? record.created_at
      : new Date().toISOString();

  const read = Boolean(record.is_read);
  const actionUrl = typeof record.action_url === 'string' ? record.action_url : null;

  return {
    id,
    title: title || 'Notification',
    body,
    category: mapCategory(record.type),
    createdAt,
    read,
    route: resolveNotificationRoute(actionUrl),
  };
}

export function parseNotificationList(rows: unknown): AppNotification[] {
  if (!Array.isArray(rows)) return [];
  return rows
    .map(parseNotificationRow)
    .filter((row): row is AppNotification => row !== null);
}
