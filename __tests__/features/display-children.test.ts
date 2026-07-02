jest.mock('@/core/config/mock-data', () => ({
  shouldUseMockData: () => true,
  allowDemoSibling: () => true,
  runMockSeed: (fn: () => void) => fn(),
}));

import { resolveActiveChild, resolveDisplayChildren } from '@/features/children/lib/display-children';
import { DEMO_SIBLING_ID } from '@/features/children/data/demo-children';
import type { Child } from '@/core/types/database';

const baseChild: Child = {
  id: 'child-1',
  user_id: 'user-1',
  name: 'Aria',
  birth_date: '2025-01-01',
  gender: 'female',
  avatar_url: null,
  birth_weight_kg: 3.2,
  birth_height_cm: 49,
  notes: null,
  created_at: '2025-01-01T00:00:00.000Z',
  updated_at: '2025-01-01T00:00:00.000Z',
};

describe('display children resolver', () => {
  it('injects demo sibling when only one real child exists in demo mode', () => {
    const display = resolveDisplayChildren([baseChild]);
    expect(display).toHaveLength(2);
    expect(display[1]?.id).toBe(DEMO_SIBLING_ID);
  });

  it('resolves demo sibling as active child when selected', () => {
    const display = resolveDisplayChildren([baseChild]);
    const active = resolveActiveChild([baseChild], DEMO_SIBLING_ID);
    expect(active?.id).toBe(DEMO_SIBLING_ID);
    expect(active?.name).toBe('Leo');
    expect(display.some((child) => child.id === DEMO_SIBLING_ID)).toBe(true);
  });

  it('does not inject demo sibling when multiple real children exist', () => {
    const second: Child = { ...baseChild, id: 'child-2', name: 'Mia' };
    const display = resolveDisplayChildren([baseChild, second]);
    expect(display).toHaveLength(2);
    expect(display.some((child) => child.id === DEMO_SIBLING_ID)).toBe(false);
  });
});
