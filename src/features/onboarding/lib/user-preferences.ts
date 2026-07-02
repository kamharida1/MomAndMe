import type { User } from '@supabase/supabase-js';
import { useAppStore } from '@/core/stores';

const GOAL_ID_RE = /^[a-z0-9_-]+$/i;

function normalizeGoals(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === 'string' && GOAL_ID_RE.test(item));
}

export function hydrateUserPreferences(user: User | null | undefined) {
  if (!user) return;

  const meta = user.user_metadata ?? {};
  const goals = normalizeGoals(meta.onboarding_goals);
  const optIn = meta.notifications_opt_in !== false;

  const { setOnboardingGoals, setNotificationsOptIn } = useAppStore.getState();
  if (goals.length > 0) setOnboardingGoals(goals);
  setNotificationsOptIn(optIn);
}

export function buildUserPreferencesMetadata(goals: string[], notificationsOptIn: boolean) {
  return {
    onboarding_goals: normalizeGoals(goals),
    notifications_opt_in: notificationsOptIn,
  };
}
