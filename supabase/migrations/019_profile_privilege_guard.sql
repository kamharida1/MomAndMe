-- Mama & Me — C1: Block profile privilege escalation
-- Prevents authenticated users from self-granting admin or subscription tier.

-- ---------------------------------------------------------------------------
-- BEFORE UPDATE guard on profiles
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.guard_profiles_privileged_columns()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_role TEXT := NULLIF(current_setting('request.jwt.claim.role', TRUE), '');
  v_bypass BOOLEAN := current_setting('app.bypass_profile_guard', TRUE) = 'true';
BEGIN
  IF v_bypass OR v_role = 'service_role' THEN
    RETURN NEW;
  END IF;

  IF NEW.is_super_admin IS DISTINCT FROM OLD.is_super_admin THEN
    NEW.is_super_admin := OLD.is_super_admin;
  END IF;

  IF NEW.subscription_tier IS DISTINCT FROM OLD.subscription_tier THEN
    NEW.subscription_tier := OLD.subscription_tier;
  END IF;

  IF NEW.email IS DISTINCT FROM OLD.email THEN
    NEW.email := OLD.email;
  END IF;

  IF NEW.deleted_at IS DISTINCT FROM OLD.deleted_at
     OR NEW.deleted_by IS DISTINCT FROM OLD.deleted_by THEN
    NEW.deleted_at := OLD.deleted_at;
    NEW.deleted_by := OLD.deleted_by;
  END IF;

  IF NEW.created_by IS DISTINCT FROM OLD.created_by
     OR NEW.updated_by IS DISTINCT FROM OLD.updated_by THEN
    NEW.created_by := OLD.created_by;
    NEW.updated_by := OLD.updated_by;
  END IF;

  -- Users may only complete onboarding once on their own profile.
  IF NEW.onboarding_completed IS DISTINCT FROM OLD.onboarding_completed THEN
    IF NOT (
      NEW.onboarding_completed = TRUE
      AND OLD.onboarding_completed = FALSE
      AND NEW.id = auth.uid()
    ) THEN
      NEW.onboarding_completed := OLD.onboarding_completed;
    END IF;
  END IF;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS profiles_guard_privileged_columns ON public.profiles;
CREATE TRIGGER profiles_guard_privileged_columns
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.guard_profiles_privileged_columns();

-- ---------------------------------------------------------------------------
-- Trusted writers must opt in to bypass the guard
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.apply_super_admin_privileges(target_user_id UUID)
RETURNS VOID
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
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

CREATE OR REPLACE FUNCTION public.sync_profile_subscription_tier()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP IN ('INSERT', 'UPDATE')
     AND NEW.deleted_at IS NULL
     AND NEW.status IN ('trialing', 'active', 'grace_period') THEN
    PERFORM set_config('app.bypass_profile_guard', 'true', TRUE);

    UPDATE public.profiles
    SET subscription_tier = NEW.tier,
        updated_at = NOW()
    WHERE id = NEW.user_id
      AND deleted_at IS NULL;

    PERFORM set_config('app.bypass_profile_guard', 'false', TRUE);
  END IF;

  RETURN NEW;
END;
$$;

-- ---------------------------------------------------------------------------
-- Explicit onboarding completion RPC (optional; trigger also allows false→true)
-- ---------------------------------------------------------------------------

CREATE OR REPLACE FUNCTION public.complete_user_onboarding()
RETURNS public.profiles
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_profile public.profiles%ROWTYPE;
BEGIN
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  UPDATE public.profiles
  SET onboarding_completed = TRUE,
      updated_at = NOW()
  WHERE id = v_user_id
    AND deleted_at IS NULL
  RETURNING * INTO v_profile;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Profile not found';
  END IF;

  RETURN v_profile;
END;
$$;

GRANT EXECUTE ON FUNCTION public.complete_user_onboarding() TO authenticated;
