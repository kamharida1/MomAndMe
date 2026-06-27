-- Mama & Me — Feeding, sleep, exercise, and weight logs

-- ---------------------------------------------------------------------------
-- feeding_logs
-- ---------------------------------------------------------------------------

CREATE TABLE public.feeding_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
  mother_id UUID REFERENCES public.mothers(id) ON DELETE SET NULL,
  logged_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  feeding_type public.feeding_type NOT NULL,
  duration_minutes INT,
  amount_ml NUMERIC(6,1),
  food_description TEXT,
  side_notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  deleted_at TIMESTAMPTZ,
  deleted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  CONSTRAINT feeding_duration_positive CHECK (
    duration_minutes IS NULL OR duration_minutes > 0
  ),
  CONSTRAINT feeding_amount_positive CHECK (
    amount_ml IS NULL OR amount_ml > 0
  )
);

CREATE INDEX feeding_logs_child_logged_idx
  ON public.feeding_logs (child_id, logged_at DESC)
  WHERE deleted_at IS NULL;

CREATE INDEX feeding_logs_mother_logged_idx
  ON public.feeding_logs (mother_id, logged_at DESC)
  WHERE deleted_at IS NULL;

CREATE TRIGGER feeding_logs_set_updated_at
  BEFORE UPDATE ON public.feeding_logs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER feeding_logs_set_audit_user_ids
  BEFORE INSERT OR UPDATE ON public.feeding_logs
  FOR EACH ROW EXECUTE FUNCTION public.set_audit_user_ids();

CREATE TRIGGER feeding_logs_soft_delete
  BEFORE DELETE ON public.feeding_logs
  FOR EACH ROW EXECUTE FUNCTION public.soft_delete_row();

-- ---------------------------------------------------------------------------
-- sleep_logs (child sleep; mother sleep tracked in weight_logs / daily tasks)
-- ---------------------------------------------------------------------------

CREATE TABLE public.sleep_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
  started_at TIMESTAMPTZ NOT NULL,
  ended_at TIMESTAMPTZ,
  duration_minutes INT GENERATED ALWAYS AS (
    CASE
      WHEN ended_at IS NULL THEN NULL
      ELSE GREATEST(0, (EXTRACT(EPOCH FROM (ended_at - started_at)) / 60)::INT)
    END
  ) STORED,
  sleep_quality public.sleep_quality,
  location TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  deleted_at TIMESTAMPTZ,
  deleted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  CONSTRAINT sleep_started_before_ended CHECK (
    ended_at IS NULL OR ended_at > started_at
  )
);

CREATE INDEX sleep_logs_child_started_idx
  ON public.sleep_logs (child_id, started_at DESC)
  WHERE deleted_at IS NULL;

CREATE INDEX sleep_logs_open_sessions_idx
  ON public.sleep_logs (child_id)
  WHERE deleted_at IS NULL AND ended_at IS NULL;

CREATE TRIGGER sleep_logs_set_updated_at
  BEFORE UPDATE ON public.sleep_logs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER sleep_logs_set_audit_user_ids
  BEFORE INSERT OR UPDATE ON public.sleep_logs
  FOR EACH ROW EXECUTE FUNCTION public.set_audit_user_ids();

CREATE TRIGGER sleep_logs_soft_delete
  BEFORE DELETE ON public.sleep_logs
  FOR EACH ROW EXECUTE FUNCTION public.soft_delete_row();

-- ---------------------------------------------------------------------------
-- exercise_logs (mother)
-- ---------------------------------------------------------------------------

CREATE TABLE public.exercise_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mother_id UUID NOT NULL REFERENCES public.mothers(id) ON DELETE CASCADE,
  challenge_id UUID,
  logged_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  activity_name TEXT NOT NULL,
  duration_minutes INT NOT NULL,
  intensity public.exercise_intensity,
  calories_burned INT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  deleted_at TIMESTAMPTZ,
  deleted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  CONSTRAINT exercise_name_not_blank CHECK (btrim(activity_name) <> ''),
  CONSTRAINT exercise_duration_positive CHECK (duration_minutes > 0),
  CONSTRAINT exercise_calories_non_negative CHECK (
    calories_burned IS NULL OR calories_burned >= 0
  )
);

CREATE INDEX exercise_logs_mother_logged_idx
  ON public.exercise_logs (mother_id, logged_at DESC)
  WHERE deleted_at IS NULL;

CREATE TRIGGER exercise_logs_set_updated_at
  BEFORE UPDATE ON public.exercise_logs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER exercise_logs_set_audit_user_ids
  BEFORE INSERT OR UPDATE ON public.exercise_logs
  FOR EACH ROW EXECUTE FUNCTION public.set_audit_user_ids();

CREATE TRIGGER exercise_logs_soft_delete
  BEFORE DELETE ON public.exercise_logs
  FOR EACH ROW EXECUTE FUNCTION public.soft_delete_row();

-- ---------------------------------------------------------------------------
-- weight_logs (mother postpartum weight tracking)
-- ---------------------------------------------------------------------------

CREATE TABLE public.weight_logs (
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

CREATE INDEX weight_logs_mother_logged_idx
  ON public.weight_logs (mother_id, logged_at DESC)
  WHERE deleted_at IS NULL;

CREATE UNIQUE INDEX weight_logs_mother_date_uidx
  ON public.weight_logs (mother_id, logged_at)
  WHERE deleted_at IS NULL;

CREATE TRIGGER weight_logs_set_updated_at
  BEFORE UPDATE ON public.weight_logs
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER weight_logs_set_audit_user_ids
  BEFORE INSERT OR UPDATE ON public.weight_logs
  FOR EACH ROW EXECUTE FUNCTION public.set_audit_user_ids();

CREATE TRIGGER weight_logs_soft_delete
  BEFORE DELETE ON public.weight_logs
  FOR EACH ROW EXECUTE FUNCTION public.soft_delete_row();
