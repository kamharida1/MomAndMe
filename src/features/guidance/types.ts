export type GuidanceAudience = 'mother' | 'child';

export type MotherGuidanceCategory =
  | 'health_tip'
  | 'exercise'
  | 'nutrition'
  | 'mental_health';

export type ChildGuidanceCategory =
  | 'development'
  | 'bonding'
  | 'educational'
  | 'health_reminder';

export interface DailyGuidanceItem {
  id: string;
  plan_id: string;
  audience: GuidanceAudience;
  mother_category: MotherGuidanceCategory | null;
  child_category: ChildGuidanceCategory | null;
  catalog_id: string | null;
  title: string;
  body: string;
  action_url: string | null;
  sort_order: number;
  is_completed: boolean;
  completed_at: string | null;
}

export interface DailyGuidancePlan {
  id: string;
  user_id: string;
  child_id: string | null;
  guidance_date: string;
  generated_by: 'rules' | 'ai' | 'hybrid';
  context_snapshot: Record<string, unknown>;
  notification_scheduled_at: string | null;
}

export const MOTHER_CATEGORY_LABELS: Record<MotherGuidanceCategory, string> = {
  health_tip: 'Health tip',
  exercise: 'Exercise',
  nutrition: 'Nutrition',
  mental_health: 'Mental health',
};

export const CHILD_CATEGORY_LABELS: Record<ChildGuidanceCategory, string> = {
  development: 'Development',
  bonding: 'Bonding',
  educational: 'Educational',
  health_reminder: 'Health reminder',
};

export const MOTHER_CATEGORY_EMOJI: Record<MotherGuidanceCategory, string> = {
  health_tip: '💚',
  exercise: '🏃‍♀️',
  nutrition: '🥗',
  mental_health: '🧘',
};

export const CHILD_CATEGORY_EMOJI: Record<ChildGuidanceCategory, string> = {
  development: '🌱',
  bonding: '💛',
  educational: '📚',
  health_reminder: '🩺',
};
