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
DECLARE
  v_role TEXT := NULLIF(current_setting('request.jwt.claim.role', TRUE), '');
  v_trusted_internal BOOLEAN := current_setting('app.trusted_definer_call', TRUE) = 'true';
BEGIN
  IF target_user_id IS NULL THEN
    RAISE EXCEPTION 'target_user_id is required';
  END IF;

  IF v_role IS DISTINCT FROM 'service_role' AND NOT v_trusted_internal THEN
    RAISE EXCEPTION 'Forbidden: apply_super_admin_privileges requires service role';
  END IF;

  PERFORM set_config('app.bypass_profile_guard', 'true', TRUE);

  UPDATE public.profiles
  SET
    is_super_admin = TRUE,
    onboarding_completed = TRUE,
    subscription_tier = 'family',
    full_name = COALESCE(NULLIF(btrim(full_name), ''), 'Super Admin'),
    updated_at = NOW()
  WHERE id = target_user_id;

  PERFORM set_config('app.bypass_profile_guard', 'false', TRUE);
END;
$$;

REVOKE EXECUTE ON FUNCTION public.apply_super_admin_privileges(UUID) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.apply_super_admin_privileges(UUID) FROM anon;
REVOKE EXECUTE ON FUNCTION public.apply_super_admin_privileges(UUID) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.apply_super_admin_privileges(UUID) TO service_role;

-- Promote an existing user by UUID (replace before running):
-- SELECT public.apply_super_admin_privileges('00000000-0000-0000-0000-000000000000'::uuid);
