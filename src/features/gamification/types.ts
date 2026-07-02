export type GamificationEventType =
  | 'daily_check_in'
  | 'metric_log'
  | 'challenge_complete'
  | 'program_day_complete'
  | 'guidance_complete'
  | 'manual';

export type GamificationMetric =
  | 'weight_loss'
  | 'water_intake'
  | 'walking'
  | 'reading'
  | 'family_bonding'
  | 'custom';

export interface GamificationProfile {
  total_xp: number;
  spendable_points: number;
  level: number;
  level_title: string;
  level_icon: string;
  xp_for_next: number;
  global_streak: number;
  global_best_streak: number;
}

export interface PeriodChallenge {
  id: string;
  slug: string;
  title: string;
  description: string | null;
  category: string;
  metric: GamificationMetric | null;
  target_value: number;
  target_unit: string | null;
  xp_reward: number;
  points_reward: number;
  current_value: number;
  is_completed: boolean;
}

export interface GamificationBadge {
  slug: string;
  title: string;
  description: string;
  icon_emoji: string;
  tier: string;
  earned: boolean;
  earned_at?: string | null;
  is_secret: boolean;
}

export interface GamificationReward {
  slug: string;
  title: string;
  description: string;
  icon_emoji: string;
  cost_points: number;
  reward_type: string;
  can_afford: boolean;
}

export interface GamificationStreak {
  key: string;
  current: number;
  best: number;
  last_activity_date: string | null;
}

export interface GamificationDashboard {
  profile: GamificationProfile;
  daily_challenges: PeriodChallenge[];
  weekly_challenges: PeriodChallenge[];
  badges: GamificationBadge[];
  rewards: GamificationReward[];
  streaks: GamificationStreak[];
}

export interface ActivityResult {
  xp_earned: number;
  points_earned: number;
  total_xp: number;
  spendable_points: number;
  level: number;
  level_title: string;
  level_icon: string;
  xp_for_next: number;
  global_streak: number;
  badges_unlocked: { slug: string; title: string; icon_emoji: string }[];
  challenge_progress: {
    challenge_slug?: string;
    cadence?: string;
    current_value?: number;
    target_value?: number;
    is_completed?: boolean;
    metric_streak?: number;
  } | null;
}

export interface RecordActivityInput {
  eventType: GamificationEventType;
  challengeSlug?: string;
  value?: number;
  metadata?: Record<string, unknown>;
  idempotencyKey?: string;
}
