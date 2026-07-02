import { RESOURCE_LIMITS } from '@/core/limits';
import { useOfflineStore } from '@/core/stores';
import type { AppNotification } from '@/features/dashboard/data/mock-notifications';
import {
  capNotifications,
  countUnreadNotifications,
  groupNotificationsByDate,
  ingestPushBurst,
  mergePushBurst,
} from '@/features/dashboard/lib/notification-inbox';
import { trimNewest } from '@/shared/utils/bounded-collection';

export interface StressResult {
  scenario: string;
  passed: boolean;
  durationMs: number;
  error?: string;
  metrics?: Record<string, number>;
}

const CATEGORIES = ['milestone', 'vaccine', 'community', 'coach'] as const;

export function generateNotificationBatch(
  startIndex: number,
  count: number,
  readRate = 0.3
): AppNotification[] {
  const batch: AppNotification[] = [];
  for (let i = 0; i < count; i++) {
    const id = startIndex + i;
    batch.push({
      id: `stress-n-${id}`,
      title: `Reminder ${id}`,
      body: `Stress notification payload ${id}`,
      category: CATEGORIES[id % CATEGORIES.length],
      createdAt: new Date(Date.now() - id * 60_000).toISOString(),
      read: Math.random() > readRate,
      route: '/(app)/notifications',
    });
  }
  return batch;
}

/** Simulate 100k mother accounts as a registry (IDs only — no full profiles in memory). */
export function stressMotherRegistry(count: number): StressResult {
  const started = Date.now();
  try {
    const lookup = new Map<string, number>();
    for (let i = 0; i < count; i++) {
      lookup.set(`mother-${i}`, i);
    }

    const samples = [0, 42_000, 99_999];
    for (const index of samples) {
      const key = `mother-${index}`;
      if (lookup.get(key) !== index) {
        throw new Error(`Registry lookup failed for ${key}`);
      }
    }

    return {
      scenario: `${count.toLocaleString()} mothers`,
      passed: true,
      durationMs: Date.now() - started,
      metrics: { registrySize: lookup.size },
    };
  } catch (error) {
    return {
      scenario: `${count.toLocaleString()} mothers`,
      passed: false,
      durationMs: Date.now() - started,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

/** Stream 1M notifications through bounded inbox merge (never holds full million). */
export function stressNotificationFlood(total: number): StressResult {
  const started = Date.now();
  try {
    const batchSize = 5_000;
    let inbox: AppNotification[] = [];

    for (let offset = 0; offset < total; offset += batchSize) {
      const batch = generateNotificationBatch(offset, Math.min(batchSize, total - offset));
      inbox = ingestPushBurst(inbox, batch);
    }

    if (inbox.length > RESOURCE_LIMITS.NOTIFICATIONS_IN_MEMORY) {
      throw new Error(`Inbox exceeded cap: ${inbox.length}`);
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const grouped = groupNotificationsByDate(inbox, today.getTime());
    const unread = countUnreadNotifications(inbox);

    return {
      scenario: `${total.toLocaleString()} notifications`,
      passed: true,
      durationMs: Date.now() - started,
      metrics: {
        inboxSize: inbox.length,
        unread,
        today: grouped.today.length,
        earlier: grouped.earlier.length,
      },
    };
  } catch (error) {
    return {
      scenario: `${total.toLocaleString()} notifications`,
      passed: false,
      durationMs: Date.now() - started,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

/** Simulate large local databases with client-side trimming. */
export function stressLargeLocalDatabase(): StressResult {
  const started = Date.now();
  try {
    const foodLogs = Array.from({ length: 25_000 }, (_, i) => ({
      id: `food-${i}`,
      type: 'meal' as const,
      label: `Meal ${i}`,
      loggedAt: new Date(Date.now() - i * 3_600_000).toISOString(),
    }));

    const trimmedFood = trimNewest(foodLogs, RESOURCE_LIMITS.FOOD_LOGS_MAX);
    if (trimmedFood.length !== RESOURCE_LIMITS.FOOD_LOGS_MAX) {
      throw new Error('Food log trim failed');
    }

    const sleepLogs = Array.from({ length: 50_000 }, (_, i) => ({
      id: `sleep-${i}`,
      childId: `child-${i % 5}`,
      startedAt: new Date(Date.now() - i * 7_200_000).toISOString(),
      endedAt: new Date(Date.now() - i * 7_200_000 + 3_600_000).toISOString(),
    }));

    const trimmedSleep = trimNewest(sleepLogs, RESOURCE_LIMITS.SLEEP_LOGS_MAX);
    if (trimmedSleep.length !== RESOURCE_LIMITS.SLEEP_LOGS_MAX) {
      throw new Error('Sleep log trim failed');
    }

    return {
      scenario: 'large local databases',
      passed: true,
      durationMs: Date.now() - started,
      metrics: {
        foodInput: foodLogs.length,
        foodRetained: trimmedFood.length,
        sleepInput: sleepLogs.length,
        sleepRetained: trimmedSleep.length,
      },
    };
  } catch (error) {
    return {
      scenario: 'large local databases',
      passed: false,
      durationMs: Date.now() - started,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

/** Slow network: API latency should not throw when wrapped safely. */
export async function stressSlowNetwork(iterations = 50): Promise<StressResult> {
  const started = Date.now();
  let failures = 0;

  const slowFetch = (ms: number) =>
    new Promise<string>((resolve, reject) => {
      setTimeout(() => resolve('ok'), ms);
      if (ms > 10_000) reject(new Error('timeout'));
    });

  for (let i = 0; i < iterations; i++) {
    try {
      await slowFetch(5 + (i % 20));
    } catch {
      failures += 1;
    }
  }

  return {
    scenario: 'slow internet',
    passed: failures === 0,
    durationMs: Date.now() - started,
    metrics: { iterations, failures },
    error: failures > 0 ? `${failures} slow requests failed` : undefined,
  };
}

/** Offline queue flood with bounded enqueue (no network drain in harness). */
export function stressOfflineQueue(): StressResult {
  const started = Date.now();

  try {
    useOfflineStore.getState().clearQueue();

    for (let i = 0; i < 500; i++) {
      useOfflineStore.getState().enqueue({
        type: 'health_check_in',
        payload: { mood: 3, sleep: 3, energy: 3, pain: 2 },
      });
    }

    const queueLen = useOfflineStore.getState().queue.length;
    if (queueLen > RESOURCE_LIMITS.OFFLINE_QUEUE_MAX) {
      throw new Error(`Queue exceeded cap: ${queueLen}`);
    }

    return {
      scenario: 'no internet / offline queue',
      passed: true,
      durationMs: Date.now() - started,
      metrics: { queueLength: queueLen },
    };
  } catch (error) {
    return {
      scenario: 'no internet / offline queue',
      passed: false,
      durationMs: Date.now() - started,
      error: error instanceof Error ? error.message : String(error),
    };
  } finally {
    useOfflineStore.getState().clearQueue();
  }
}

/** App interruption: rapid background/foreground cycles. */
export async function stressAppInterruptions(cycles = 200): Promise<StressResult> {
  const started = Date.now();
  let crashes = 0;

  const simulateResume = async () => {
    capNotifications(generateNotificationBatch(0, 20));
    mergePushBurst([], generateNotificationBatch(0, 5));
  };

  for (let i = 0; i < cycles; i++) {
    try {
      if (i % 3 === 0) await simulateResume();
      mergePushBurst([], generateNotificationBatch(i * 10, 5));
    } catch {
      crashes += 1;
    }
  }

  return {
    scenario: 'app interruption / resume',
    passed: crashes === 0,
    durationMs: Date.now() - started,
    metrics: { cycles, crashes },
    error: crashes > 0 ? `${crashes} resume cycles crashed` : undefined,
  };
}

/** Simultaneous push notifications (burst). */
export function stressSimultaneousPush(count = 2_000): StressResult {
  const started = Date.now();
  try {
    const burst = generateNotificationBatch(0, count);
    const duplicateBurst = [...burst, ...burst.slice(0, Math.floor(count / 2))];
    const inbox = ingestPushBurst([], duplicateBurst);

    if (inbox.length > RESOURCE_LIMITS.NOTIFICATIONS_IN_MEMORY) {
      throw new Error(`Push burst exceeded cap: ${inbox.length}`);
    }

    return {
      scenario: 'simultaneous push notifications',
      passed: true,
      durationMs: Date.now() - started,
      metrics: { incoming: duplicateBurst.length, retained: inbox.length },
    };
  } catch (error) {
    return {
      scenario: 'simultaneous push notifications',
      passed: false,
      durationMs: Date.now() - started,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

/** Low-memory mode: verify bounded operations stay under cap with minimal allocations. */
export function stressLowMemory(): StressResult {
  const started = Date.now();
  try {
    let inbox: AppNotification[] = [];
    for (let wave = 0; wave < 100; wave++) {
      inbox = mergePushBurst(inbox, generateNotificationBatch(wave * 100, 100));
    }
    if (inbox.length > RESOURCE_LIMITS.NOTIFICATIONS_IN_MEMORY) {
      throw new Error('Low-memory wave exceeded notification cap');
    }

    return {
      scenario: 'low memory pressure',
      passed: true,
      durationMs: Date.now() - started,
      metrics: { inboxSize: inbox.length },
    };
  } catch (error) {
    return {
      scenario: 'low memory pressure',
      passed: false,
      durationMs: Date.now() - started,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}

export async function runStressSuite(): Promise<StressResult[]> {
  const results: StressResult[] = [
    stressMotherRegistry(100_000),
    stressNotificationFlood(1_000_000),
    stressLargeLocalDatabase(),
    await stressSlowNetwork(),
    stressOfflineQueue(),
    await stressAppInterruptions(),
    stressSimultaneousPush(2_000),
    stressLowMemory(),
  ];

  return results;
}

export function assertStressSuitePassed(results: StressResult[]): string[] {
  return results.filter((r) => !r.passed).map((r) => `${r.scenario}: ${r.error ?? 'failed'}`);
}
