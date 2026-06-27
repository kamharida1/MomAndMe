-- Mama & Me — Milestones, vaccinations, growth records

-- ---------------------------------------------------------------------------
-- milestones (catalog definitions + per-child milestone tracking)
-- child_id NULL  => system catalog template
-- child_id SET   => child-specific milestone instance / progress
-- ---------------------------------------------------------------------------

CREATE TABLE public.milestones (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID REFERENCES public.children(id) ON DELETE CASCADE,
  catalog_code TEXT,
  title TEXT NOT NULL,
  description TEXT,
  life_stage TEXT,
  category public.milestone_category NOT NULL DEFAULT 'other',
  age_range_start_months INT,
  age_range_end_months INT,
  status public.milestone_status NOT NULL DEFAULT 'pending',
  target_date DATE,
  achieved_at TIMESTAMPTZ,
  notes TEXT,
  photo_url TEXT,
  is_template BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  deleted_at TIMESTAMPTZ,
  deleted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  CONSTRAINT milestones_title_not_blank CHECK (btrim(title) <> ''),
  CONSTRAINT milestones_template_or_child CHECK (
    (is_template = TRUE AND child_id IS NULL)
    OR (is_template = FALSE AND child_id IS NOT NULL)
  ),
  CONSTRAINT milestones_age_range_valid CHECK (
    age_range_start_months IS NULL
    OR age_range_end_months IS NULL
    OR age_range_start_months <= age_range_end_months
  ),
  CONSTRAINT milestones_achieved_requires_timestamp CHECK (
    status <> 'achieved' OR achieved_at IS NOT NULL
  )
);

CREATE UNIQUE INDEX milestones_catalog_code_template_uidx
  ON public.milestones (catalog_code)
  WHERE deleted_at IS NULL AND is_template = TRUE AND catalog_code IS NOT NULL;

CREATE UNIQUE INDEX milestones_child_catalog_uidx
  ON public.milestones (child_id, catalog_code)
  WHERE deleted_at IS NULL
    AND child_id IS NOT NULL
    AND catalog_code IS NOT NULL;

CREATE INDEX milestones_child_status_idx
  ON public.milestones (child_id, status)
  WHERE deleted_at IS NULL AND child_id IS NOT NULL;

CREATE INDEX milestones_template_life_stage_idx
  ON public.milestones (life_stage, category)
  WHERE deleted_at IS NULL AND is_template = TRUE;

CREATE INDEX milestones_target_date_idx
  ON public.milestones (target_date)
  WHERE deleted_at IS NULL AND status IN ('pending', 'in_progress');

CREATE TRIGGER milestones_set_updated_at
  BEFORE UPDATE ON public.milestones
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER milestones_set_audit_user_ids
  BEFORE INSERT OR UPDATE ON public.milestones
  FOR EACH ROW EXECUTE FUNCTION public.set_audit_user_ids();

CREATE TRIGGER milestones_soft_delete
  BEFORE DELETE ON public.milestones
  FOR EACH ROW EXECUTE FUNCTION public.soft_delete_row();

-- ---------------------------------------------------------------------------
-- vaccinations
-- ---------------------------------------------------------------------------

CREATE TABLE public.vaccinations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
  vaccine_code TEXT,
  vaccine_name TEXT NOT NULL,
  scheduled_date DATE NOT NULL,
  administered_date DATE,
  dose_number INT NOT NULL DEFAULT 1,
  provider TEXT,
  lot_number TEXT,
  site TEXT,
  notes TEXT,
  reminder_sent BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  deleted_at TIMESTAMPTZ,
  deleted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  CONSTRAINT vaccinations_name_not_blank CHECK (btrim(vaccine_name) <> ''),
  CONSTRAINT vaccinations_dose_positive CHECK (dose_number > 0),
  CONSTRAINT vaccinations_administered_after_scheduled CHECK (
    administered_date IS NULL OR administered_date >= scheduled_date
  )
);

CREATE INDEX vaccinations_child_id_idx
  ON public.vaccinations (child_id)
  WHERE deleted_at IS NULL;

CREATE INDEX vaccinations_scheduled_pending_idx
  ON public.vaccinations (scheduled_date)
  WHERE deleted_at IS NULL AND administered_date IS NULL;

CREATE INDEX vaccinations_child_dose_uidx
  ON public.vaccinations (child_id, vaccine_name, dose_number)
  WHERE deleted_at IS NULL;

CREATE TRIGGER vaccinations_set_updated_at
  BEFORE UPDATE ON public.vaccinations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER vaccinations_set_audit_user_ids
  BEFORE INSERT OR UPDATE ON public.vaccinations
  FOR EACH ROW EXECUTE FUNCTION public.set_audit_user_ids();

CREATE TRIGGER vaccinations_soft_delete
  BEFORE DELETE ON public.vaccinations
  FOR EACH ROW EXECUTE FUNCTION public.soft_delete_row();

-- ---------------------------------------------------------------------------
-- growth_records
-- ---------------------------------------------------------------------------

CREATE TABLE public.growth_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  child_id UUID NOT NULL REFERENCES public.children(id) ON DELETE CASCADE,
  recorded_at DATE NOT NULL DEFAULT CURRENT_DATE,
  weight_kg NUMERIC(5,2),
  height_cm NUMERIC(5,1),
  head_circumference_cm NUMERIC(4,1),
  weight_percentile NUMERIC(5,2),
  height_percentile NUMERIC(5,2),
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  deleted_at TIMESTAMPTZ,
  deleted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  CONSTRAINT growth_recorded_not_future CHECK (recorded_at <= CURRENT_DATE),
  CONSTRAINT growth_weight_positive CHECK (weight_kg IS NULL OR weight_kg > 0),
  CONSTRAINT growth_height_positive CHECK (height_cm IS NULL OR height_cm > 0),
  CONSTRAINT growth_head_positive CHECK (
    head_circumference_cm IS NULL OR head_circumference_cm > 0
  ),
  CONSTRAINT growth_at_least_one_measurement CHECK (
    weight_kg IS NOT NULL
    OR height_cm IS NOT NULL
    OR head_circumference_cm IS NOT NULL
  ),
  CONSTRAINT growth_percentile_range CHECK (
    (weight_percentile IS NULL OR (weight_percentile >= 0 AND weight_percentile <= 100))
    AND (height_percentile IS NULL OR (height_percentile >= 0 AND height_percentile <= 100))
  )
);

CREATE INDEX growth_records_child_recorded_idx
  ON public.growth_records (child_id, recorded_at DESC)
  WHERE deleted_at IS NULL;

CREATE UNIQUE INDEX growth_records_child_date_uidx
  ON public.growth_records (child_id, recorded_at)
  WHERE deleted_at IS NULL;

CREATE TRIGGER growth_records_set_updated_at
  BEFORE UPDATE ON public.growth_records
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER growth_records_set_audit_user_ids
  BEFORE INSERT OR UPDATE ON public.growth_records
  FOR EACH ROW EXECUTE FUNCTION public.set_audit_user_ids();

CREATE TRIGGER growth_records_soft_delete
  BEFORE DELETE ON public.growth_records
  FOR EACH ROW EXECUTE FUNCTION public.soft_delete_row();
