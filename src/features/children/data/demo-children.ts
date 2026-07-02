import { format, subMonths } from 'date-fns';
import type { Child } from '@/core/types/database';

export const DEMO_SIBLING_ID = 'demo-child-leo';

export function buildDemoSibling(primary: Child): Child {
  const now = new Date().toISOString();
  return {
    id: DEMO_SIBLING_ID,
    user_id: primary.user_id,
    name: 'Leo',
    birth_date: format(subMonths(new Date(), 18), 'yyyy-MM-dd'),
    gender: 'male',
    avatar_url: null,
    birth_weight_kg: 3.4,
    birth_height_cm: 50,
    notes: 'Demo sibling profile for multi-child preview',
    created_at: now,
    updated_at: now,
  };
}

export function isDemoChild(childId: string): boolean {
  return childId === DEMO_SIBLING_ID;
}
