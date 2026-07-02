jest.mock('@react-native-async-storage/async-storage', () =>
  require('@react-native-async-storage/async-storage/jest/async-storage-mock')
);

import { useFeedingStore } from '@/features/feeding/stores/feeding-store';
import { useSleepStore } from '@/features/sleep/stores/sleep-store';

describe('per-child sleep timer', () => {
  beforeEach(() => {
    useSleepStore.setState({
      logs: [],
      activeSleepChildId: null,
      activeSleepStartedAt: null,
    });
  });

  it('scopes active sleep to the child who started it', () => {
    useSleepStore.getState().startSleep('child-a');
    expect(useSleepStore.getState().activeSleepChildId).toBe('child-a');
    expect(useSleepStore.getState().activeSleepStartedAt).toBeTruthy();

    const error = useSleepStore.getState().endSleep('child-b', 'good');
    expect(error).toMatch(/this child/i);
    expect(useSleepStore.getState().activeSleepStartedAt).toBeTruthy();

    const saved = useSleepStore.getState().endSleep('child-a', 'good');
    expect(saved).toBeNull();
    expect(useSleepStore.getState().activeSleepStartedAt).toBeNull();
    expect(useSleepStore.getState().logs).toHaveLength(1);
    expect(useSleepStore.getState().logs[0]?.childId).toBe('child-a');
  });
});

describe('per-child feeding timer', () => {
  beforeEach(() => {
    useFeedingStore.setState({
      logs: [],
      activeTimerChildId: null,
      activeTimerStartedAt: null,
      activeTimerType: null,
    });
  });

  it('scopes breast timer to the child who started it', () => {
    useFeedingStore.getState().startTimer('child-a', 'breast');
    expect(useFeedingStore.getState().activeTimerChildId).toBe('child-a');

    useFeedingStore.getState().stopTimer('child-b');
    expect(useFeedingStore.getState().activeTimerStartedAt).toBeTruthy();

    useFeedingStore.getState().stopTimer('child-a');
    expect(useFeedingStore.getState().activeTimerStartedAt).toBeNull();
    expect(useFeedingStore.getState().logs).toHaveLength(1);
    expect(useFeedingStore.getState().logs[0]?.childId).toBe('child-a');
  });
});
