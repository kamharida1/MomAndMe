-- Mama & Me — Subscriptions (RevenueCat / store sync)

CREATE TABLE public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  provider TEXT NOT NULL DEFAULT 'revenuecat',
  external_customer_id TEXT,
  external_subscription_id TEXT,
  product_id TEXT,
  tier public.subscription_tier NOT NULL DEFAULT 'free',
  status public.subscription_status NOT NULL DEFAULT 'active',
  is_trial BOOLEAN NOT NULL DEFAULT FALSE,
  started_at TIMESTAMPTZ,
  current_period_start TIMESTAMPTZ,
  current_period_end TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  auto_renew BOOLEAN,
  store TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  created_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  updated_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  deleted_at TIMESTAMPTZ,
  deleted_by UUID REFERENCES auth.users(id) ON DELETE SET NULL,
  CONSTRAINT subscriptions_provider_not_blank CHECK (btrim(provider) <> ''),
  CONSTRAINT subscriptions_period_valid CHECK (
    current_period_start IS NULL
    OR current_period_end IS NULL
    OR current_period_start <= current_period_end
  )
);

CREATE INDEX subscriptions_user_id_idx
  ON public.subscriptions (user_id)
  WHERE deleted_at IS NULL;

CREATE INDEX subscriptions_status_expires_idx
  ON public.subscriptions (status, expires_at)
  WHERE deleted_at IS NULL;

CREATE UNIQUE INDEX subscriptions_user_provider_external_uidx
  ON public.subscriptions (user_id, provider, external_subscription_id)
  WHERE deleted_at IS NULL AND external_subscription_id IS NOT NULL;

CREATE TRIGGER subscriptions_set_updated_at
  BEFORE UPDATE ON public.subscriptions
  FOR EACH ROW EXECUTE FUNCTION public.set_updated_at();

CREATE TRIGGER subscriptions_set_audit_user_ids
  BEFORE INSERT OR UPDATE ON public.subscriptions
  FOR EACH ROW EXECUTE FUNCTION public.set_audit_user_ids();

CREATE TRIGGER subscriptions_soft_delete
  BEFORE DELETE ON public.subscriptions
  FOR EACH ROW EXECUTE FUNCTION public.soft_delete_row();

-- Keep profiles.subscription_tier in sync with active subscription
CREATE OR REPLACE FUNCTION public.sync_profile_subscription_tier()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF TG_OP IN ('INSERT', 'UPDATE') AND NEW.deleted_at IS NULL AND NEW.status IN ('trialing', 'active', 'grace_period') THEN
    UPDATE public.profiles
    SET subscription_tier = NEW.tier,
        updated_at = NOW()
    WHERE id = NEW.user_id
      AND deleted_at IS NULL;
  END IF;
  RETURN NEW;
END;
$$;

CREATE TRIGGER subscriptions_sync_profile_tier
  AFTER INSERT OR UPDATE ON public.subscriptions
  FOR EACH ROW EXECUTE FUNCTION public.sync_profile_subscription_tier();
