-- Mama & Me — Children

CREATE TABLE public.children (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  mother_id UUID REFERENCES public.mothers(id) ON DELETE SET NULL,
  name TEXT NOT NULL,
  birth_date DATE NOT NULL,
  gender public.gender_type,
  avatar_url TEXT,
  birth_weight_kg NUMERIC(5,2),
  birth_height_cm NUMERIC(5,1),
  birth_head_circumference_cm NUMERIC(4,1),
  notes TEXT,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  deleted_at TIMESTAMPTZ,
  deleted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  CONSTRAINT children_name_not_blank CHECK (btrim(name) <> ''),
  CONSTRAINT children_birth_date_not_future CHECK (birth_date <= CURRENT_DATE),
  CONSTRAINT children_birth_weight_positive CHECK (
    birth_weight_kg IS NULL OR birth_weight_kg > 0
  ),
  CONSTRAINT children_birth_height_positive CHECK (
    birth_height_cm IS NULL OR birth_height_cm > 0
  ),
  CONSTRAINT children_birth_head_positive CHECK (
    birth_head_circumference_cm IS NULL OR birth_head_circumference_cm > 0
  )
);

CREATE INDEX children_user_id_idx
  ON public.children (user_id)
  WHERE deleted_at IS NULL;

CREATE INDEX children_mother_id_idx
  ON public.children (mother_id)
  WHERE deleted_at IS NULL;

CREATE INDEX children_birth_date_idx
  ON public.children (birth_date)
  WHERE deleted_at IS NULL;

CREATE INDEX children_active_user_idx
  ON public.children (user_id, is_active)
  WHERE deleted_at IS NULL AND is_active = TRUE;

CREATE TRIGGER children_set_updated_at
  BEFORE UPDATE ON public.children
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER children_set_audit_user_ids
  BEFORE INSERT OR UPDATE ON public.children
  FOR EACH ROW EXECUTE FUNCTION public.set_audit_user_ids();

CREATE TRIGGER children_soft_delete
  BEFORE DELETE ON public.children
  FOR EACH ROW EXECUTE FUNCTION public.soft_delete_row();

-- Keep mother_id aligned with profile when not explicitly set
CREATE OR REPLACE FUNCTION public.set_child_mother_id()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  IF NEW.mother_id IS NULL THEN
    NEW.mother_id := NEW.user_id;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER children_set_mother_id
  BEFORE INSERT ON public.children
  FOR EACH ROW EXECUTE FUNCTION public.set_child_mother_id();

CREATE OR REPLACE FUNCTION public.is_child_owner(p_child_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.children c
    WHERE c.id = p_child_id
      AND c.user_id = auth.uid()
      AND c.deleted_at IS NULL
  );
$$;
