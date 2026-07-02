-- Mama & Me — Gamification automation
-- 1) Award XP when daily guidance items are completed
-- 2) Sync weekly weight challenge from weight_logs
-- 3) Streak-at-risk notification scheduling (called by edge cron)

-- ---------------------------------------------------------------------------
-- record_gamification_activity — allow explicit user_id (triggers / jobs)
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.record_gamification_activity(
  p_event_type public.gamification_event_type,
  p_challenge_slug TEXT DEFAULT NULL,
  p_value NUMERIC DEFAULT NULL,
  p_metadata JSONB DEFAULT '{}'::JSONB,
  p_idempotency_key TEXT DEFAULT NULL,
  p_user_id UUID DEFAULT NULL
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := COALESCE(p_user_id, auth.uid());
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

  IF p_event_type = 'daily_check_in' THEN
    v_xp := v_xp + 10;
    v_points := v_points + 5;
  END IF;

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
-- Prerequisites: mothers + weight_logs (006 — may be missing on remote)
-- ---------------------------------------------------------------------------

DO $enum$ BEGIN
  CREATE TYPE public.delivery_type AS ENUM ('vaginal', 'cesarean', 'other');
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.breastfeeding_status AS ENUM (
    'exclusive', 'mixed', 'formula', 'weaning', 'not_applicable'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

CREATE TABLE IF NOT EXISTS public.mothers (
  id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  delivery_type public.delivery_type,
  breastfeeding_status public.breastfeeding_status,
  recovery_stage TEXT,
  weeks_postpartum INT,
  pre_pregnancy_weight_kg NUMERIC(5,2),
  current_weight_kg NUMERIC(5,2),
  height_cm NUMERIC(5,1),
  blood_type TEXT,
  allergies TEXT[],
  medical_notes TEXT,
  emergency_contact_name TEXT,
  emergency_contact_phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  deleted_at TIMESTAMPTZ,
  deleted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  CONSTRAINT mothers_weeks_postpartum_non_negative CHECK (
    weeks_postpartum IS NULL OR weeks_postpartum >= 0
  ),
  CONSTRAINT mothers_pre_weight_positive CHECK (
    pre_pregnancy_weight_kg IS NULL OR pre_pregnancy_weight_kg > 0
  ),
  CONSTRAINT mothers_current_weight_positive CHECK (
    current_weight_kg IS NULL OR current_weight_kg > 0
  ),
  CONSTRAINT mothers_height_positive CHECK (
    height_cm IS NULL OR height_cm > 0
  )
);

CREATE TABLE IF NOT EXISTS public.weight_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mother_id UUID NOT NULL REFERENCES public.mothers(id) ON DELETE CASCADE,
  logged_at DATE NOT NULL DEFAULT CURRENT_DATE,
  weight_kg NUMERIC(5,2) NOT NULL,
  body_fat_percent NUMERIC(4,1),
  mood INT,
  sleep_hours NUMERIC(3,1),
  energy_level INT,
  pain_level INT,
  bleeding_level INT,
  notes TEXT,
  symptoms TEXT[],
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  deleted_at TIMESTAMPTZ,
  deleted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  CONSTRAINT weight_logs_weight_positive CHECK (weight_kg > 0),
  CONSTRAINT weight_logs_logged_not_future CHECK (logged_at <= CURRENT_DATE),
  CONSTRAINT weight_logs_mood_range CHECK (mood IS NULL OR mood BETWEEN 1 AND 5),
  CONSTRAINT weight_logs_energy_range CHECK (
    energy_level IS NULL OR energy_level BETWEEN 1 AND 5
  ),
  CONSTRAINT weight_logs_pain_range CHECK (
    pain_level IS NULL OR pain_level BETWEEN 0 AND 10
  ),
  CONSTRAINT weight_logs_bleeding_range CHECK (
    bleeding_level IS NULL OR bleeding_level BETWEEN 0 AND 5
  ),
  CONSTRAINT weight_logs_sleep_hours_range CHECK (
    sleep_hours IS NULL OR (sleep_hours >= 0 AND sleep_hours <= 24)
  )
);

CREATE INDEX IF NOT EXISTS weight_logs_mother_logged_idx
  ON public.weight_logs (mother_id, logged_at DESC)
  WHERE deleted_at IS NULL;

CREATE UNIQUE INDEX IF NOT EXISTS weight_logs_mother_date_uidx
  ON public.weight_logs (mother_id, logged_at)
  WHERE deleted_at IS NULL;

DROP TRIGGER IF EXISTS weight_logs_set_updated_at ON public.weight_logs;
CREATE TRIGGER weight_logs_set_updated_at
  BEFORE UPDATE ON public.weight_logs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS weight_logs_set_audit_user_ids ON public.weight_logs;
CREATE TRIGGER weight_logs_set_audit_user_ids
  BEFORE INSERT OR UPDATE ON public.weight_logs
  FOR EACH ROW EXECUTE FUNCTION public.set_audit_user_ids();

DROP TRIGGER IF EXISTS weight_logs_soft_delete ON public.weight_logs;
CREATE TRIGGER weight_logs_soft_delete
  BEFORE DELETE ON public.weight_logs
  FOR EACH ROW EXECUTE FUNCTION public.soft_delete_row();

ALTER TABLE public.weight_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS weight_logs_all ON public.weight_logs;
CREATE POLICY weight_logs_all
  ON public.weight_logs FOR ALL
  USING (auth.uid() = mother_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = mother_id);

-- ---------------------------------------------------------------------------
-- Weekly weight challenge sync from weight_logs
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.sync_weekly_weight_challenge(p_user_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_week_key TEXT;
  v_count NUMERIC;
BEGIN
  IF p_user_id IS NULL THEN
    RETURN NULL;
  END IF;

  v_week_key := public.user_week_period_key(p_user_id);

  SELECT COUNT(*)::NUMERIC INTO v_count
  FROM public.weight_logs wl
  WHERE wl.mother_id = p_user_id
    AND wl.deleted_at IS NULL
    AND TO_CHAR(wl.logged_at, 'IYYY-"W"IW') = v_week_key;

  IF v_count <= 0 THEN
    RETURN NULL;
  END IF;

  RETURN public.record_gamification_activity(
    'manual',
    'weekly-weight-wellness',
    v_count,
    jsonb_build_object('source', 'weight_logs', 'week_key', v_week_key),
    NULL,
    p_user_id
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.trg_sync_weight_challenge_gamification()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    IF OLD.deleted_at IS NULL THEN
      PERFORM public.sync_weekly_weight_challenge(OLD.mother_id);
    END IF;
    RETURN OLD;
  END IF;

  IF NEW.deleted_at IS NULL THEN
    PERFORM public.sync_weekly_weight_challenge(NEW.mother_id);
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS weight_logs_sync_weekly_challenge ON public.weight_logs;
CREATE TRIGGER weight_logs_sync_weekly_challenge
  AFTER INSERT OR UPDATE OF logged_at, weight_kg, deleted_at
  ON public.weight_logs
  FOR EACH ROW EXECUTE FUNCTION public.trg_sync_weight_challenge_gamification();

-- ---------------------------------------------------------------------------
-- Auto-award guidance_complete when items are checked off
-- ---------------------------------------------------------------------------

-- Prerequisites: daily guidance tables (016 — may be missing on remote)
DO $enum$ BEGIN
  CREATE TYPE public.guidance_audience AS ENUM ('mother', 'child');
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.mother_guidance_category AS ENUM (
    'health_tip', 'exercise', 'nutrition', 'mental_health'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.child_guidance_category AS ENUM (
    'development', 'bonding', 'educational', 'health_reminder'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.guidance_generation_source AS ENUM ('rules', 'ai', 'hybrid');
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

CREATE TABLE IF NOT EXISTS public.daily_guidance_plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  child_id UUID REFERENCES public.children(id) ON DELETE CASCADE,
  guidance_date DATE NOT NULL DEFAULT CURRENT_DATE,
  generated_by public.guidance_generation_source NOT NULL DEFAULT 'rules',
  context_snapshot JSONB NOT NULL DEFAULT '{}'::JSONB,
  notification_scheduled_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS daily_guidance_plans_user_child_date_uidx
  ON public.daily_guidance_plans (
    user_id,
    COALESCE(child_id, '00000000-0000-0000-0000-000000000000'::uuid),
    guidance_date
  );

CREATE TABLE IF NOT EXISTS public.daily_guidance_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID NOT NULL REFERENCES public.daily_guidance_plans(id) ON DELETE CASCADE,
  audience public.guidance_audience NOT NULL,
  mother_category public.mother_guidance_category,
  child_category public.child_guidance_category,
  catalog_id UUID,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  action_url TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  score INT,
  is_completed BOOLEAN NOT NULL DEFAULT FALSE,
  completed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT daily_guidance_items_title_not_blank CHECK (btrim(title) <> ''),
  CONSTRAINT daily_guidance_items_body_not_blank CHECK (btrim(body) <> ''),
  CONSTRAINT daily_guidance_items_audience_category_match CHECK (
    (audience = 'mother' AND mother_category IS NOT NULL AND child_category IS NULL)
    OR (audience = 'child' AND child_category IS NOT NULL AND mother_category IS NULL)
  ),
  CONSTRAINT daily_guidance_items_completed_timestamp CHECK (
    is_completed = FALSE OR completed_at IS NOT NULL
  )
);

CREATE INDEX IF NOT EXISTS daily_guidance_items_plan_idx
  ON public.daily_guidance_items (plan_id, sort_order);

CREATE OR REPLACE FUNCTION public.trg_award_guidance_item_gamification()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID;
BEGIN
  IF TG_OP = 'UPDATE'
     AND NEW.is_completed = TRUE
     AND (OLD.is_completed IS DISTINCT FROM TRUE) THEN
    SELECT p.user_id INTO v_user_id
    FROM public.daily_guidance_plans p
    WHERE p.id = NEW.plan_id;

    IF v_user_id IS NOT NULL THEN
      PERFORM public.record_gamification_activity(
        'guidance_complete',
        NULL,
        NULL,
        jsonb_build_object('guidance_item_id', NEW.id, 'plan_id', NEW.plan_id),
        'guidance:item:' || NEW.id::TEXT,
        v_user_id
      );
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS daily_guidance_items_award_gamification ON public.daily_guidance_items;
CREATE TRIGGER daily_guidance_items_award_gamification
  AFTER UPDATE OF is_completed
  ON public.daily_guidance_items
  FOR EACH ROW EXECUTE FUNCTION public.trg_award_guidance_item_gamification();

-- ---------------------------------------------------------------------------
-- Streak-at-risk notifications (6pm local — user has streak but no activity today)
-- ---------------------------------------------------------------------------

-- Prerequisites: notifications + push_tokens (011 — may be missing on remote)
DO $enum$ BEGIN
  CREATE TYPE public.notification_type AS ENUM (
    'system', 'reminder', 'milestone', 'vaccination', 'community',
    'subscription', 'coach', 'challenge'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.notification_channel AS ENUM ('in_app', 'push', 'email');
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

ALTER TYPE public.notification_type ADD VALUE IF NOT EXISTS 'daily_guidance';
ALTER TYPE public.notification_type ADD VALUE IF NOT EXISTS 'gamification';

CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type public.notification_type NOT NULL DEFAULT 'system',
  channel public.notification_channel NOT NULL DEFAULT 'in_app',
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  action_url TEXT,
  entity_type TEXT,
  entity_id UUID,
  payload JSONB NOT NULL DEFAULT '{}'::JSONB,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  read_at TIMESTAMPTZ,
  sent_at TIMESTAMPTZ,
  scheduled_for TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  deleted_at TIMESTAMPTZ,
  deleted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  CONSTRAINT notifications_title_not_blank CHECK (btrim(title) <> ''),
  CONSTRAINT notifications_body_not_blank CHECK (btrim(body) <> ''),
  CONSTRAINT notifications_read_at_match CHECK (
    (is_read = TRUE AND read_at IS NOT NULL) OR (is_read = FALSE)
  )
);

CREATE TABLE IF NOT EXISTS public.push_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  token TEXT NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('ios', 'android', 'web')),
  provider TEXT NOT NULL DEFAULT 'onesignal',
  device_id TEXT,
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  CONSTRAINT push_tokens_token_not_blank CHECK (btrim(token) <> '')
);

-- Legacy push_tokens / notifications upgrades (pre-011 schema)
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS action_url TEXT;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS entity_type TEXT;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS entity_id UUID;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS payload JSONB NOT NULL DEFAULT '{}'::JSONB;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS is_read BOOLEAN NOT NULL DEFAULT FALSE;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS read_at TIMESTAMPTZ;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS sent_at TIMESTAMPTZ;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS scheduled_for TIMESTAMPTZ;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
ALTER TABLE public.notifications ADD COLUMN IF NOT EXISTS deleted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL;

ALTER TABLE public.push_tokens ADD COLUMN IF NOT EXISTS provider TEXT DEFAULT 'onesignal';
ALTER TABLE public.push_tokens ADD COLUMN IF NOT EXISTS device_id TEXT;
ALTER TABLE public.push_tokens ADD COLUMN IF NOT EXISTS last_seen_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE public.push_tokens ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE public.push_tokens ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

UPDATE public.push_tokens SET provider = 'onesignal' WHERE provider IS NULL;
UPDATE public.push_tokens SET last_seen_at = COALESCE(last_seen_at, created_at, NOW()) WHERE last_seen_at IS NULL;
UPDATE public.push_tokens SET updated_at = COALESCE(updated_at, created_at, NOW()) WHERE updated_at IS NULL;

CREATE INDEX IF NOT EXISTS notifications_user_unread_idx
  ON public.notifications (user_id, created_at DESC)
  WHERE deleted_at IS NULL AND is_read = FALSE;

CREATE INDEX IF NOT EXISTS notifications_user_type_idx
  ON public.notifications (user_id, type, created_at DESC)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS notifications_scheduled_idx
  ON public.notifications (scheduled_for)
  WHERE deleted_at IS NULL AND sent_at IS NULL AND scheduled_for IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS push_tokens_user_token_uidx
  ON public.push_tokens (user_id, token)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS push_tokens_user_platform_idx
  ON public.push_tokens (user_id, platform)
  WHERE deleted_at IS NULL;

DROP TRIGGER IF EXISTS notifications_set_updated_at ON public.notifications;
CREATE TRIGGER notifications_set_updated_at
  BEFORE UPDATE ON public.notifications
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS notifications_set_audit_user_ids ON public.notifications;
CREATE TRIGGER notifications_set_audit_user_ids
  BEFORE INSERT OR UPDATE ON public.notifications
  FOR EACH ROW EXECUTE FUNCTION public.set_audit_user_ids();

DROP TRIGGER IF EXISTS notifications_soft_delete ON public.notifications;
CREATE TRIGGER notifications_soft_delete
  BEFORE DELETE ON public.notifications
  FOR EACH ROW EXECUTE FUNCTION public.soft_delete_row();

DROP TRIGGER IF EXISTS push_tokens_set_updated_at ON public.push_tokens;
CREATE TRIGGER push_tokens_set_updated_at
  BEFORE UPDATE ON public.push_tokens
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS push_tokens_soft_delete ON public.push_tokens;
CREATE TRIGGER push_tokens_soft_delete
  BEFORE DELETE ON public.push_tokens
  FOR EACH ROW EXECUTE FUNCTION public.soft_delete_row();

ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.push_tokens ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS notifications_select_own ON public.notifications;
CREATE POLICY notifications_select_own
  ON public.notifications FOR SELECT
  USING (auth.uid() = user_id AND deleted_at IS NULL);

DROP POLICY IF EXISTS notifications_update_own ON public.notifications;
CREATE POLICY notifications_update_own
  ON public.notifications FOR UPDATE
  USING (auth.uid() = user_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = user_id AND deleted_at IS NULL);

DROP POLICY IF EXISTS push_tokens_all ON public.push_tokens;
DROP POLICY IF EXISTS "Users manage own push tokens" ON public.push_tokens;
DROP POLICY IF EXISTS push_tokens_all_own ON public.push_tokens;
CREATE POLICY push_tokens_all_own
  ON public.push_tokens FOR ALL
  USING (auth.uid() = user_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = user_id);

CREATE OR REPLACE FUNCTION public.schedule_streak_risk_notifications(
  p_reminder_hour INT DEFAULT 18
)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row RECORD;
  v_today DATE;
  v_local_hour INT;
  v_scheduled INT := 0;
  v_skipped INT := 0;
BEGIN
  FOR v_row IN
    SELECT
      ugp.user_id,
      ugp.global_streak_days,
      ugp.last_activity_date,
      COALESCE(p.timezone, 'UTC') AS timezone
    FROM public.user_gamification_profiles ugp
    JOIN public.profiles p ON p.id = ugp.user_id AND p.deleted_at IS NULL
    WHERE ugp.global_streak_days >= 1
      AND ugp.last_activity_date IS NOT NULL
  LOOP
    v_today := public.user_local_date(v_row.user_id);
    v_local_hour := EXTRACT(
      HOUR FROM (NOW() AT TIME ZONE v_row.timezone)
    )::INT;

    IF v_row.last_activity_date >= v_today THEN
      v_skipped := v_skipped + 1;
      CONTINUE;
    END IF;

    IF v_local_hour <> p_reminder_hour THEN
      v_skipped := v_skipped + 1;
      CONTINUE;
    END IF;

    IF EXISTS (
      SELECT 1
      FROM public.notifications n
      WHERE n.user_id = v_row.user_id
        AND n.type = 'gamification'
        AND n.deleted_at IS NULL
        AND n.payload->>'kind' = 'streak_at_risk'
        AND n.payload->>'streak_risk_date' = v_today::TEXT
    ) THEN
      v_skipped := v_skipped + 1;
      CONTINUE;
    END IF;

    INSERT INTO public.notifications (
      user_id,
      type,
      channel,
      title,
      body,
      action_url,
      entity_type,
      payload,
      scheduled_for,
      sent_at
    )
    VALUES (
      v_row.user_id,
      'gamification',
      'in_app',
      'Keep your streak alive 🔥',
      format(
        'You''re on a %s-day streak. Log any activity today to keep it going!',
        v_row.global_streak_days
      ),
      '/(app)/gamification',
      'user_gamification_profile',
      jsonb_build_object(
        'kind', 'streak_at_risk',
        'streak_risk_date', v_today::TEXT,
        'streak_days', v_row.global_streak_days
      ),
      NOW(),
      NOW()
    );

    INSERT INTO public.notifications (
      user_id,
      type,
      channel,
      title,
      body,
      action_url,
      entity_type,
      payload,
      scheduled_for,
      sent_at
    )
    SELECT
      v_row.user_id,
      'gamification',
      'push',
      'Keep your streak alive 🔥',
      format(
        'You''re on a %s-day streak. Open Mama & Me to log today''s progress.',
        v_row.global_streak_days
      ),
      '/(app)/gamification',
      'user_gamification_profile',
      jsonb_build_object(
        'kind', 'streak_at_risk',
        'streak_risk_date', v_today::TEXT,
        'streak_days', v_row.global_streak_days
      ),
      NOW(),
      NOW()
    WHERE EXISTS (
      SELECT 1 FROM public.push_tokens pt
      WHERE pt.user_id = v_row.user_id AND pt.deleted_at IS NULL
    );

    v_scheduled := v_scheduled + 1;
  END LOOP;

  RETURN jsonb_build_object('scheduled', v_scheduled, 'skipped', v_skipped);
END;
$$;

CREATE INDEX IF NOT EXISTS notifications_streak_risk_lookup_idx
  ON public.notifications (user_id, type, ((payload->>'streak_risk_date')))
  WHERE deleted_at IS NULL AND payload->>'kind' = 'streak_at_risk';
