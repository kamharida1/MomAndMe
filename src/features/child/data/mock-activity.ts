import { useAppStore } from '@/core/stores';
import { generateActivityFeed } from '@/mock-data/generators/platform';
import { findMockChildProfile } from '@/mock-data/personas';

export type ActivityType = 'feed' | 'sleep' | 'diaper' | 'health';

export interface ActivityItem {
  id: string;
  type: ActivityType;
  title: string;
  subtitle: string;
  emoji: string;
  occurredAt: string;
}

const hour = 60 * 60 * 1000;

export function getMockActivityForChild(childName: string, childId?: string): ActivityItem[] {
  const storeChild = useAppStore
    .getState()
    .children.find((c) => c.id === childId || c.name === childName);
  const profile = findMockChildProfile(
    childId ?? storeChild?.id ?? `local-${childName}`,
    storeChild?.birth_date ?? new Date().toISOString().slice(0, 10),
    childName
  );
  return generateActivityFeed(profile);
}

export function formatActivityTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const diffHours = Math.floor(diffMs / hour);
  if (diffHours < 1) return 'Just now';
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  return `${diffDays}d ago`;
}
