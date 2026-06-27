-- Mama & Me — Row Level Security policies

-- ---------------------------------------------------------------------------
-- Enable RLS on all user-facing tables
-- ---------------------------------------------------------------------------

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mothers ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.children ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.milestones ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vaccinations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.growth_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feeding_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sleep_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.exercise_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.weight_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_routines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.daily_tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ai_messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.challenges ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.challenge_progress ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.community_likes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.push_tokens ENABLE ROW LEVEL SECURITY;

-- ---------------------------------------------------------------------------
-- profiles
-- ---------------------------------------------------------------------------

CREATE POLICY profiles_select_own
  ON public.profiles FOR SELECT
  USING (auth.uid() = id AND deleted_at IS NULL);

CREATE POLICY profiles_update_own
  ON public.profiles FOR UPDATE
  USING (auth.uid() = id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = id AND deleted_at IS NULL);

-- ---------------------------------------------------------------------------
-- mothers
-- ---------------------------------------------------------------------------

CREATE POLICY mothers_select_own
  ON public.mothers FOR SELECT
  USING (auth.uid() = id AND deleted_at IS NULL);

CREATE POLICY mothers_insert_own
  ON public.mothers FOR INSERT
  WITH CHECK (auth.uid() = id);

CREATE POLICY mothers_update_own
  ON public.mothers FOR UPDATE
  USING (auth.uid() = id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = id AND deleted_at IS NULL);

-- ---------------------------------------------------------------------------
-- children
-- ---------------------------------------------------------------------------

CREATE POLICY children_select_own
  ON public.children FOR SELECT
  USING (auth.uid() = user_id AND deleted_at IS NULL);

CREATE POLICY children_insert_own
  ON public.children FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY children_update_own
  ON public.children FOR UPDATE
  USING (auth.uid() = user_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = user_id AND deleted_at IS NULL);

-- Soft delete only (hard DELETE intercepted by trigger)
CREATE POLICY children_delete_own
  ON public.children FOR DELETE
  USING (auth.uid() = user_id AND deleted_at IS NULL);

-- ---------------------------------------------------------------------------
-- child-scoped tables
-- ---------------------------------------------------------------------------

CREATE POLICY milestones_select
  ON public.milestones FOR SELECT
  USING (
    deleted_at IS NULL
    AND (
      is_template = TRUE
      OR public.is_child_owner(child_id)
    )
  );

CREATE POLICY milestones_insert
  ON public.milestones FOR INSERT
  WITH CHECK (
    is_template = FALSE
    AND public.is_child_owner(child_id)
  );

CREATE POLICY milestones_update
  ON public.milestones FOR UPDATE
  USING (is_template = FALSE AND public.is_child_owner(child_id) AND deleted_at IS NULL)
  WITH CHECK (is_template = FALSE AND public.is_child_owner(child_id) AND deleted_at IS NULL);

CREATE POLICY milestones_delete
  ON public.milestones FOR DELETE
  USING (is_template = FALSE AND public.is_child_owner(child_id) AND deleted_at IS NULL);

CREATE POLICY vaccinations_all
  ON public.vaccinations FOR ALL
  USING (public.is_child_owner(child_id) AND deleted_at IS NULL)
  WITH CHECK (public.is_child_owner(child_id));

CREATE POLICY growth_records_all
  ON public.growth_records FOR ALL
  USING (public.is_child_owner(child_id) AND deleted_at IS NULL)
  WITH CHECK (public.is_child_owner(child_id));

CREATE POLICY feeding_logs_all
  ON public.feeding_logs FOR ALL
  USING (public.is_child_owner(child_id) AND deleted_at IS NULL)
  WITH CHECK (public.is_child_owner(child_id));

CREATE POLICY sleep_logs_all
  ON public.sleep_logs FOR ALL
  USING (public.is_child_owner(child_id) AND deleted_at IS NULL)
  WITH CHECK (public.is_child_owner(child_id));

-- ---------------------------------------------------------------------------
-- mother-scoped logs
-- ---------------------------------------------------------------------------

CREATE POLICY exercise_logs_all
  ON public.exercise_logs FOR ALL
  USING (auth.uid() = mother_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = mother_id);

CREATE POLICY weight_logs_all
  ON public.weight_logs FOR ALL
  USING (auth.uid() = mother_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = mother_id);

-- ---------------------------------------------------------------------------
-- routines & tasks
-- ---------------------------------------------------------------------------

CREATE POLICY daily_routines_all
  ON public.daily_routines FOR ALL
  USING (auth.uid() = user_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY daily_tasks_all
  ON public.daily_tasks FOR ALL
  USING (auth.uid() = user_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- AI
-- ---------------------------------------------------------------------------

CREATE POLICY ai_conversations_all
  ON public.ai_conversations FOR ALL
  USING (auth.uid() = user_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY ai_messages_select
  ON public.ai_messages FOR SELECT
  USING (public.owns_ai_conversation(conversation_id) AND deleted_at IS NULL);

CREATE POLICY ai_messages_insert
  ON public.ai_messages FOR INSERT
  WITH CHECK (public.owns_ai_conversation(conversation_id));

CREATE POLICY ai_messages_update
  ON public.ai_messages FOR UPDATE
  USING (public.owns_ai_conversation(conversation_id) AND deleted_at IS NULL)
  WITH CHECK (public.owns_ai_conversation(conversation_id));

CREATE POLICY ai_messages_delete
  ON public.ai_messages FOR DELETE
  USING (public.owns_ai_conversation(conversation_id) AND deleted_at IS NULL);

-- ---------------------------------------------------------------------------
-- challenges (catalog read-only for users; writes via service role)
-- ---------------------------------------------------------------------------

CREATE POLICY challenges_select_active
  ON public.challenges FOR SELECT
  USING (deleted_at IS NULL AND is_active = TRUE);

CREATE POLICY challenge_progress_all
  ON public.challenge_progress FOR ALL
  USING (auth.uid() = user_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- subscriptions
-- ---------------------------------------------------------------------------

CREATE POLICY subscriptions_select_own
  ON public.subscriptions FOR SELECT
  USING (auth.uid() = user_id AND deleted_at IS NULL);

-- Inserts/updates typically from RevenueCat webhook via service role

-- ---------------------------------------------------------------------------
-- community
-- ---------------------------------------------------------------------------

CREATE POLICY community_posts_select
  ON public.community_posts FOR SELECT
  USING (deleted_at IS NULL);

CREATE POLICY community_posts_insert
  ON public.community_posts FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY community_posts_update
  ON public.community_posts FOR UPDATE
  USING (auth.uid() = user_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = user_id AND deleted_at IS NULL);

CREATE POLICY community_posts_delete
  ON public.community_posts FOR DELETE
  USING (auth.uid() = user_id AND deleted_at IS NULL);

CREATE POLICY community_comments_select
  ON public.community_comments FOR SELECT
  USING (deleted_at IS NULL);

CREATE POLICY community_comments_insert
  ON public.community_comments FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY community_comments_update
  ON public.community_comments FOR UPDATE
  USING (auth.uid() = user_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = user_id AND deleted_at IS NULL);

CREATE POLICY community_comments_delete
  ON public.community_comments FOR DELETE
  USING (auth.uid() = user_id AND deleted_at IS NULL);

CREATE POLICY community_likes_all
  ON public.community_likes FOR ALL
  USING (auth.uid() = user_id)
  WITH CHECK (auth.uid() = user_id);

-- ---------------------------------------------------------------------------
-- notifications & push tokens
-- ---------------------------------------------------------------------------

CREATE POLICY notifications_select_own
  ON public.notifications FOR SELECT
  USING (auth.uid() = user_id AND deleted_at IS NULL);

CREATE POLICY notifications_update_own
  ON public.notifications FOR UPDATE
  USING (auth.uid() = user_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = user_id AND deleted_at IS NULL);

CREATE POLICY push_tokens_all
  ON public.push_tokens FOR ALL
  USING (auth.uid() = user_id AND deleted_at IS NULL)
  WITH CHECK (auth.uid() = user_id);
