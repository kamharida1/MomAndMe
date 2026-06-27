-- Mama & Me — Daily routines and daily tasks

-- ---------------------------------------------------------------------------
-- daily_routines (recurring schedule templates)
-- ---------------------------------------------------------------------------

CREATE TABLE public.daily_routines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  child_id UUID REFERENCES public.children(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  routine_type public.routine_type NOT NULL DEFAULT 'custom',
  scheduled_time TIME,
  days_of_week INT[] NOT NULL DEFAULT ARRAY[0,1,2,3,4,5,6],
  reminder_enabled BOOLEAN NOT NULL DEFAULT FALSE,
  reminder_offset_minutes INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INT NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  deleted_at TIMESTAMPTZ,
  deleted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  CONSTRAINT daily_routines_title_not_blank CHECK (btrim(title) <> ''),
  CONSTRAINT daily_routines_days_valid CHECK (
    cardinality(days_of_week) > 0
    AND days_of_week <@ ARRAY[0,1,2,3,4,5,6]::INT[]
  ),
  CONSTRAINT daily_routines_reminder_offset_non_negative CHECK (
    reminder_offset_minutes >= 0
  )
);

CREATE INDEX daily_routines_user_active_idx
  ON public.daily_routines (user_id, is_active)
  WHERE deleted_at IS NULL;

CREATE INDEX daily_routines_child_id_idx
  ON public.daily_routines (child_id)
  WHERE deleted_at IS NULL;

CREATE TRIGGER daily_routines_set_updated_at
  BEFORE UPDATE ON public.daily_routines
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER daily_routines_set_audit_user_ids
  BEFORE INSERT OR UPDATE ON public.daily_routines
  FOR EACH ROW EXECUTE FUNCTION public.set_audit_user_ids();

CREATE TRIGGER daily_routines_soft_delete
  BEFORE DELETE ON public.daily_routines
  FOR EACH ROW EXECUTE FUNCTION public.soft_delete_row();

-- ---------------------------------------------------------------------------
-- daily_tasks (concrete task instances for a specific day)
-- ---------------------------------------------------------------------------

CREATE TABLE public.daily_tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  child_id UUID REFERENCES public.children(id) ON DELETE SET NULL,
  routine_id UUID REFERENCES public.daily_routines(id) ON DELETE SET NULL,
  title TEXT NOT NULL,
  description TEXT,
  task_date DATE NOT NULL DEFAULT CURRENT_DATE,
  due_at TIMESTAMPTZ,
  status public.task_status NOT NULL DEFAULT 'pending',
  completed_at TIMESTAMPTZ,
  snoozed_until TIMESTAMPTZ,
  priority SMALLINT NOT NULL DEFAULT 0,
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  deleted_at TIMESTAMPTZ,
  deleted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  CONSTRAINT daily_tasks_title_not_blank CHECK (btrim(title) <> ''),
  CONSTRAINT daily_tasks_completed_status_match CHECK (
    (status = 'completed' AND completed_at IS NOT NULL)
    OR (status <> 'completed')
  ),
  CONSTRAINT daily_tasks_snoozed_status_match CHECK (
    (status = 'snoozed' AND snoozed_until IS NOT NULL)
    OR (status <> 'snoozed')
  ),
  CONSTRAINT daily_tasks_priority_range CHECK (priority BETWEEN 0 AND 5)
);

CREATE INDEX daily_tasks_user_date_status_idx
  ON public.daily_tasks (user_id, task_date, status)
  WHERE deleted_at IS NULL;

CREATE INDEX daily_tasks_routine_id_idx
  ON public.daily_tasks (routine_id)
  WHERE deleted_at IS NULL;

CREATE INDEX daily_tasks_due_at_idx
  ON public.daily_tasks (due_at)
  WHERE deleted_at IS NULL AND status IN ('pending', 'snoozed');

CREATE TRIGGER daily_tasks_set_updated_at
  BEFORE UPDATE ON public.daily_tasks
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER daily_tasks_set_audit_user_ids
  BEFORE INSERT OR UPDATE ON public.daily_tasks
  FOR EACH ROW EXECUTE FUNCTION public.set_audit_user_ids();

CREATE TRIGGER daily_tasks_soft_delete
  BEFORE DELETE ON public.daily_tasks
  FOR EACH ROW EXECUTE FUNCTION public.soft_delete_row();

CREATE OR REPLACE FUNCTION public.owns_routine(p_routine_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.daily_routines dr
    WHERE dr.id = p_routine_id
      AND dr.user_id = auth.uid()
      AND dr.deleted_at IS NULL
  );
$$;
