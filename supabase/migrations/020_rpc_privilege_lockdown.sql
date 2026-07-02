-- Mama & Me — C2: Lock down privileged RPCs
-- apply_super_admin_privileges is service-role only (not callable by app users).

-- ---------------------------------------------------------------------------
-- apply_super_admin_privileges — caller authorization
-- ---------------------------------------------------------------------------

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

-- ---------------------------------------------------------------------------
-- handle_new_user — internal promotion path for trusted signup hook only
-- ---------------------------------------------------------------------------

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

  -- Legacy bootstrap email (removed in C5). Uses trusted internal flag, not user JWT.
  IF lower(NEW.email) = 'kamharida007@gmail.com' THEN
    PERFORM set_config('app.trusted_definer_call', 'true', TRUE);
    PERFORM public.apply_super_admin_privileges(NEW.id);
    PERFORM set_config('app.trusted_definer_call', 'false', TRUE);
  END IF;

  RETURN NEW;
END;
$$;
