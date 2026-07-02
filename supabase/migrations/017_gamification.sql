-- Mama & Me — Gamification system
-- Streaks, daily/weekly challenges, badges, levels, rewards

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------

DO $enum$ BEGIN
  CREATE TYPE public.challenge_cadence AS ENUM ('program', 'daily', 'weekly');
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.gamification_metric AS ENUM (
    'weight_loss', 'water_intake', 'walking', 'reading', 'family_bonding', 'custom'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.badge_tier AS ENUM ('bronze', 'silver', 'gold', 'platinum');
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.reward_type AS ENUM (
    'coach_session', 'premium_trial', 'badge_frame', 'theme_unlock', 'feature_unlock'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.gamification_event_type AS ENUM (
    'daily_check_in',
    'metric_log',
    'challenge_complete',
    'program_day_complete',
    'guidance_complete',
    'manual'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

-- Prerequisite enums from 001 (remote DBs may not have applied early migrations)
DO $enum$ BEGIN
  CREATE TYPE public.challenge_category AS ENUM (
    'postpartum', 'core', 'cardio', 'flexibility', 'pelvic_floor', 'nutrition', 'mindfulness',
    'hydration', 'walking', 'reading', 'family_bonding', 'weight_management'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.challenge_difficulty AS ENUM ('beginner', 'intermediate', 'advanced');
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.challenge_progress_status AS ENUM ('active', 'completed', 'abandoned', 'paused');
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

ALTER TYPE public.challenge_category ADD VALUE IF NOT EXISTS 'hydration';
ALTER TYPE public.challenge_category ADD VALUE IF NOT EXISTS 'walking';
ALTER TYPE public.challenge_category ADD VALUE IF NOT EXISTS 'reading';
ALTER TYPE public.challenge_category ADD VALUE IF NOT EXISTS 'family_bonding';
ALTER TYPE public.challenge_category ADD VALUE IF NOT EXISTS 'weight_management';

DO $enum$ BEGIN
  CREATE TYPE public.notification_type AS ENUM (
    'system', 'reminder', 'milestone', 'vaccination', 'community',
    'subscription', 'coach', 'challenge'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

ALTER TYPE public.notification_type ADD VALUE IF NOT EXISTS 'gamification';

-- Prerequisite table from 008 (remote DBs may not have challenges catalog yet)
CREATE TABLE IF NOT EXISTS public.challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  category public.challenge_category NOT NULL,
  difficulty public.challenge_difficulty NOT NULL DEFAULT 'beginner',
  duration_days INT NOT NULL,
  is_premium BOOLEAN NOT NULL DEFAULT FALSE,
  image_url TEXT,
  daily_tasks JSONB NOT NULL DEFAULT '[]'::JSONB,
  sort_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  deleted_at TIMESTAMPTZ,
  deleted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  CONSTRAINT challenges_slug_not_blank CHECK (btrim(slug) <> ''),
  CONSTRAINT challenges_title_not_blank CHECK (btrim(title) <> ''),
  CONSTRAINT challenges_duration_positive CHECK (duration_days > 0)
);

CREATE UNIQUE INDEX IF NOT EXISTS challenges_slug_active_uidx
  ON public.challenges (slug)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS challenges_category_active_idx
  ON public.challenges (category, is_active)
  WHERE deleted_at IS NULL;

-- ---------------------------------------------------------------------------
-- Extend challenges catalog for daily / weekly rotators
-- ---------------------------------------------------------------------------

ALTER TABLE public.challenges
  ADD COLUMN IF NOT EXISTS cadence public.challenge_cadence NOT NULL DEFAULT 'program',
  ADD COLUMN IF NOT EXISTS metric public.gamification_metric,
  ADD COLUMN IF NOT EXISTS target_value NUMERIC,
  ADD COLUMN IF NOT EXISTS target_unit TEXT,
  ADD COLUMN IF NOT EXISTS xp_reward INT NOT NULL DEFAULT 25,
  ADD COLUMN IF NOT EXISTS points_reward INT NOT NULL DEFAULT 10;

ALTER TABLE public.challenges
  DROP CONSTRAINT IF EXISTS challenges_gamification_target_check;

ALTER TABLE public.challenges
  ADD CONSTRAINT challenges_gamification_target_check CHECK (
    cadence = 'program'
    OR (metric IS NOT NULL AND target_value IS NOT NULL AND target_value > 0)
  );

CREATE INDEX IF NOT EXISTS challenges_cadence_active_idx
  ON public.challenges (cadence, is_active)
  WHERE deleted_at IS NULL;

-- ---------------------------------------------------------------------------
-- Level definitions
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.gamification_level_definitions (
  level INT PRIMARY KEY,
  xp_required INT NOT NULL,
  title TEXT NOT NULL,
  icon_emoji TEXT NOT NULL DEFAULT '⭐',
  CONSTRAINT gamification_level_xp_non_negative CHECK (xp_required >= 0),
  CONSTRAINT gamification_level_positive CHECK (level > 0)
);

-- ---------------------------------------------------------------------------
-- User gamification profile
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.user_gamification_profiles (
  user_id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  total_xp INT NOT NULL DEFAULT 0,
  spendable_points INT NOT NULL DEFAULT 0,
  level INT NOT NULL DEFAULT 1,
  global_streak_days INT NOT NULL DEFAULT 0,
  global_best_streak INT NOT NULL DEFAULT 0,
  last_activity_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT user_gamification_xp_non_negative CHECK (total_xp >= 0),
  CONSTRAINT user_gamification_points_non_negative CHECK (spendable_points >= 0),
  CONSTRAINT user_gamification_streak_non_negative CHECK (global_streak_days >= 0),
  CONSTRAINT user_gamification_level_positive CHECK (level > 0)
);

-- ---------------------------------------------------------------------------
-- Streaks (global + per-challenge / per-metric)
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.user_streaks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  streak_key TEXT NOT NULL,
  current_count INT NOT NULL DEFAULT 0,
  best_count INT NOT NULL DEFAULT 0,
  last_activity_date DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT user_streaks_key_not_blank CHECK (btrim(streak_key) <> ''),
  CONSTRAINT user_streaks_count_non_negative CHECK (current_count >= 0 AND best_count >= 0)
);

CREATE UNIQUE INDEX IF NOT EXISTS user_streaks_user_key_uidx
  ON public.user_streaks (user_id, streak_key);

-- ---------------------------------------------------------------------------
-- Period-based challenge progress (daily / weekly)
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.challenge_period_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  challenge_id UUID NOT NULL REFERENCES public.challenges(id) ON DELETE CASCADE,
  period_key TEXT NOT NULL,
  current_value NUMERIC NOT NULL DEFAULT 0,
  target_value NUMERIC NOT NULL,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  xp_awarded INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT challenge_period_value_non_negative CHECK (current_value >= 0),
  CONSTRAINT challenge_period_target_positive CHECK (target_value > 0),
  CONSTRAINT challenge_period_completed_timestamp CHECK (
    is_completed = FALSE OR completed_at IS NOT NULL
  )
);

CREATE UNIQUE INDEX IF NOT EXISTS challenge_period_progress_user_challenge_period_uidx
  ON public.challenge_period_progress (user_id, challenge_id, period_key);

-- ---------------------------------------------------------------------------
-- Achievement badges
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.achievement_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon_emoji TEXT NOT NULL DEFAULT '🏅',
  tier public.badge_tier NOT NULL DEFAULT 'bronze',
  criteria JSONB NOT NULL DEFAULT '{}'::JSONB,
  xp_reward INT NOT NULL DEFAULT 0,
  points_reward INT NOT NULL DEFAULT 0,
  is_secret BOOLEAN NOT NULL DEFAULT FALSE,
  sort_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT achievement_badges_slug_not_blank CHECK (btrim(slug) <> ''),
  CONSTRAINT achievement_badges_title_not_blank CHECK (btrim(title) <> '')
);

CREATE UNIQUE INDEX IF NOT EXISTS achievement_badges_slug_uidx
  ON public.achievement_badges (slug);

-- ---------------------------------------------------------------------------
-- User earned badges
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.user_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  badge_id UUID NOT NULL REFERENCES public.achievement_badges(id) ON DELETE CASCADE,
  earned_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB
);

CREATE UNIQUE INDEX IF NOT EXISTS user_badges_user_badge_uidx
  ON public.user_badges (user_id, badge_id);

-- ---------------------------------------------------------------------------
-- Rewards catalog + redemptions
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.rewards_catalog (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  icon_emoji TEXT NOT NULL DEFAULT '🎁',
  cost_points INT NOT NULL,
  reward_type public.reward_type NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT rewards_catalog_slug_not_blank CHECK (btrim(slug) <> ''),
  CONSTRAINT rewards_catalog_cost_positive CHECK (cost_points > 0)
);

CREATE UNIQUE INDEX IF NOT EXISTS rewards_catalog_slug_uidx
  ON public.rewards_catalog (slug);

CREATE TABLE IF NOT EXISTS public.user_reward_redemptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  reward_id UUID NOT NULL REFERENCES public.rewards_catalog(id) ON DELETE RESTRICT,
  points_spent INT NOT NULL,
  status TEXT NOT NULL DEFAULT 'fulfilled',
  redeemed_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  CONSTRAINT user_reward_redemptions_points_positive CHECK (points_spent > 0)
);

CREATE INDEX IF NOT EXISTS user_reward_redemptions_user_idx
  ON public.user_reward_redemptions (user_id, redeemed_at DESC);

-- ---------------------------------------------------------------------------
-- Point / XP ledger (idempotent awards)
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.gamification_point_ledger (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  amount INT NOT NULL,
  balance_after INT NOT NULL,
  reason TEXT NOT NULL,
  source_type TEXT NOT NULL,
  source_id TEXT,
  idempotency_key TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT gamification_ledger_reason_not_blank CHECK (btrim(reason) <> '')
);

CREATE UNIQUE INDEX IF NOT EXISTS gamification_ledger_idempotency_uidx
  ON public.gamification_point_ledger (user_id, idempotency_key)
  WHERE idempotency_key IS NOT NULL;

CREATE INDEX IF NOT EXISTS gamification_ledger_user_created_idx
  ON public.gamification_point_ledger (user_id, created_at DESC);

-- ---------------------------------------------------------------------------
-- Triggers
-- ---------------------------------------------------------------------------

DROP TRIGGER IF EXISTS user_gamification_profiles_set_updated_at ON public.user_gamification_profiles;
CREATE TRIGGER user_gamification_profiles_set_updated_at
  BEFORE UPDATE ON public.user_gamification_profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS user_streaks_set_updated_at ON public.user_streaks;
CREATE TRIGGER user_streaks_set_updated_at
  BEFORE UPDATE ON public.user_streaks
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS challenge_period_progress_set_updated_at ON public.challenge_period_progress;
CREATE TRIGGER challenge_period_progress_set_updated_at
  BEFORE UPDATE ON public.challenge_period_progress
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- Helper: user local date / week key
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.user_local_date(p_user_id UUID)
RETURNS DATE
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT (NOW() AT TIME ZONE COALESCE(
    (SELECT timezone FROM public.profiles WHERE id = p_user_id),
    'UTC'
  ))::DATE;
$$;

CREATE OR REPLACE FUNCTION public.user_week_period_key(p_user_id UUID)
RETURNS TEXT
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT TO_CHAR(
    (NOW() AT TIME ZONE COALESCE(
      (SELECT timezone FROM public.profiles WHERE id = p_user_id),
      'UTC'
    ))::DATE,
    'IYYY-"W"IW'
  );
$$;

-- ---------------------------------------------------------------------------
-- Helper: XP → level
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.xp_to_level(p_xp INT)
RETURNS TABLE(level INT, title TEXT, icon_emoji TEXT, xp_for_next INT)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    d.level,
    d.title,
    d.icon_emoji,
    COALESCE(n.xp_required, d.xp_required + 100)::INT
  FROM public.gamification_level_definitions d
  LEFT JOIN public.gamification_level_definitions n ON n.level = d.level + 1
  WHERE d.xp_required <= GREATEST(p_xp, 0)
  ORDER BY d.level DESC
  LIMIT 1;

  IF NOT FOUND THEN
    RETURN QUERY SELECT 1, 'New Beginning'::TEXT, '🌱'::TEXT, 100;
  END IF;
END;
$$;

-- ---------------------------------------------------------------------------
-- Helper: update streak row
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.bump_user_streak(
  p_user_id UUID,
  p_streak_key TEXT,
  p_activity_date DATE
)
RETURNS INT
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.user_streaks%ROWTYPE;
  v_new_count INT;
BEGIN
  SELECT * INTO v_row
  FROM public.user_streaks
  WHERE user_id = p_user_id AND streak_key = p_streak_key
  FOR UPDATE;

  IF NOT FOUND THEN
    INSERT INTO public.user_streaks (user_id, streak_key, current_count, best_count, last_activity_date)
    VALUES (p_user_id, p_streak_key, 1, 1, p_activity_date)
    RETURNING current_count INTO v_new_count;
    RETURN v_new_count;
  END IF;

  IF v_row.last_activity_date = p_activity_date THEN
    RETURN v_row.current_count;
  ELSIF v_row.last_activity_date = p_activity_date - 1 THEN
    v_new_count := v_row.current_count + 1;
  ELSE
    v_new_count := 1;
  END IF;

  UPDATE public.user_streaks
  SET current_count = v_new_count,
      best_count = GREATEST(best_count, v_new_count),
      last_activity_date = p_activity_date,
      updated_at = NOW()
  WHERE id = v_row.id;

  RETURN v_new_count;
END;
$$;

-- ---------------------------------------------------------------------------
-- Core: record gamification activity
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.record_gamification_activity(
  p_event_type public.gamification_event_type,
  p_challenge_slug TEXT DEFAULT NULL,
  p_value NUMERIC DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}'::JSONB,
  p_idempotency_key TEXT DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_today DATE;
  v_profile public.user_gamification_profiles%ROWTYPE;
  v_challenge public.challenges%ROWTYPE;
  v_period_key TEXT;
  v_period public.challenge_period_progress%ROWTYPE;
  v_xp INT := 0;
  v_points INT := 0;
  v_global_streak INT;
  v_level_info RECORD;
  v_badges JSONB := '[]'::JSONB;
  v_challenge_result JSONB := NULL;
  v_existing JSONB;
  v_completed_now BOOLEAN := FALSE;
  v_metric_streak INT;
  v_result JSONB;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  IF p_idempotency_key IS NOT NULL THEN
    SELECT l.metadata INTO v_existing
    FROM public.gamification_point_ledger l
    WHERE l.user_id = v_user_id
      AND l.idempotency_key = p_idempotency_key
      AND l.metadata ? 'response'
    LIMIT 1;

    IF v_existing IS NOT NULL THEN
      RETURN v_existing->'response';
    END IF;
  END IF;

  v_today := public.user_local_date(v_user_id);

  INSERT INTO public.user_gamification_profiles (user_id)
  VALUES (v_user_id)
  ON CONFLICT (user_id) DO NOTHING;

  SELECT * INTO v_profile
  FROM public.user_gamification_profiles
  WHERE user_id = v_user_id
  FOR UPDATE;

  -- Global engagement streak
  IF v_profile.last_activity_date IS NULL THEN
    v_global_streak := 1;
  ELSIF v_profile.last_activity_date = v_today THEN
    v_global_streak := v_profile.global_streak_days;
  ELSIF v_profile.last_activity_date = v_today - 1 THEN
    v_global_streak := v_profile.global_streak_days + 1;
  ELSE
    v_global_streak := 1;
  END IF;

  IF v_profile.last_activity_date IS DISTINCT FROM v_today THEN
    UPDATE public.user_gamification_profiles
    SET global_streak_days = v_global_streak,
        global_best_streak = GREATEST(global_best_streak, v_global_streak),
        last_activity_date = v_today,
        updated_at = NOW()
    WHERE user_id = v_user_id;
  END IF;

  PERFORM public.bump_user_streak(v_user_id, 'global', v_today);

  -- Base XP for check-in events
  IF p_event_type = 'daily_check_in' THEN
    v_xp := v_xp + 10;
    v_points := v_points + 5;
  END IF;

  -- Challenge-specific progress
  IF p_challenge_slug IS NOT NULL THEN
    SELECT * INTO v_challenge
    FROM public.challenges
    WHERE slug = p_challenge_slug AND is_active = TRUE AND deleted_at IS NULL;

    IF FOUND THEN
      IF v_challenge.cadence = 'daily' THEN
        v_period_key := v_today::TEXT;
      ELSIF v_challenge.cadence = 'weekly' THEN
        v_period_key := public.user_week_period_key(v_user_id);
      END IF;

      IF v_challenge.cadence IN ('daily', 'weekly') THEN
        INSERT INTO public.challenge_period_progress (
          user_id, challenge_id, period_key, current_value, target_value
        )
        VALUES (
          v_user_id, v_challenge.id, v_period_key,
          COALESCE(p_value, 0), v_challenge.target_value
        )
        ON CONFLICT (user_id, challenge_id, period_key)
        DO UPDATE SET
          current_value = CASE
            WHEN challenge_period_progress.is_completed THEN challenge_period_progress.current_value
            ELSE GREATEST(challenge_period_progress.current_value, COALESCE(p_value, challenge_period_progress.current_value))
          END,
          updated_at = NOW()
        RETURNING * INTO v_period;

        IF NOT v_period.is_completed
           AND v_period.current_value >= v_period.target_value THEN
          v_completed_now := TRUE;
          v_xp := v_xp + v_challenge.xp_reward;
          v_points := v_points + v_challenge.points_reward;

          UPDATE public.challenge_period_progress
          SET is_completed = TRUE,
              completed_at = NOW(),
              xp_awarded = v_challenge.xp_reward,
              updated_at = NOW()
          WHERE id = v_period.id;

          IF v_challenge.metric IS NOT NULL THEN
            v_metric_streak := public.bump_user_streak(
              v_user_id,
              'metric:' || v_challenge.metric::TEXT,
              v_today
            );
          END IF;
        END IF;

        v_challenge_result := jsonb_build_object(
          'challenge_slug', v_challenge.slug,
          'cadence', v_challenge.cadence,
          'period_key', v_period_key,
          'current_value', COALESCE(v_period.current_value, p_value, 0),
          'target_value', v_challenge.target_value,
          'is_completed', COALESCE(v_period.is_completed, FALSE) OR v_completed_now,
          'metric_streak', v_metric_streak
        );
      ELSIF p_event_type = 'program_day_complete' THEN
        v_xp := v_xp + v_challenge.xp_reward;
        v_points := v_points + v_challenge.points_reward;
        v_challenge_result := jsonb_build_object(
          'challenge_slug', v_challenge.slug,
          'cadence', 'program',
          'program_day_awarded', TRUE
        );
      END IF;
    END IF;
  ELSIF p_event_type = 'metric_log' AND p_metadata ? 'metric' THEN
    v_metric_streak := public.bump_user_streak(
      v_user_id,
      'metric:' || (p_metadata->>'metric'),
      v_today
    );
    v_xp := v_xp + 5;
    v_points := v_points + 2;
  END IF;

  IF p_event_type = 'guidance_complete' THEN
    v_xp := v_xp + 8;
    v_points := v_points + 4;
  END IF;

  IF p_event_type = 'challenge_complete' AND v_xp = 0 AND p_challenge_slug IS NULL THEN
    v_xp := 20;
    v_points := 10;
  END IF;

  -- Apply XP / points
  IF v_xp > 0 OR v_points > 0 THEN
    UPDATE public.user_gamification_profiles
    SET total_xp = total_xp + v_xp,
        spendable_points = spendable_points + v_points,
        updated_at = NOW()
    WHERE user_id = v_user_id
    RETURNING * INTO v_profile;

    SELECT * INTO v_level_info FROM public.xp_to_level(v_profile.total_xp);

    UPDATE public.user_gamification_profiles
    SET level = v_level_info.level,
        updated_at = NOW()
    WHERE user_id = v_user_id;

    INSERT INTO public.gamification_point_ledger (
      user_id, amount, balance_after, reason, source_type, source_id, idempotency_key, metadata
    )
    VALUES (
      v_user_id,
      v_points,
      v_profile.spendable_points,
      p_event_type::TEXT,
      COALESCE(p_challenge_slug, p_event_type::TEXT),
      p_idempotency_key,
      p_idempotency_key,
      jsonb_build_object('xp', v_xp, 'event', p_event_type)
    );
  ELSE
    SELECT * INTO v_level_info FROM public.xp_to_level(v_profile.total_xp);
  END IF;

  -- Badge evaluation
  v_badges := public.evaluate_user_badges(v_user_id);

  v_result := jsonb_build_object(
    'xp_earned', v_xp,
    'points_earned', v_points,
    'total_xp', v_profile.total_xp,
    'spendable_points', v_profile.spendable_points,
    'level', v_level_info.level,
    'level_title', v_level_info.title,
    'level_icon', v_level_info.icon_emoji,
    'xp_for_next', v_level_info.xp_for_next,
    'global_streak', v_global_streak,
    'badges_unlocked', v_badges,
    'challenge_progress', v_challenge_result
  );

  IF p_idempotency_key IS NOT NULL AND (v_xp > 0 OR v_points > 0) THEN
    UPDATE public.gamification_point_ledger
    SET metadata = metadata || jsonb_build_object('response', v_result)
    WHERE user_id = v_user_id AND idempotency_key = p_idempotency_key;
  END IF;

  RETURN v_result;
END;
$$;

-- ---------------------------------------------------------------------------
-- Badge evaluation
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.evaluate_user_badges(p_user_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_badge RECORD;
  v_profile public.user_gamification_profiles%ROWTYPE;
  v_unlocked JSONB := '[]'::JSONB;
  v_streak INT;
  v_completed INT;
BEGIN
  SELECT * INTO v_profile FROM public.user_gamification_profiles WHERE user_id = p_user_id;

  FOR v_badge IN
    SELECT b.*
    FROM public.achievement_badges b
    WHERE b.is_active = TRUE
      AND NOT EXISTS (
        SELECT 1 FROM public.user_badges ub
        WHERE ub.user_id = p_user_id AND ub.badge_id = b.id
      )
  LOOP
    IF (v_badge.criteria->>'type') = 'global_streak' THEN
      IF v_profile.global_streak_days >= (v_badge.criteria->>'threshold')::INT THEN
        INSERT INTO public.user_badges (user_id, badge_id) VALUES (p_user_id, v_badge.id);
        v_unlocked := v_unlocked || jsonb_build_object(
          'slug', v_badge.slug, 'title', v_badge.title, 'icon_emoji', v_badge.icon_emoji
        );
      END IF;
    ELSIF (v_badge.criteria->>'type') = 'level_reached' THEN
      IF v_profile.level >= (v_badge.criteria->>'level')::INT THEN
        INSERT INTO public.user_badges (user_id, badge_id) VALUES (p_user_id, v_badge.id);
        v_unlocked := v_unlocked || jsonb_build_object(
          'slug', v_badge.slug, 'title', v_badge.title, 'icon_emoji', v_badge.icon_emoji
        );
      END IF;
    ELSIF (v_badge.criteria->>'type') = 'metric_streak' THEN
      SELECT current_count INTO v_streak
      FROM public.user_streaks
      WHERE user_id = p_user_id AND streak_key = 'metric:' || (v_badge.criteria->>'metric');

      IF COALESCE(v_streak, 0) >= (v_badge.criteria->>'threshold')::INT THEN
        INSERT INTO public.user_badges (user_id, badge_id) VALUES (p_user_id, v_badge.id);
        v_unlocked := v_unlocked || jsonb_build_object(
          'slug', v_badge.slug, 'title', v_badge.title, 'icon_emoji', v_badge.icon_emoji
        );
      END IF;
    ELSIF (v_badge.criteria->>'type') = 'period_completions' THEN
      SELECT COUNT(*) INTO v_completed
      FROM public.challenge_period_progress cpp
      JOIN public.challenges c ON c.id = cpp.challenge_id
      WHERE cpp.user_id = p_user_id
        AND cpp.is_completed = TRUE
        AND c.metric::TEXT = (v_badge.criteria->>'metric');

      IF v_completed >= (v_badge.criteria->>'count')::INT THEN
        INSERT INTO public.user_badges (user_id, badge_id) VALUES (p_user_id, v_badge.id);
        v_unlocked := v_unlocked || jsonb_build_object(
          'slug', v_badge.slug, 'title', v_badge.title, 'icon_emoji', v_badge.icon_emoji
        );
      END IF;
    END IF;
  END LOOP;

  RETURN v_unlocked;
END;
$$;

-- ---------------------------------------------------------------------------
-- Dashboard snapshot
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.get_gamification_dashboard()
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_today DATE;
  v_week_key TEXT;
  v_profile public.user_gamification_profiles%ROWTYPE;
  v_level_info RECORD;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  INSERT INTO public.user_gamification_profiles (user_id)
  VALUES (v_user_id)
  ON CONFLICT (user_id) DO NOTHING;

  SELECT * INTO v_profile FROM public.user_gamification_profiles WHERE user_id = v_user_id;
  SELECT * INTO v_level_info FROM public.xp_to_level(v_profile.total_xp);
  v_today := public.user_local_date(v_user_id);
  v_week_key := public.user_week_period_key(v_user_id);

  RETURN jsonb_build_object(
    'profile', jsonb_build_object(
      'total_xp', v_profile.total_xp,
      'spendable_points', v_profile.spendable_points,
      'level', v_level_info.level,
      'level_title', v_level_info.title,
      'level_icon', v_level_info.icon_emoji,
      'xp_for_next', v_level_info.xp_for_next,
      'global_streak', v_profile.global_streak_days,
      'global_best_streak', v_profile.global_best_streak
    ),
    'daily_challenges', (
      SELECT COALESCE(jsonb_agg(row_to_json(t)::JSONB ORDER BY t.sort_order), '[]'::JSONB)
      FROM (
        SELECT
          c.id,
          c.slug,
          c.title,
          c.description,
          c.category::TEXT AS category,
          c.metric::TEXT AS metric,
          c.target_value,
          c.target_unit,
          c.xp_reward,
          c.points_reward,
          c.sort_order,
          COALESCE(cpp.current_value, 0) AS current_value,
          COALESCE(cpp.is_completed, FALSE) AS is_completed
        FROM public.challenges c
        LEFT JOIN public.challenge_period_progress cpp
          ON cpp.challenge_id = c.id
         AND cpp.user_id = v_user_id
         AND cpp.period_key = v_today::TEXT
        WHERE c.cadence = 'daily'
          AND c.is_active = TRUE
          AND c.deleted_at IS NULL
      ) t
    ),
    'weekly_challenges', (
      SELECT COALESCE(jsonb_agg(row_to_json(t)::JSONB ORDER BY t.sort_order), '[]'::JSONB)
      FROM (
        SELECT
          c.id,
          c.slug,
          c.title,
          c.description,
          c.category::TEXT AS category,
          c.metric::TEXT AS metric,
          c.target_value,
          c.target_unit,
          c.xp_reward,
          c.points_reward,
          c.sort_order,
          COALESCE(cpp.current_value, 0) AS current_value,
          COALESCE(cpp.is_completed, FALSE) AS is_completed
        FROM public.challenges c
        LEFT JOIN public.challenge_period_progress cpp
          ON cpp.challenge_id = c.id
         AND cpp.user_id = v_user_id
         AND cpp.period_key = v_week_key
        WHERE c.cadence = 'weekly'
          AND c.is_active = TRUE
          AND c.deleted_at IS NULL
      ) t
    ),
    'badges', (
      SELECT COALESCE(jsonb_agg(jsonb_build_object(
        'slug', b.slug,
        'title', b.title,
        'description', b.description,
        'icon_emoji', b.icon_emoji,
        'tier', b.tier::TEXT,
        'earned', ub.id IS NOT NULL,
        'earned_at', ub.earned_at,
        'is_secret', b.is_secret AND ub.id IS NULL
      ) ORDER BY b.sort_order), '[]'::JSONB)
      FROM public.achievement_badges b
      LEFT JOIN public.user_badges ub
        ON ub.badge_id = b.id AND ub.user_id = v_user_id
      WHERE b.is_active = TRUE
    ),
    'rewards', (
      SELECT COALESCE(jsonb_agg(jsonb_build_object(
        'slug', r.slug,
        'title', r.title,
        'description', r.description,
        'icon_emoji', r.icon_emoji,
        'cost_points', r.cost_points,
        'reward_type', r.reward_type::TEXT,
        'can_afford', v_profile.spendable_points >= r.cost_points
      ) ORDER BY r.sort_order), '[]'::JSONB)
      FROM public.rewards_catalog r
      WHERE r.is_active = TRUE
    ),
    'streaks', (
      SELECT COALESCE(jsonb_agg(jsonb_build_object(
        'key', s.streak_key,
        'current', s.current_count,
        'best', s.best_count,
        'last_activity_date', s.last_activity_date
      )), '[]'::JSONB)
      FROM public.user_streaks s
      WHERE s.user_id = v_user_id
    )
  );
END;
$$;

-- ---------------------------------------------------------------------------
-- Redeem reward
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.redeem_gamification_reward(p_reward_slug TEXT)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_reward public.rewards_catalog%ROWTYPE;
  v_profile public.user_gamification_profiles%ROWTYPE;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT * INTO v_reward
  FROM public.rewards_catalog
  WHERE slug = p_reward_slug AND is_active = TRUE;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Reward not found';
  END IF;

  SELECT * INTO v_profile
  FROM public.user_gamification_profiles
  WHERE user_id = v_user_id
  FOR UPDATE;

  IF v_profile.spendable_points < v_reward.cost_points THEN
    RAISE EXCEPTION 'Insufficient points';
  END IF;

  UPDATE public.user_gamification_profiles
  SET spendable_points = spendable_points - v_reward.cost_points,
      updated_at = NOW()
  WHERE user_id = v_user_id
  RETURNING * INTO v_profile;

  INSERT INTO public.user_reward_redemptions (user_id, reward_id, points_spent, metadata)
  VALUES (v_user_id, v_reward.id, v_reward.cost_points, v_reward.metadata);

  INSERT INTO public.gamification_point_ledger (
    user_id, amount, balance_after, reason, source_type, source_id
  )
  VALUES (
    v_user_id,
    -v_reward.cost_points,
    v_profile.spendable_points,
    'reward_redemption',
    'reward',
    v_reward.slug
  );

  RETURN jsonb_build_object(
    'reward_slug', v_reward.slug,
    'points_spent', v_reward.cost_points,
    'spendable_points', v_profile.spendable_points
  );
END;
$$;

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

ALTER TABLE public.gamification_level_definitions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_gamification_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_streaks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.challenge_period_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievement_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rewards_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_reward_redemptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.gamification_point_ledger ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS gamification_levels_select ON public.gamification_level_definitions;
CREATE POLICY gamification_levels_select
  ON public.gamification_level_definitions FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS user_gamification_profiles_own ON public.user_gamification_profiles;
CREATE POLICY user_gamification_profiles_own
  ON public.user_gamification_profiles FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS user_streaks_own ON public.user_streaks;
CREATE POLICY user_streaks_own
  ON public.user_streaks FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS challenge_period_progress_own ON public.challenge_period_progress;
CREATE POLICY challenge_period_progress_own
  ON public.challenge_period_progress FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS achievement_badges_select ON public.achievement_badges;
CREATE POLICY achievement_badges_select
  ON public.achievement_badges FOR SELECT
  USING (is_active = TRUE);

DROP POLICY IF EXISTS user_badges_own ON public.user_badges;
CREATE POLICY user_badges_own
  ON public.user_badges FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS rewards_catalog_select ON public.rewards_catalog;
CREATE POLICY rewards_catalog_select
  ON public.rewards_catalog FOR SELECT
  USING (is_active = TRUE);

DROP POLICY IF EXISTS user_reward_redemptions_own ON public.user_reward_redemptions;
CREATE POLICY user_reward_redemptions_own
  ON public.user_reward_redemptions FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS gamification_ledger_own ON public.gamification_point_ledger;
CREATE POLICY gamification_ledger_own
  ON public.gamification_point_ledger FOR SELECT
  USING (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Seeds: levels
-- ---------------------------------------------------------------------------

INSERT INTO public.gamification_level_definitions (level, xp_required, title, icon_emoji) VALUES
  (1, 0, 'New Beginning', '🌱'),
  (2, 100, 'Gentle Start', '🌸'),
  (3, 250, 'Steady Caregiver', '💪'),
  (4, 500, 'Nurturing Pro', '🌟'),
  (5, 850, 'Wellness Warrior', '🔥'),
  (6, 1300, 'Family Champion', '🏆'),
  (7, 1900, 'Balance Master', '⚖️'),
  (8, 2600, 'Health Hero', '🦸'),
  (9, 3400, 'Legacy Builder', '👑'),
  (10, 4300, 'Mama Legend', '✨')
ON CONFLICT (level) DO NOTHING;

-- ---------------------------------------------------------------------------
-- Seeds: daily & weekly challenges (5 focus areas)
-- ---------------------------------------------------------------------------

INSERT INTO public.challenges (
  slug, title, description, category, difficulty, duration_days,
  cadence, metric, target_value, target_unit, xp_reward, points_reward, sort_order, daily_tasks
) VALUES
  (
    'daily-hydration',
    'Hydration Hero',
    'Drink 8 glasses of water today to support recovery and energy.',
    'hydration', 'beginner', 1,
    'daily', 'water_intake', 8, 'glasses', 20, 10, 10,
    '[]'::JSONB
  ),
  (
    'daily-walking',
    'Mindful Steps',
    'Take a 30-minute walk — stroller-friendly counts!',
    'walking', 'beginner', 1,
    'daily', 'walking', 30, 'minutes', 25, 12, 20,
    '[]'::JSONB
  ),
  (
    'daily-read-aloud',
    'Story Time',
    'Read aloud to your child for 15 minutes.',
    'reading', 'beginner', 1,
    'daily', 'reading', 15, 'minutes', 30, 15, 30,
    '[]'::JSONB
  ),
  (
    'daily-family-bond',
    'Connection Moment',
    'Spend 20 minutes of undistracted bonding — play, cuddle, or talk.',
    'family_bonding', 'beginner', 1,
    'daily', 'family_bonding', 20, 'minutes', 30, 15, 40,
    '[]'::JSONB
  ),
  (
    'weekly-weight-wellness',
    'Steady Progress',
    'Log your weight 3 times this week and stay within your healthy goal.',
    'weight_management', 'intermediate', 7,
    'weekly', 'weight_loss', 3, 'logs', 75, 40, 50,
    '[]'::JSONB
  )
ON CONFLICT (slug) WHERE deleted_at IS NULL
DO UPDATE SET
  title = EXCLUDED.title,
  description = EXCLUDED.description,
  cadence = EXCLUDED.cadence,
  metric = EXCLUDED.metric,
  target_value = EXCLUDED.target_value,
  target_unit = EXCLUDED.target_unit,
  xp_reward = EXCLUDED.xp_reward,
  points_reward = EXCLUDED.points_reward,
  sort_order = EXCLUDED.sort_order;

-- ---------------------------------------------------------------------------
-- Seeds: badges
-- ---------------------------------------------------------------------------

INSERT INTO public.achievement_badges (
  slug, title, description, icon_emoji, tier, criteria, xp_reward, points_reward, sort_order
) VALUES
  ('streak-3', 'Three-Day Spark', 'Complete any activity 3 days in a row.', '🔥', 'bronze',
   '{"type":"global_streak","threshold":3}', 15, 10, 10),
  ('streak-7', 'Week of Wins', 'Maintain a 7-day engagement streak.', '🔥', 'silver',
   '{"type":"global_streak","threshold":7}', 50, 25, 20),
  ('streak-30', 'Monthly Momentum', '30 consecutive days of showing up.', '🔥', 'gold',
   '{"type":"global_streak","threshold":30}', 200, 100, 30),
  ('level-3', 'Steady Caregiver', 'Reach level 3.', '⭐', 'bronze',
   '{"type":"level_reached","level":3}', 0, 0, 40),
  ('level-5', 'Wellness Warrior', 'Reach level 5.', '⭐', 'silver',
   '{"type":"level_reached","level":5}', 0, 0, 50),
  ('hydration-7', 'Hydration Habit', 'Complete hydration challenge 7 times.', '💧', 'bronze',
   '{"type":"period_completions","metric":"water_intake","count":7}', 40, 20, 60),
  ('walking-7', 'Step Setter', 'Complete walking challenge 7 times.', '👟', 'bronze',
   '{"type":"period_completions","metric":"walking","count":7}', 40, 20, 70),
  ('reading-7', 'Storyteller', 'Complete reading challenge 7 times.', '📚', 'silver',
   '{"type":"period_completions","metric":"reading","count":7}', 50, 25, 80),
  ('bonding-7', 'Bond Builder', 'Complete family bonding 7 times.', '💕', 'silver',
   '{"type":"period_completions","metric":"family_bonding","count":7}', 50, 25, 90),
  ('reading-streak-5', 'Nightly Reader', '5-day reading streak.', '📖', 'gold',
   '{"type":"metric_streak","metric":"reading","threshold":5}', 75, 35, 100)
ON CONFLICT (slug) DO NOTHING;

-- ---------------------------------------------------------------------------
-- Seeds: rewards
-- ---------------------------------------------------------------------------

INSERT INTO public.rewards_catalog (
  slug, title, description, icon_emoji, cost_points, reward_type, metadata, sort_order
) VALUES
  (
    'coach-bonus-session',
    'Bonus Coach Session',
    'Unlock one extra AI coach conversation today.',
    '🤖', 150, 'coach_session',
    '{"extra_sessions":1}', 10
  ),
  (
    'premium-trial-3d',
    '3-Day Premium Trial',
    'Try premium features free for 3 days.',
    '👑', 300, 'premium_trial',
    '{"trial_days":3}', 20
  ),
  (
    'badge-frame-gold',
    'Gold Profile Frame',
    'Show off your dedication with a gold avatar frame.',
    '🖼️', 200, 'badge_frame',
    '{"frame":"gold"}', 30
  ),
  (
    'theme-sunset',
    'Sunset Theme',
    'Unlock a warm sunset color theme.',
    '🌅', 250, 'theme_unlock',
    '{"theme":"sunset"}', 40
  )
ON CONFLICT (slug) DO NOTHING;
