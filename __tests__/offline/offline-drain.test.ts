import { drainOfflineQueue } from '@/core/offline/offline-sync';
import { useAuthStore, useOfflineStore } from '@/core/stores';

jest.mock('@/core/hooks/useNetworkStatus', () => ({
  getIsOnline: jest.fn(async () => true),
}));

jest.mock('@/features/health/api/health-api', () => ({
  healthApi: {
    syncTodayCheckIn: jest.fn(async () => undefined),
  },
}));

jest.mock('@/features/onboarding/api/preferences-api', () => ({
  preferencesApi: {
    saveGoals: jest.fn(async () => undefined),
  },
}));

describe('offline queue drain', () => {
  beforeEach(() => {
    useOfflineStore.setState({ queue: [], lastSyncAt: null });
    useAuthStore.getState().reset();
  });

  it('drains health check-in items when online', async () => {
    const { healthApi } = require('@/features/health/api/health-api');
    useOfflineStore.getState().enqueue({
      type: 'health_check_in',
      payload: { mood: 4, sleep: 3, energy: 3, pain: 1 },
    });

    const result = await drainOfflineQueue();

    expect(result.processed).toBe(1);
    expect(result.failed).toBe(0);
    expect(healthApi.syncTodayCheckIn).toHaveBeenCalledTimes(1);
    expect(useOfflineStore.getState().queue).toHaveLength(0);
  });

  it('drops unknown queue item types without retrying forever', async () => {
    useOfflineStore.getState().enqueue({
      type: 'unknown_type',
      payload: {},
    });

    const result = await drainOfflineQueue();

    expect(result.failed).toBe(0);
    expect(useOfflineStore.getState().queue).toHaveLength(0);
  });

  it('skips drain when offline', async () => {
    const { getIsOnline } = require('@/core/hooks/useNetworkStatus');
    getIsOnline.mockResolvedValueOnce(false);

    useOfflineStore.getState().enqueue({
      type: 'health_check_in',
      payload: { mood: 4, sleep: 3, energy: 3, pain: 1 },
    });

    const result = await drainOfflineQueue();
    expect(result.processed).toBe(0);
    expect(useOfflineStore.getState().queue).toHaveLength(1);
  });

  it('drains onboarding preferences when authenticated', async () => {
    const { preferencesApi } = require('@/features/onboarding/api/preferences-api');
    useAuthStore.getState().setSession({ user: { id: 'user-1' } } as never);

    useOfflineStore.getState().enqueue({
      type: 'onboarding_preferences',
      payload: { goals: ['feeding'], notificationsOptIn: true },
    });

    const result = await drainOfflineQueue();

    expect(result.processed).toBe(1);
    expect(preferencesApi.saveGoals).toHaveBeenCalledWith('user-1', ['feeding'], true);
    expect(useOfflineStore.getState().queue).toHaveLength(0);
  });

  it('increments retries when sync fails', async () => {
    const { healthApi } = require('@/features/health/api/health-api');
    healthApi.syncTodayCheckIn.mockRejectedValueOnce(new Error('network'));

    useOfflineStore.getState().enqueue({
      type: 'health_check_in',
      payload: { mood: 4, sleep: 3, energy: 3, pain: 1 },
    });

    const result = await drainOfflineQueue();

    expect(result.processed).toBe(0);
    expect(result.failed).toBe(1);
    expect(useOfflineStore.getState().queue[0]?.retries).toBe(1);
  });

  it('drops items that exceed max retries', async () => {
    useOfflineStore.setState({
      queue: [
        {
          id: 'stale-1',
          type: 'health_check_in',
          payload: { mood: 1, sleep: 1, energy: 1, pain: 1 },
          createdAt: new Date().toISOString(),
          retries: 5,
        },
      ],
      lastSyncAt: null,
    });

    const result = await drainOfflineQueue();

    expect(result.processed).toBe(0);
    expect(result.failed).toBe(1);
    expect(useOfflineStore.getState().queue).toHaveLength(0);
  });
});
