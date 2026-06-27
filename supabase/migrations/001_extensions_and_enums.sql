-- Mama & Me — Extensions, enums, and shared types
-- PostgreSQL / Supabase
-- Idempotent: safe on fresh databases and legacy projects.

CREATE EXTENSION IF NOT EXISTS "pgcrypto" WITH SCHEMA "extensions";
CREATE EXTENSION IF NOT EXISTS "citext" WITH SCHEMA "extensions";

-- ---------------------------------------------------------------------------
-- Enums
-- ---------------------------------------------------------------------------

DO $enum$ BEGIN
  CREATE TYPE public.subscription_tier AS ENUM ('free', 'premium', 'family');
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.subscription_status AS ENUM (
    'trialing', 'active', 'grace_period', 'paused', 'cancelled', 'expired'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.gender_type AS ENUM ('male', 'female', 'other', 'prefer_not_to_say');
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
  CREATE TYPE public.milestone_category AS ENUM (
    'motor', 'cognitive', 'language', 'social', 'feeding', 'other'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.milestone_status AS ENUM ('pending', 'in_progress', 'achieved', 'skipped');
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.feeding_type AS ENUM (
    'breast_left', 'breast_right', 'breast_both', 'bottle', 'solid', 'other'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.sleep_quality AS ENUM ('poor', 'fair', 'good', 'excellent');
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.exercise_intensity AS ENUM ('light', 'moderate', 'vigorous');
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.routine_type AS ENUM (
    'feeding', 'sleep', 'bath', 'play', 'exercise', 'self_care', 'custom'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.task_status AS ENUM ('pending', 'completed', 'skipped', 'snoozed');
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.ai_message_role AS ENUM ('user', 'assistant', 'system');
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.challenge_category AS ENUM (
    'postpartum', 'core', 'cardio', 'flexibility', 'pelvic_floor', 'nutrition', 'mindfulness'
  );
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.challenge_difficulty AS ENUM ('beginner', 'intermediate', 'advanced');
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.challenge_progress_status AS ENUM ('active', 'completed', 'abandoned', 'paused');
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

DO $enum$ BEGIN
  CREATE TYPE public.community_category AS ENUM (
    'general', 'newborn', 'toddler', 'health', 'nutrition', 'mental_health'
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
