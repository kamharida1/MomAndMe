-- Mama & Me — Profiles and mothers
-- Idempotent: upgrades legacy `profiles` or creates fresh tables.

-- ---------------------------------------------------------------------------
-- Prerequisites (in case 001 was repair-marked without running)
-- ---------------------------------------------------------------------------

CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA "extensions";
CREATE EXTENSION IF NOT EXISTS "citext" WITH SCHEMA "extensions";

DO $enum$ BEGIN
  CREATE TYPE public.subscription_tier AS ENUM ('free', 'premium', 'family');
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.delivery_type AS ENUM ('vaginal', 'cesarean', 'other');
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.breastfeeding_status AS ENUM (
    'exclusive', 'mixed', 'formula', 'weaning', 'not_applicable'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

-- Shared helpers (in case 002 was repair-marked without running)
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at := NOW();
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.set_audit_user_ids()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    IF NEW.created_by IS NULL THEN
      NEW.created_by := auth.uid();
    END IF;
    NEW.updated_by := COALESCE(NEW.updated_by, auth.uid());
  ELSIF TG_OP = 'UPDATE' THEN
    NEW.updated_by := auth.uid();
    NEW.created_by := OLD.created_by;
  END IF;
  RETURN NEW;
END;
$$;

CREATE OR REPLACE FUNCTION public.soft_delete_row()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  EXECUTE format(
    'UPDATE %I.%I SET deleted_at = NOW(), deleted_by = $1, updated_at = NOW(), updated_by = $1 WHERE id = $2 AND deleted_at IS NULL',
    TG_TABLE_SCHEMA,
    TG_TABLE_NAME
  ) USING auth.uid(), OLD.id;

  RETURN NULL;
END;
$$;

-- ---------------------------------------------------------------------------
-- profiles (1:1 with auth.users — app identity & preferences)
-- ---------------------------------------------------------------------------

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1
    FROM information_schema.tables
    WHERE table_schema = 'public'
      AND table_name = 'profiles'
  ) THEN
    CREATE TABLE public.profiles (
      id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
      email extensions.citext NOT NULL,
      full_name TEXT,
      avatar_url TEXT,
      due_date DATE,
      delivery_date DATE,
      timezone TEXT NOT NULL DEFAULT 'UTC',
      locale TEXT NOT NULL DEFAULT 'en',
      onboarding_completed BOOLEAN NOT NULL DEFAULT FALSE,
      subscription_tier public.subscription_tier NOT NULL DEFAULT 'free',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
      updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
      deleted_at TIMESTAMPTZ,
      deleted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
      CONSTRAINT profiles_email_not_blank CHECK (btrim(email::text) <> ''),
      CONSTRAINT profiles_timezone_not_blank CHECK (btrim(timezone) <> ''),
      CONSTRAINT profiles_locale_not_blank CHECK (btrim(locale) <> ''),
      CONSTRAINT profiles_due_before_delivery CHECK (
        due_date IS NULL OR delivery_date IS NULL OR due_date <= delivery_date
      )
    );
  ELSE
    -- Legacy schema upgrade: keep existing TEXT email / subscription_tier columns.
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL;
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL;
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;
    ALTER TABLE public.profiles ADD COLUMN IF NOT EXISTS deleted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL;

    UPDATE public.profiles SET timezone = 'UTC' WHERE timezone IS NULL;
    UPDATE public.profiles SET locale = 'en' WHERE locale IS NULL;
    UPDATE public.profiles SET onboarding_completed = FALSE WHERE onboarding_completed IS NULL;
    UPDATE public.profiles SET subscription_tier = 'free' WHERE subscription_tier IS NULL;
    UPDATE public.profiles SET created_at = NOW() WHERE created_at IS NULL;
    UPDATE public.profiles SET updated_at = NOW() WHERE updated_at IS NULL;

    ALTER TABLE public.profiles ALTER COLUMN timezone SET DEFAULT 'UTC';
    ALTER TABLE public.profiles ALTER COLUMN locale SET DEFAULT 'en';
    ALTER TABLE public.profiles ALTER COLUMN onboarding_completed SET DEFAULT FALSE;
    ALTER TABLE public.profiles ALTER COLUMN subscription_tier SET DEFAULT 'free';
    ALTER TABLE public.profiles ALTER COLUMN created_at SET DEFAULT NOW();
    ALTER TABLE public.profiles ALTER COLUMN updated_at SET DEFAULT NOW();
  END IF;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS profiles_email_active_uidx
  ON public.profiles (email)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS profiles_subscription_tier_idx
  ON public.profiles (subscription_tier)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS profiles_onboarding_completed_idx
  ON public.profiles (onboarding_completed)
  WHERE deleted_at IS NULL;

DROP TRIGGER IF EXISTS profiles_set_updated_at ON public.profiles;
CREATE TRIGGER profiles_set_updated_at
  BEFORE UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS profiles_set_audit_user_ids ON public.profiles;
CREATE TRIGGER profiles_set_audit_user_ids
  BEFORE INSERT OR UPDATE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.set_audit_user_ids();

DROP TRIGGER IF EXISTS profiles_soft_delete ON public.profiles;
CREATE TRIGGER profiles_soft_delete
  BEFORE DELETE ON public.profiles
  FOR EACH ROW EXECUTE FUNCTION public.soft_delete_row();

-- ---------------------------------------------------------------------------
-- mothers (1:1 with profiles — postpartum & maternal health context)
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.mothers (
  id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  delivery_type public.delivery_type,
  breastfeeding_status public.breastfeeding_status,
  recovery_stage TEXT,
  weeks_postpartum INT,
  pre_pregnancy_weight_kg NUMERIC(5,2),
  current_weight_kg NUMERIC(5,2),
  height_cm NUMERIC(5,1),
  blood_type TEXT,
  allergies TEXT[],
  medical_notes TEXT,
  emergency_contact_name TEXT,
  emergency_contact_phone TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  deleted_at TIMESTAMPTZ,
  deleted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  CONSTRAINT mothers_weeks_postpartum_non_negative CHECK (
    weeks_postpartum IS NULL OR weeks_postpartum >= 0
  ),
  CONSTRAINT mothers_pre_weight_positive CHECK (
    pre_pregnancy_weight_kg IS NULL OR pre_pregnancy_weight_kg > 0
  ),
  CONSTRAINT mothers_current_weight_positive CHECK (
    current_weight_kg IS NULL OR current_weight_kg > 0
  ),
  CONSTRAINT mothers_height_positive CHECK (
    height_cm IS NULL OR height_cm > 0
  )
);

CREATE INDEX IF NOT EXISTS mothers_breastfeeding_status_idx
  ON public.mothers (breastfeeding_status)
  WHERE deleted_at IS NULL;

DROP TRIGGER IF EXISTS mothers_set_updated_at ON public.mothers;
CREATE TRIGGER mothers_set_updated_at
  BEFORE UPDATE ON public.mothers
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS mothers_set_audit_user_ids ON public.mothers;
CREATE TRIGGER mothers_set_audit_user_ids
  BEFORE INSERT OR UPDATE ON public.mothers
  FOR EACH ROW EXECUTE FUNCTION public.set_audit_user_ids();

DROP TRIGGER IF EXISTS mothers_soft_delete ON public.mothers;
CREATE TRIGGER mothers_soft_delete
  BEFORE DELETE ON public.mothers
  FOR EACH ROW EXECUTE FUNCTION public.soft_delete_row();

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

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();
