-- Restrict premium catalog rows to subscribers (free users see free content only).

CREATE OR REPLACE FUNCTION public.user_has_premium_access()
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.profiles p
    WHERE p.id = auth.uid()
      AND (
        p.is_super_admin = TRUE
        OR p.subscription_tier IN ('premium', 'family')
      )
  )
  OR EXISTS (
    SELECT 1
    FROM public.subscriptions s
    WHERE s.user_id = auth.uid()
      AND s.deleted_at IS NULL
      AND s.status IN ('active', 'trialing', 'grace_period')
      AND s.tier IN ('premium', 'family')
      AND (s.expires_at IS NULL OR s.expires_at > NOW())
  );
$$;

REVOKE ALL ON FUNCTION public.user_has_premium_access() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.user_has_premium_access() TO authenticated;
GRANT EXECUTE ON FUNCTION public.user_has_premium_access() TO service_role;

DROP POLICY IF EXISTS guidance_catalog_select ON public.guidance_content_catalog;
CREATE POLICY guidance_catalog_select
  ON public.guidance_content_catalog FOR SELECT
  USING (
    is_active = TRUE
    AND (is_premium = FALSE OR public.user_has_premium_access())
  );

DROP POLICY IF EXISTS challenges_select_active ON public.challenges;
CREATE POLICY challenges_select_active
  ON public.challenges FOR SELECT
  USING (
    deleted_at IS NULL
    AND is_active = TRUE
    AND (is_premium = FALSE OR public.user_has_premium_access())
  );
