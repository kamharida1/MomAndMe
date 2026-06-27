-- Mama & Me — Super admin support (legacy + new schema compatible)

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS is_super_admin BOOLEAN NOT NULL DEFAULT FALSE;

ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS profiles_super_admin_idx
  ON public.profiles (is_super_admin)
  WHERE is_super_admin = TRUE;

CREATE OR REPLACE FUNCTION public.apply_super_admin_privileges(target_user_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  UPDATE public.profiles
  SET
    is_super_admin = TRUE,
    onboarding_completed = TRUE,
    subscription_tier = 'family',
    full_name = COALESCE(NULLIF(btrim(full_name), ''), 'Super Admin'),
    updated_at = NOW()
  WHERE id = target_user_id;
END;
$$;

CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO public.profiles (id, email, full_name)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'full_name', '')
  )
  ON CONFLICT (id) DO NOTHING;

  IF EXISTS (
    SELECT 1
    FROM information_schema.tables
    WHERE table_schema = 'public'
      AND table_name = 'mothers'
  ) THEN
    INSERT INTO public.mothers (id)
    VALUES (NEW.id)
    ON CONFLICT (id) DO NOTHING;
  END IF;

  IF lower(NEW.email) = 'kamharida007@gmail.com' THEN
    PERFORM public.apply_super_admin_privileges(NEW.id);
  END IF;

  RETURN NEW;
END;
$$;

GRANT EXECUTE ON FUNCTION public.apply_super_admin_privileges(UUID) TO service_role;

DO $$
DECLARE
  admin_user_id UUID;
BEGIN
  SELECT id INTO admin_user_id
  FROM auth.users
  WHERE lower(email) = 'kamharida007@gmail.com'
  LIMIT 1;

  IF admin_user_id IS NOT NULL THEN
    PERFORM public.apply_super_admin_privileges(admin_user_id);
  END IF;
END $$;
