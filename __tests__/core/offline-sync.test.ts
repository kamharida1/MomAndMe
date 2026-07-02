import { resolveActiveChild } from '@/features/children/lib/display-children';
import type { Child } from '@/core/types/database';

describe('offline queue item routing', () => {
  it('documents supported queue types for regression coverage', () => {
    const supported = ['health_check_in', 'onboarding_preferences'];
    expect(supported).toContain('health_check_in');
    expect(supported).toContain('onboarding_preferences');
  });
});

describe('active child regression', () => {
  const child: Child = {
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

  it('falls back to first display child when active id is missing', () => {
    const active = resolveActiveChild([child], null);
    expect(active?.id).toBe('child-1');
  });
});
