/** Keep the newest `max` items (assumes items are ordered newest-first). */
export function trimNewest<T>(items: T[], max: number): T[] {
  if (items.length <= max) return items;
  return items.slice(0, max);
}

/** Keep the newest `max` items when appended chronologically (oldest-first lists). */
export function trimOldest<T>(items: T[], max: number): T[] {
  if (items.length <= max) return items;
  return items.slice(items.length - max);
}
