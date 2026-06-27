-- Mama & Me — In-app notifications and push token registry

CREATE TABLE public.notifications (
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
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  deleted_at TIMESTAMPTZ,
  deleted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  CONSTRAINT notifications_title_not_blank CHECK (btrim(title) <> ''),
  CONSTRAINT notifications_body_not_blank CHECK (btrim(body) <> ''),
  CONSTRAINT notifications_read_at_match CHECK (
    (is_read = TRUE AND read_at IS NOT NULL) OR (is_read = FALSE)
  )
);

CREATE INDEX notifications_user_unread_idx
  ON public.notifications (user_id, created_at DESC)
  WHERE deleted_at IS NULL AND is_read = FALSE;

CREATE INDEX notifications_user_type_idx
  ON public.notifications (user_id, type, created_at DESC)
  WHERE deleted_at IS NULL;

CREATE INDEX notifications_scheduled_idx
  ON public.notifications (scheduled_for)
  WHERE deleted_at IS NULL AND sent_at IS NULL AND scheduled_for IS NOT NULL;

CREATE TRIGGER notifications_set_updated_at
  BEFORE UPDATE ON public.notifications
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER notifications_set_audit_user_ids
  BEFORE INSERT OR UPDATE ON public.notifications
  FOR EACH ROW EXECUTE FUNCTION public.set_audit_user_ids();

CREATE TRIGGER notifications_soft_delete
  BEFORE DELETE ON public.notifications
  FOR EACH ROW EXECUTE FUNCTION public.soft_delete_row();

-- Push device tokens (OneSignal / APNs / FCM)
CREATE TABLE public.push_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  token TEXT NOT NULL,
  platform TEXT NOT NULL CHECK (platform IN ('ios', 'android', 'web')),
  provider TEXT NOT NULL DEFAULT 'onesignal',
  device_id TEXT,
  last_seen_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ,
  CONSTRAINT push_tokens_token_not_blank CHECK (btrim(token) <> '')
);

CREATE UNIQUE INDEX push_tokens_user_token_uidx
  ON public.push_tokens (user_id, token)
  WHERE deleted_at IS NULL;

CREATE INDEX push_tokens_user_platform_idx
  ON public.push_tokens (user_id, platform)
  WHERE deleted_at IS NULL;

CREATE TRIGGER push_tokens_set_updated_at
  BEFORE UPDATE ON public.push_tokens
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER push_tokens_soft_delete
  BEFORE DELETE ON public.push_tokens
  FOR EACH ROW EXECUTE FUNCTION public.soft_delete_row();
