-- Mama & Me — AI Coach P1–P3: memory, briefings, usage logs, session modes

-- ---------------------------------------------------------------------------
-- Prerequisite: ai_conversations / ai_messages (if 008 was not applied)
-- ---------------------------------------------------------------------------

DO $enum$ BEGIN
  CREATE TYPE public.ai_message_role AS ENUM ('user', 'assistant', 'system');
EXCEPTION WHEN duplicate_object THEN NULL;
END $enum$;

CREATE TABLE IF NOT EXISTS public.ai_conversations (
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
  deleted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS ai_conversations_user_updated_idx
  ON public.ai_conversations (user_id, updated_at DESC)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS ai_conversations_child_id_idx
  ON public.ai_conversations (child_id)
  WHERE deleted_at IS NULL;

DROP TRIGGER IF EXISTS ai_conversations_set_updated_at ON public.ai_conversations;
CREATE TRIGGER ai_conversations_set_updated_at
  BEFORE UPDATE ON public.ai_conversations
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS ai_conversations_set_audit_user_ids ON public.ai_conversations;
CREATE TRIGGER ai_conversations_set_audit_user_ids
  BEFORE INSERT OR UPDATE ON public.ai_conversations
  FOR EACH ROW EXECUTE FUNCTION public.set_audit_user_ids();

DROP TRIGGER IF EXISTS ai_conversations_soft_delete ON public.ai_conversations;
CREATE TRIGGER ai_conversations_soft_delete
  BEFORE DELETE ON public.ai_conversations
  FOR EACH ROW EXECUTE FUNCTION public.soft_delete_row();

CREATE TABLE IF NOT EXISTS public.ai_messages (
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
  deleted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS ai_messages_conversation_created_idx
  ON public.ai_messages (conversation_id, created_at)
  WHERE deleted_at IS NULL;

DROP TRIGGER IF EXISTS ai_messages_set_updated_at ON public.ai_messages;
CREATE TRIGGER ai_messages_set_updated_at
  BEFORE UPDATE ON public.ai_messages
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

DROP TRIGGER IF EXISTS ai_messages_set_audit_user_ids ON public.ai_messages;
CREATE TRIGGER ai_messages_set_audit_user_ids
  BEFORE INSERT OR UPDATE ON public.ai_messages
  FOR EACH ROW EXECUTE FUNCTION public.set_audit_user_ids();

DROP TRIGGER IF EXISTS ai_messages_soft_delete ON public.ai_messages;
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

DROP TRIGGER IF EXISTS ai_messages_touch_conversation ON public.ai_messages;
CREATE TRIGGER ai_messages_touch_conversation
  AFTER INSERT ON public.ai_messages
  FOR EACH ROW EXECUTE FUNCTION public.touch_ai_conversation_on_message();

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

ALTER TABLE public.ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_messages ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS ai_conversations_all ON public.ai_conversations;
CREATE POLICY ai_conversations_all
  ON public.ai_conversations FOR ALL
  USING (auth.uid() = user_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS ai_messages_select ON public.ai_messages;
CREATE POLICY ai_messages_select
  ON public.ai_messages FOR SELECT
  USING (public.owns_ai_conversation(conversation_id) AND deleted_at IS NULL);

DROP POLICY IF EXISTS ai_messages_insert ON public.ai_messages;
CREATE POLICY ai_messages_insert
  ON public.ai_messages FOR INSERT
  WITH CHECK (public.owns_ai_conversation(conversation_id));

DROP POLICY IF EXISTS ai_messages_update ON public.ai_messages;
CREATE POLICY ai_messages_update
  ON public.ai_messages FOR UPDATE
  USING (public.owns_ai_conversation(conversation_id) AND deleted_at IS NULL)
  WITH CHECK (public.owns_ai_conversation(conversation_id));

DROP POLICY IF EXISTS ai_messages_delete ON public.ai_messages;
CREATE POLICY ai_messages_delete
  ON public.ai_messages FOR DELETE
  USING (public.owns_ai_conversation(conversation_id) AND deleted_at IS NULL);

-- ---------------------------------------------------------------------------
-- ai_conversations: per-session coach config
-- ---------------------------------------------------------------------------

ALTER TABLE public.ai_conversations
  ADD COLUMN IF NOT EXISTS coach_tone TEXT NOT NULL DEFAULT 'warm',
  ADD COLUMN IF NOT EXISTS coach_mode TEXT NOT NULL DEFAULT 'default';

ALTER TABLE public.ai_conversations
  DROP CONSTRAINT IF EXISTS ai_conversations_coach_tone_valid;

ALTER TABLE public.ai_conversations
  ADD CONSTRAINT ai_conversations_coach_tone_valid CHECK (
    coach_tone IN ('warm', 'concise', 'clinical')
  );

ALTER TABLE public.ai_conversations
  DROP CONSTRAINT IF EXISTS ai_conversations_coach_mode_valid;

ALTER TABLE public.ai_conversations
  ADD CONSTRAINT ai_conversations_coach_mode_valid CHECK (
    coach_mode IN ('default', 'teen_roleplay', 'milestone_deepdive')
  );

-- ---------------------------------------------------------------------------
-- coach_user_memory — long-term facts extracted from conversations
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.coach_user_memory (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  child_id UUID REFERENCES public.children(id) ON DELETE CASCADE,
  fact_key TEXT NOT NULL,
  fact_value TEXT NOT NULL,
  source TEXT NOT NULL DEFAULT 'conversation',
  confidence NUMERIC(4, 3) NOT NULL DEFAULT 0.800,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  deleted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  CONSTRAINT coach_user_memory_fact_key_not_blank CHECK (btrim(fact_key) <> ''),
  CONSTRAINT coach_user_memory_fact_value_not_blank CHECK (btrim(fact_value) <> ''),
  CONSTRAINT coach_user_memory_confidence_range CHECK (
    confidence >= 0 AND confidence <= 1
  )
);

CREATE INDEX IF NOT EXISTS coach_user_memory_user_idx
  ON public.coach_user_memory (user_id, updated_at DESC)
  WHERE deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS coach_user_memory_child_idx
  ON public.coach_user_memory (child_id)
  WHERE deleted_at IS NULL AND child_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS coach_user_memory_user_child_key_uidx
  ON public.coach_user_memory (user_id, COALESCE(child_id, '00000000-0000-0000-0000-000000000000'::uuid), fact_key)
  WHERE deleted_at IS NULL;

DROP TRIGGER IF EXISTS coach_user_memory_set_updated_at ON public.coach_user_memory;
CREATE TRIGGER coach_user_memory_set_updated_at
  BEFORE UPDATE ON public.coach_user_memory
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

-- ---------------------------------------------------------------------------
-- coach_daily_briefings — one proactive tip per user/child/day
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.coach_daily_briefings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  child_id UUID REFERENCES public.children(id) ON DELETE SET NULL,
  briefing_date DATE NOT NULL DEFAULT CURRENT_DATE,
  tip TEXT NOT NULL,
  encouragement TEXT NOT NULL,
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT coach_daily_briefings_tip_not_blank CHECK (btrim(tip) <> ''),
  CONSTRAINT coach_daily_briefings_encouragement_not_blank CHECK (btrim(encouragement) <> '')
);

CREATE UNIQUE INDEX IF NOT EXISTS coach_daily_briefings_user_child_date_uidx
  ON public.coach_daily_briefings (
    user_id,
    COALESCE(child_id, '00000000-0000-0000-0000-000000000000'::uuid),
    briefing_date
  );

CREATE INDEX IF NOT EXISTS coach_daily_briefings_user_date_idx
  ON public.coach_daily_briefings (user_id, briefing_date DESC);

-- ---------------------------------------------------------------------------
-- ai_coach_usage_logs — token & model audit trail
-- ---------------------------------------------------------------------------

CREATE TABLE IF NOT EXISTS public.ai_coach_usage_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  conversation_id UUID REFERENCES public.ai_conversations(id) ON DELETE SET NULL,
  message_id UUID REFERENCES public.ai_messages(id) ON DELETE SET NULL,
  model TEXT NOT NULL,
  prompt_tokens INT,
  completion_tokens INT,
  total_tokens INT,
  intent TEXT,
  coach_mode TEXT,
  streamed BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  CONSTRAINT ai_coach_usage_tokens_non_negative CHECK (
    (prompt_tokens IS NULL OR prompt_tokens >= 0)
    AND (completion_tokens IS NULL OR completion_tokens >= 0)
    AND (total_tokens IS NULL OR total_tokens >= 0)
  )
);

CREATE INDEX IF NOT EXISTS ai_coach_usage_logs_user_created_idx
  ON public.ai_coach_usage_logs (user_id, created_at DESC);

-- ---------------------------------------------------------------------------
-- RLS
-- ---------------------------------------------------------------------------

ALTER TABLE public.coach_user_memory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.coach_daily_briefings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_coach_usage_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS coach_user_memory_all ON public.coach_user_memory;
CREATE POLICY coach_user_memory_all
  ON public.coach_user_memory FOR ALL
  USING (auth.uid() = user_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS coach_daily_briefings_select ON public.coach_daily_briefings;
CREATE POLICY coach_daily_briefings_select
  ON public.coach_daily_briefings FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS coach_daily_briefings_insert ON public.coach_daily_briefings;
CREATE POLICY coach_daily_briefings_insert
  ON public.coach_daily_briefings FOR INSERT
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS ai_coach_usage_logs_select ON public.ai_coach_usage_logs;
CREATE POLICY ai_coach_usage_logs_select
  ON public.ai_coach_usage_logs FOR SELECT
  USING (auth.uid() = user_id);

DROP POLICY IF EXISTS ai_coach_usage_logs_insert ON public.ai_coach_usage_logs;
CREATE POLICY ai_coach_usage_logs_insert
  ON public.ai_coach_usage_logs FOR INSERT
  WITH CHECK (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- Refresh coach_sessions view with coach_tone / coach_mode
-- (Skip if legacy coach_sessions base table still exists)
-- ---------------------------------------------------------------------------

DO $coach_view$
BEGIN
  IF EXISTS (
    SELECT 1
    FROM pg_class c
    JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public'
      AND c.relname = 'coach_sessions'
      AND c.relkind = 'r'
  ) THEN
    ALTER TABLE public.coach_sessions
      ADD COLUMN IF NOT EXISTS coach_tone TEXT NOT NULL DEFAULT 'warm',
      ADD COLUMN IF NOT EXISTS coach_mode TEXT NOT NULL DEFAULT 'default';
  ELSE
    EXECUTE $view$
      CREATE OR REPLACE VIEW public.coach_sessions AS
      SELECT
        id,
        user_id,
        child_id,
        title,
        coach_tone,
        coach_mode,
        created_at,
        updated_at
      FROM public.ai_conversations
      WHERE deleted_at IS NULL
    $view$;

    EXECUTE $view$
      CREATE OR REPLACE VIEW public.coach_messages AS
      SELECT
        id,
        conversation_id AS session_id,
        role::TEXT AS role,
        content,
        created_at
      FROM public.ai_messages
      WHERE deleted_at IS NULL
    $view$;
  END IF;
END $coach_view$;

CREATE OR REPLACE FUNCTION public.coach_sessions_insert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.ai_conversations;
BEGIN
  INSERT INTO public.ai_conversations (
    id, user_id, child_id, title, coach_tone, coach_mode, created_at, updated_at
  )
  VALUES (
    COALESCE(NEW.id, gen_random_uuid()),
    NEW.user_id,
    NEW.child_id,
    COALESCE(NEW.title, 'New conversation'),
    COALESCE(NEW.coach_tone, 'warm'),
    COALESCE(NEW.coach_mode, 'default'),
    COALESCE(NEW.created_at, NOW()),
    COALESCE(NEW.updated_at, NOW())
  )
  RETURNING * INTO v_row;

  NEW.id := v_row.id;
  NEW.coach_tone := v_row.coach_tone;
  NEW.coach_mode := v_row.coach_mode;
  NEW.created_at := v_row.created_at;
  NEW.updated_at := v_row.updated_at;
  RETURN NEW;
END;
$$;
