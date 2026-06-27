-- Run in Supabase Dashboard → SQL Editor if `db push` cannot be used.
-- Safe on the legacy schema (profiles table already exists).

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
