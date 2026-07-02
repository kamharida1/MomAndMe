-- Quick fix if migrations fail on prerequisites.
-- Run in Supabase SQL Editor, then retry `npx supabase db push`.
--
-- If 015 fails with "ai_conversations does not exist", also run:
--   supabase/snippets/fix-ai-conversations-prerequisite.sql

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

DO $enum$ BEGIN
  CREATE TYPE public.notification_type AS ENUM (
    'system', 'reminder', 'milestone', 'vaccination', 'community',
    'subscription', 'coach', 'challenge'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.notification_channel AS ENUM ('in_app', 'push', 'email');
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.challenge_category AS ENUM (
    'postpartum', 'core', 'cardio', 'flexibility', 'pelvic_floor', 'nutrition', 'mindfulness',
    'hydration', 'walking', 'reading', 'family_bonding', 'weight_management'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.challenge_difficulty AS ENUM ('beginner', 'intermediate', 'advanced');
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

-- If 018 fails with "weight_logs does not exist":
CREATE TABLE IF NOT EXISTS public.mothers (
  id UUID PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS public.weight_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  mother_id UUID NOT NULL REFERENCES public.mothers(id) ON DELETE CASCADE,
  logged_at DATE NOT NULL DEFAULT CURRENT_DATE,
  weight_kg NUMERIC(5,2) NOT NULL,
  mood INT,
  sleep_hours NUMERIC(3,1),
  energy_level INT,
  pain_level INT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  CONSTRAINT weight_logs_weight_positive CHECK (weight_kg > 0)
);

CREATE UNIQUE INDEX IF NOT EXISTS weight_logs_mother_date_uidx
  ON public.weight_logs (mother_id, logged_at)
  WHERE deleted_at IS NULL;

-- If 018 fails with "notifications does not exist":
CREATE TABLE IF NOT EXISTS public.notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  type public.notification_type NOT NULL DEFAULT 'system',
  channel public.notification_channel NOT NULL DEFAULT 'in_app',
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  action_url TEXT,
  entity_type TEXT,
  entity_id UUID,
  payload JSONB NOT NULL DEFAULT '{}'::JSONB,
  is_read BOOLEAN NOT NULL DEFAULT FALSE,
  read_at TIMESTAMPTZ,
  sent_at TIMESTAMPTZ,
  scheduled_for TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  CONSTRAINT notifications_title_not_blank CHECK (btrim(title) <> ''),
  CONSTRAINT notifications_body_not_blank CHECK (btrim(body) <> '')
);

CREATE TABLE IF NOT EXISTS public.push_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  token TEXT NOT NULL,
  platform TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE public.push_tokens ADD COLUMN IF NOT EXISTS provider TEXT DEFAULT 'onesignal';
ALTER TABLE public.push_tokens ADD COLUMN IF NOT EXISTS device_id TEXT;
ALTER TABLE public.push_tokens ADD COLUMN IF NOT EXISTS last_seen_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE public.push_tokens ADD COLUMN IF NOT EXISTS updated_at TIMESTAMPTZ DEFAULT NOW();
ALTER TABLE public.push_tokens ADD COLUMN IF NOT EXISTS deleted_at TIMESTAMPTZ;

UPDATE public.push_tokens SET provider = 'onesignal' WHERE provider IS NULL;
UPDATE public.push_tokens SET last_seen_at = COALESCE(last_seen_at, created_at, NOW()) WHERE last_seen_at IS NULL;
UPDATE public.push_tokens SET updated_at = COALESCE(updated_at, created_at, NOW()) WHERE updated_at IS NULL;
