-- Quick fix if migrations fail on prerequisites.
-- Run in Supabase SQL Editor, then retry `npx supabase db push`.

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
