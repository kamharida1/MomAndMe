import { RESOURCE_LIMITS } from '@/core/limits';
import type { AppNotification } from '@/features/dashboard/data/mock-notifications';

export function capNotifications(
  items: AppNotification[],
  max = RESOURCE_LIMITS.NOTIFICATIONS_IN_MEMORY
): AppNotification[] {
  return items.length <= max ? items : items.slice(0, max);
}

export function countUnreadNotifications(items: AppNotification[]): number {
  let count = 0;
  for (const item of items) {
    if (!item.read) count += 1;
  }
  return count;
}

export function groupNotificationsByDate(
  items: AppNotification[],
  todayMs: number
): { today: AppNotification[]; earlier: AppNotification[] } {
  const today: AppNotification[] = [];
  const earlier: AppNotification[] = [];
  for (const item of items) {
    if (new Date(item.createdAt).getTime() >= todayMs) {
      today.push(item);
    } else {
      earlier.push(item);
    }
  }
  return { today, earlier };
}

/**
 * Merge a push burst without materializing the full union in memory.
 * Newest incoming items win; total length is capped.
 */
export function mergePushBurst(
  existing: AppNotification[],
  incoming: AppNotification[],
  max = RESOURCE_LIMITS.NOTIFICATIONS_IN_MEMORY
): AppNotification[] {
  if (incoming.length === 0) return capNotifications(existing, max);

  const seen = new Set<string>();
  const merged: AppNotification[] = [];

  const push = (item: AppNotification) => {
    if (seen.has(item.id)) return;
    seen.add(item.id);
    merged.push(item);
  };

  for (const item of incoming) {
    push(item);
    if (merged.length >= max) return merged;
  }

  for (const item of existing) {
    push(item);
    if (merged.length >= max) break;
  }

  return merged;
}

/** Process simultaneous push payloads in bounded batches (low memory / low battery). */
export function ingestPushBurst(
  existing: AppNotification[],
  incoming: AppNotification[],
  max = RESOURCE_LIMITS.NOTIFICATIONS_IN_MEMORY
): AppNotification[] {
  const batchSize = RESOURCE_LIMITS.NOTIFICATIONS_PUSH_BURST_PER_TICK;
  let inbox = existing;

  for (let offset = 0; offset < incoming.length; offset += batchSize) {
    const batch = incoming.slice(offset, offset + batchSize);
    inbox = mergePushBurst(inbox, batch, max);
  }

  return inbox;
}
