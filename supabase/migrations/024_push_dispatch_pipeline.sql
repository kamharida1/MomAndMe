-- Mama & Me — C10: Fix push notification dispatch pipeline
-- Leave push notifications unsent until dispatch-push-notifications worker runs.

CREATE INDEX IF NOT EXISTS notifications_pending_push_idx
  ON public.notifications (created_at)
  WHERE deleted_at IS NULL
    AND channel = 'push'
    AND sent_at IS NULL;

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
      NULL
    WHERE EXISTS (
      SELECT 1 FROM public.push_tokens pt
      WHERE pt.user_id = v_row.user_id AND pt.deleted_at IS NULL
    );

    v_scheduled := v_scheduled + 1;
  END LOOP;

  RETURN jsonb_build_object('scheduled', v_scheduled, 'skipped', v_skipped);
END;
$$;
