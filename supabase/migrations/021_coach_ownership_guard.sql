-- Mama & Me — C3: Coach session / message ownership guards

CREATE OR REPLACE FUNCTION public.coach_sessions_insert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.ai_conversations;
BEGIN
  IF auth.uid() IS NULL OR NEW.user_id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'Forbidden: cannot create coach session for another user';
  END IF;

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

CREATE OR REPLACE FUNCTION public.coach_messages_insert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_row public.ai_messages;
BEGIN
  IF NEW.session_id IS NULL THEN
    RAISE EXCEPTION 'session_id is required';
  END IF;

  IF NOT public.owns_ai_conversation(NEW.session_id) THEN
    RAISE EXCEPTION 'Forbidden: conversation not found or not owned';
  END IF;

  IF btrim(COALESCE(NEW.content, '')) = '' THEN
    RAISE EXCEPTION 'message content is required';
  END IF;

  INSERT INTO public.ai_messages (id, conversation_id, role, content, created_at)
  VALUES (
    COALESCE(NEW.id, gen_random_uuid()),
    NEW.session_id,
    NEW.role::public.ai_message_role,
    NEW.content,
    COALESCE(NEW.created_at, NOW())
  )
  RETURNING * INTO v_row;

  NEW.id := v_row.id;
  NEW.created_at := v_row.created_at;
  RETURN NEW;
END;
$$;

-- Bootstrap owns_ai_conversation if 008/015 were skipped on remote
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
