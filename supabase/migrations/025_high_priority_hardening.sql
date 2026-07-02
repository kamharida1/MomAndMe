-- High-priority hardening: lock down cron RPCs and speed up coach rate limiting.

REVOKE EXECUTE ON FUNCTION public.schedule_streak_risk_notifications(INT) FROM PUBLIC;
REVOKE EXECUTE ON FUNCTION public.schedule_streak_risk_notifications(INT) FROM anon;
REVOKE EXECUTE ON FUNCTION public.schedule_streak_risk_notifications(INT) FROM authenticated;
GRANT EXECUTE ON FUNCTION public.schedule_streak_risk_notifications(INT) TO service_role;

CREATE INDEX IF NOT EXISTS ai_messages_conversation_created_user_idx
  ON public.ai_messages (conversation_id, created_at DESC)
  WHERE role = 'user' AND deleted_at IS NULL;

CREATE INDEX IF NOT EXISTS notifications_in_app_user_idx
  ON public.notifications (user_id, created_at DESC)
  WHERE deleted_at IS NULL AND channel = 'in_app';
