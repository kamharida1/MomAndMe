import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

type SubscriptionTier = 'free' | 'premium' | 'family';
type SubscriptionStatus =
  | 'trialing'
  | 'active'
  | 'grace_period'
  | 'paused'
  | 'cancelled'
  | 'expired';

interface RevenueCatEvent {
  type?: string;
  app_user_id?: string;
  product_id?: string;
  entitlement_ids?: string[];
  expiration_at_ms?: number | null;
  purchased_at_ms?: number | null;
  store?: string;
  id?: string;
  transaction_id?: string;
  period_type?: string;
}

interface RevenueCatWebhookBody {
  event?: RevenueCatEvent;
}

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function normalizeAuthHeader(value: string | null): string | null {
  if (!value) return null;
  return value.replace(/^Bearer\s+/i, '').trim();
}

function mapTier(event: RevenueCatEvent): SubscriptionTier {
  const entitlements = (event.entitlement_ids ?? []).map((id) => id.toLowerCase());
  if (entitlements.includes('family')) return 'family';
  if (entitlements.includes('premium')) return 'premium';

  const productId = (event.product_id ?? '').toLowerCase();
  if (productId.includes('family')) return 'family';
  if (productId.includes('premium') || productId.includes('annual') || productId.includes('monthly')) {
    return 'premium';
  }

  return 'premium';
}

function mapStatus(eventType: string, periodType?: string): SubscriptionStatus {
  switch (eventType) {
    case 'INITIAL_PURCHASE':
    case 'RENEWAL':
    case 'PRODUCT_CHANGE':
    case 'UNCANCELLATION':
    case 'SUBSCRIPTION_EXTENDED':
    case 'TRANSFER':
      return periodType === 'TRIAL' ? 'trialing' : 'active';
    case 'BILLING_ISSUE':
      return 'grace_period';
    case 'CANCELLATION':
      return 'cancelled';
    case 'EXPIRATION':
      return 'expired';
    case 'SUBSCRIPTION_PAUSED':
      return 'paused';
    default:
      return 'active';
  }
}

function msToIso(value?: number | null): string | null {
  if (!value) return null;
  return new Date(value).toISOString();
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405);
  }

  const expectedAuth = Deno.env.get('REVENUECAT_WEBHOOK_AUTH');
  if (!expectedAuth) {
    return json({ error: 'Webhook auth is not configured' }, 503);
  }

  const providedAuth = normalizeAuthHeader(req.headers.get('Authorization'));
  if (!providedAuth || providedAuth !== expectedAuth) {
    return json({ error: 'Unauthorized' }, 401);
  }

  try {
    const body = (await req.json()) as RevenueCatWebhookBody;
    const event = body.event;

    if (!event?.app_user_id || !event.type) {
      return json({ error: 'Invalid webhook payload' }, 400);
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    if (!supabaseUrl || !serviceRoleKey) {
      return json({ error: 'Supabase service role is unavailable' }, 500);
    }

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const userId = event.app_user_id;
    const eventType = event.type;
    const status = mapStatus(eventType, event.period_type);
    const tier = mapTier(event);
    const expiresAt = msToIso(event.expiration_at_ms);
    const startedAt = msToIso(event.purchased_at_ms);
    const externalId = event.transaction_id ?? event.id ?? `${eventType}:${userId}:${event.product_id ?? 'unknown'}`;

    const { data: profile, error: profileError } = await admin
      .from('profiles')
      .select('id')
      .eq('id', userId)
      .maybeSingle();

    if (profileError) {
      return json({ error: profileError.message }, 500);
    }

    if (!profile) {
      return json({ ok: true, skipped: 'unknown_app_user_id' });
    }

    const { error: upsertError } = await admin.from('subscriptions').upsert(
      {
        user_id: userId,
        provider: 'revenuecat',
        external_customer_id: userId,
        external_subscription_id: externalId,
        product_id: event.product_id ?? null,
        tier,
        status,
        is_trial: event.period_type === 'TRIAL',
        started_at: startedAt,
        current_period_end: expiresAt,
        expires_at: expiresAt,
        cancelled_at: eventType === 'CANCELLATION' ? new Date().toISOString() : null,
        auto_renew: eventType !== 'CANCELLATION' && eventType !== 'EXPIRATION',
        store: event.store ?? null,
        metadata: body,
        updated_at: new Date().toISOString(),
      },
      { onConflict: 'user_id,provider,external_subscription_id' }
    );

    if (upsertError) {
      return json({ error: upsertError.message }, 500);
    }

    const { error: reconcileError } = await admin.rpc('reconcile_user_subscription_tier', {
      p_user_id: userId,
    });

    if (reconcileError) {
      return json({ error: reconcileError.message }, 500);
    }

    return json({ ok: true, eventType, userId, tier, status });
  } catch (error) {
    return json({ error: (error as Error).message }, 500);
  }
});
