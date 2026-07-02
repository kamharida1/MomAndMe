-- Mama & Me — C6/C7/C12 production hardening
-- C12: Block client-side gamification user_id override
-- C7: Subscription tier reconciliation for RevenueCat webhook

-- ---------------------------------------------------------------------------
-- Subscriptions prerequisites (009 — may be missing on remote)
-- ---------------------------------------------------------------------------

DO $enum$ BEGIN
  CREATE TYPE public.subscription_tier AS ENUM ('free', 'premium', 'family');
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.subscription_status AS ENUM (
    'trialing', 'active', 'grace_period', 'paused', 'cancelled', 'expired'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

CREATE TABLE IF NOT EXISTS public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  provider TEXT NOT NULL DEFAULT 'revenuecat',
  external_customer_id TEXT,
  external_subscription_id TEXT,
  product_id TEXT,
  tier public.subscription_tier NOT NULL DEFAULT 'free',
  status public.subscription_status NOT NULL DEFAULT 'active',
  is_trial BOOLEAN NOT NULL DEFAULT FALSE,
  started_at TIMESTAMPTZ,
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  auto_renew BOOLEAN,
  store TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  deleted_at TIMESTAMPTZ,
  deleted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

CREATE UNIQUE INDEX IF NOT EXISTS subscriptions_user_provider_external_uidx
  ON public.subscriptions (user_id, provider, external_subscription_id)
  WHERE deleted_at IS NULL AND external_subscription_id IS NOT NULL;

CREATE OR REPLACE FUNCTION public.reconcile_user_subscription_tier(p_user_id UUID)
RETURNS public.subscription_tier
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_tier public.subscription_tier;
BEGIN
  IF p_user_id IS NULL THEN
    RAISE EXCEPTION 'p_user_id is required';
  END IF;

  SELECT s.tier
  INTO v_tier
  FROM public.subscriptions s
  WHERE s.user_id = p_user_id
    AND s.deleted_at IS NULL
    AND s.status IN ('trialing', 'active', 'grace_period')
  ORDER BY CASE s.tier WHEN 'family' THEN 3 WHEN 'premium' THEN 2 ELSE 1 END DESC,
           s.expires_at DESC NULLS LAST
  LIMIT 1;

  PERFORM set_config('app.bypass_profile_guard', 'true', TRUE);

  UPDATE public.profiles
  SET subscription_tier = COALESCE(v_tier, 'free'),
      updated_at = NOW()
  WHERE id = p_user_id
    AND deleted_at IS NULL;

  PERFORM set_config('app.bypass_profile_guard', 'false', TRUE);

  RETURN COALESCE(v_tier, 'free');
END;
$$;

REVOKE EXECUTE ON FUNCTION public.reconcile_user_subscription_tier(UUID) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.reconcile_user_subscription_tier(UUID) FROM anon;
REVOKE EXECUTE ON FUNCTION public.reconcile_user_subscription_tier(UUID) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.reconcile_user_subscription_tier(UUID) TO service_role;

-- ---------------------------------------------------------------------------
-- C12: record_gamification_activity user guard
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
  v_role TEXT := NULLIF(current_setting('request.jwt.claim.role', TRUE), '');
  v_trusted BOOLEAN := current_setting('app.trusted_gamification_internal', TRUE) = 'true';
  v_user_id UUID;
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
  IF p_user_id IS NOT NULL AND (v_role = 'service_role' OR v_trusted) THEN
    v_user_id := p_user_id;
  ELSE
    v_user_id := auth.uid();
    IF p_user_id IS NOT NULL AND p_user_id IS DISTINCT FROM v_user_id THEN
      RAISE EXCEPTION 'Forbidden: cannot record activity for another user';
    END IF;
  END IF;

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


CREATE OR REPLACE FUNCTION public.sync_weekly_weight_challenge(p_user_id UUID)
RETURNS JSONB
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_week_key TEXT;
  v_count NUMERIC;
  v_result JSONB;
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

  PERFORM set_config('app.trusted_gamification_internal', 'true', TRUE);
  v_result := public.record_gamification_activity(
    'manual',
    'weekly-weight-wellness',
    v_count,
    jsonb_build_object('source', 'weight_logs', 'week_key', v_week_key),
    NULL,
    p_user_id
  );
  PERFORM set_config('app.trusted_gamification_internal', 'false', TRUE);

  RETURN v_result;
END;
$$;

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
      PERFORM set_config('app.trusted_gamification_internal', 'true', TRUE);
      PERFORM public.record_gamification_activity(
        'guidance_complete',
        NULL,
        NULL,
        jsonb_build_object('guidance_item_id', NEW.id, 'plan_id', NEW.plan_id),
        'guidance:item:' || NEW.id::TEXT,
        v_user_id
      );
      PERFORM set_config('app.trusted_gamification_internal', 'false', TRUE);
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

