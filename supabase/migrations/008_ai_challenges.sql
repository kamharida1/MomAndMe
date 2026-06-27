-- Mama & Me — AI conversations, challenges, and challenge progress

-- ---------------------------------------------------------------------------
-- ai_conversations
-- ---------------------------------------------------------------------------

CREATE TABLE public.ai_conversations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  child_id UUID REFERENCES public.children(id) ON DELETE SET NULL,
  title TEXT NOT NULL DEFAULT 'New conversation',
  summary TEXT,
  model TEXT,
  last_message_at TIMESTAMPTZ,
  message_count INT NOT NULL DEFAULT 0,
  is_archived BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  deleted_at TIMESTAMPTZ,
  deleted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  CONSTRAINT ai_conversations_title_not_blank CHECK (btrim(title) <> ''),
  CONSTRAINT ai_conversations_message_count_non_negative CHECK (message_count >= 0)
);

CREATE INDEX ai_conversations_user_updated_idx
  ON public.ai_conversations (user_id, updated_at DESC)
  WHERE deleted_at IS NULL;

CREATE INDEX ai_conversations_child_id_idx
  ON public.ai_conversations (child_id)
  WHERE deleted_at IS NULL;

CREATE TRIGGER ai_conversations_set_updated_at
  BEFORE UPDATE ON public.ai_conversations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER ai_conversations_set_audit_user_ids
  BEFORE INSERT OR UPDATE ON public.ai_conversations
  FOR EACH ROW EXECUTE FUNCTION public.set_audit_user_ids();

CREATE TRIGGER ai_conversations_soft_delete
  BEFORE DELETE ON public.ai_conversations
  FOR EACH ROW EXECUTE FUNCTION public.soft_delete_row();

-- ---------------------------------------------------------------------------
-- ai_messages (messages within a conversation)
-- ---------------------------------------------------------------------------

CREATE TABLE public.ai_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  conversation_id UUID NOT NULL REFERENCES public.ai_conversations(id) ON DELETE CASCADE,
  role public.ai_message_role NOT NULL,
  content TEXT NOT NULL,
  token_count INT,
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  deleted_at TIMESTAMPTZ,
  deleted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  CONSTRAINT ai_messages_content_not_blank CHECK (btrim(content) <> ''),
  CONSTRAINT ai_messages_token_count_non_negative CHECK (
    token_count IS NULL OR token_count >= 0
  )
);

CREATE INDEX ai_messages_conversation_created_idx
  ON public.ai_messages (conversation_id, created_at)
  WHERE deleted_at IS NULL;

CREATE TRIGGER ai_messages_set_updated_at
  BEFORE UPDATE ON public.ai_messages
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER ai_messages_set_audit_user_ids
  BEFORE INSERT OR UPDATE ON public.ai_messages
  FOR EACH ROW EXECUTE FUNCTION public.set_audit_user_ids();

CREATE TRIGGER ai_messages_soft_delete
  BEFORE DELETE ON public.ai_messages
  FOR EACH ROW EXECUTE FUNCTION public.soft_delete_row();

CREATE OR REPLACE FUNCTION public.touch_ai_conversation_on_message()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'INSERT' AND NEW.deleted_at IS NULL THEN
    UPDATE public.ai_conversations
    SET last_message_at = NEW.created_at,
        message_count = message_count + 1,
        updated_at = NOW()
    WHERE id = NEW.conversation_id
      AND deleted_at IS NULL;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER ai_messages_touch_conversation
  AFTER INSERT ON public.ai_messages
  FOR EACH ROW EXECUTE FUNCTION public.touch_ai_conversation_on_message();

-- ---------------------------------------------------------------------------
-- challenges (catalog)
-- ---------------------------------------------------------------------------

CREATE TABLE public.challenges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug TEXT NOT NULL,
  title TEXT NOT NULL,
  description TEXT,
  category public.challenge_category NOT NULL,
  difficulty public.challenge_difficulty NOT NULL DEFAULT 'beginner',
  duration_days INT NOT NULL,
  is_premium BOOLEAN NOT NULL DEFAULT FALSE,
  image_url TEXT,
  daily_tasks JSONB NOT NULL DEFAULT '[]'::JSONB,
  sort_order INT NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  deleted_at TIMESTAMPTZ,
  deleted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  CONSTRAINT challenges_slug_not_blank CHECK (btrim(slug) <> ''),
  CONSTRAINT challenges_title_not_blank CHECK (btrim(title) <> ''),
  CONSTRAINT challenges_duration_positive CHECK (duration_days > 0)
);

CREATE UNIQUE INDEX challenges_slug_active_uidx
  ON public.challenges (slug)
  WHERE deleted_at IS NULL;

CREATE INDEX challenges_category_active_idx
  ON public.challenges (category, is_active)
  WHERE deleted_at IS NULL;

CREATE TRIGGER challenges_set_updated_at
  BEFORE UPDATE ON public.challenges
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER challenges_set_audit_user_ids
  BEFORE INSERT OR UPDATE ON public.challenges
  FOR EACH ROW EXECUTE FUNCTION public.set_audit_user_ids();

CREATE TRIGGER challenges_soft_delete
  BEFORE DELETE ON public.challenges
  FOR EACH ROW EXECUTE FUNCTION public.soft_delete_row();

-- ---------------------------------------------------------------------------
-- challenge_progress (per-user enrollment & progress)
-- ---------------------------------------------------------------------------

CREATE TABLE public.challenge_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  challenge_id UUID NOT NULL REFERENCES public.challenges(id) ON DELETE RESTRICT,
  status public.challenge_progress_status NOT NULL DEFAULT 'active',
  started_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  completed_at TIMESTAMPTZ,
  current_day INT NOT NULL DEFAULT 1,
  streak_days INT NOT NULL DEFAULT 0,
  last_completed_day_at DATE,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  deleted_at TIMESTAMPTZ,
  deleted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  CONSTRAINT challenge_progress_current_day_positive CHECK (current_day > 0),
  CONSTRAINT challenge_progress_streak_non_negative CHECK (streak_days >= 0),
  CONSTRAINT challenge_progress_completed_status_match CHECK (
    (status = 'completed' AND completed_at IS NOT NULL)
    OR (status <> 'completed')
  )
);

CREATE UNIQUE INDEX challenge_progress_user_challenge_active_uidx
  ON public.challenge_progress (user_id, challenge_id)
  WHERE deleted_at IS NULL AND status IN ('active', 'paused');

CREATE INDEX challenge_progress_user_status_idx
  ON public.challenge_progress (user_id, status)
  WHERE deleted_at IS NULL;

-- Link exercise_logs.challenge_id after challenges table exists
ALTER TABLE public.exercise_logs
  ADD CONSTRAINT exercise_logs_challenge_id_fkey
  FOREIGN KEY (challenge_id) REFERENCES public.challenges(id) ON DELETE SET NULL;

CREATE INDEX exercise_logs_challenge_id_idx
  ON public.exercise_logs (challenge_id)
  WHERE deleted_at IS NULL;

CREATE TRIGGER challenge_progress_set_updated_at
  BEFORE UPDATE ON public.challenge_progress
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER challenge_progress_set_audit_user_ids
  BEFORE INSERT OR UPDATE ON public.challenge_progress
  FOR EACH ROW EXECUTE FUNCTION public.set_audit_user_ids();

CREATE TRIGGER challenge_progress_soft_delete
  BEFORE DELETE ON public.challenge_progress
  FOR EACH ROW EXECUTE FUNCTION public.soft_delete_row();

-- ---------------------------------------------------------------------------
-- Backward compatibility for existing app code (coach_sessions / coach_messages)
-- ---------------------------------------------------------------------------

CREATE OR REPLACE VIEW public.coach_sessions AS
SELECT
  id,
  user_id,
  child_id,
  title,
  created_at,
  updated_at
FROM public.ai_conversations
WHERE deleted_at IS NULL;

CREATE OR REPLACE VIEW public.coach_messages AS
SELECT
  id,
  conversation_id AS session_id,
  role::TEXT AS role,
  content,
  created_at
FROM public.ai_messages
WHERE deleted_at IS NULL;

CREATE OR REPLACE FUNCTION public.owns_ai_conversation(p_conversation_id UUID)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.ai_conversations ac
    WHERE ac.id = p_conversation_id
      AND ac.user_id = auth.uid()
      AND ac.deleted_at IS NULL
  );
$$;
