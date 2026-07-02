jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

import { RESOURCE_LIMITS } from '@/core/limits';
import {
  capNotifications,
  countUnreadNotifications,
  groupNotificationsByDate,
  ingestPushBurst,
  mergePushBurst,
} from '@/features/dashboard/lib/notification-inbox';
import { generateNotificationBatch } from '@/stress/simulator';
import {
  assertStressSuitePassed,
  runStressSuite,
  stressMotherRegistry,
  stressNotificationFlood,
} from '@/stress/simulator';
import { trimNewest } from '@/shared/utils/bounded-collection';

describe('notification inbox bounds', () => {
  it('caps inbox at RESOURCE_LIMITS.NOTIFICATIONS_IN_MEMORY', () => {
    const batch = generateNotificationBatch(0, 2_000);
    const inbox = ingestPushBurst([], batch);
    expect(inbox.length).toBeLessThanOrEqual(RESOURCE_LIMITS.NOTIFICATIONS_IN_MEMORY);
  });

  it('deduplicates simultaneous push payloads', () => {
    const burst = generateNotificationBatch(0, 100);
    const duplicate = [...burst, ...burst];
    const inbox = mergePushBurst([], duplicate);
    expect(inbox.length).toBe(100);
  });

  it('groups notifications in O(n) without throwing', () => {
    const items = capNotifications(generateNotificationBatch(0, 500));
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const grouped = groupNotificationsByDate(items, today.getTime());
    expect(grouped.today.length + grouped.earlier.length).toBe(items.length);
    expect(countUnreadNotifications(items)).toBeGreaterThanOrEqual(0);
  });
});

describe('bounded collections', () => {
  it('trimNewest keeps latest items only', () => {
    const items = Array.from({ length: 10_000 }, (_, i) => i);
    const trimmed = trimNewest(items, 100);
    expect(trimmed).toHaveLength(100);
    expect(trimmed[0]).toBe(0);
    expect(trimmed[99]).toBe(99);
  });
});

describe('stress suite', () => {
  it('100,000 mother registry', () => {
    const result = stressMotherRegistry(100_000);
    expect(result.passed).toBe(true);
  });

  it('1,000,000 notification flood (streamed)', () => {
    const result = stressNotificationFlood(1_000_000);
    expect(result.passed).toBe(true);
    expect(result.metrics?.inboxSize).toBeLessThanOrEqual(RESOURCE_LIMITS.NOTIFICATIONS_IN_MEMORY);
  }, 60_000);

  it('full stress suite passes with no crashes', async () => {
    const results = await runStressSuite();
    const failures = assertStressSuitePassed(results);
    expect(failures).toEqual([]);
    expect(results.every((r) => r.passed)).toBe(true);
  }, 90_000);
});
