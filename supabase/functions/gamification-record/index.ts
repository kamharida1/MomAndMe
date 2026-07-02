import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });
}

interface RecordBody {
  eventType: string;
  challengeSlug?: string;
  value?: number;
  metadata?: Record<string, unknown>;
  idempotencyKey?: string;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return jsonResponse({ error: 'Missing authorization' }, 401);
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_ANON_KEY') ?? '',
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: userData, error: userError } = await supabase.auth.getUser();
    if (userError || !userData.user) {
      return jsonResponse({ error: 'Unauthorized' }, 401);
    }

    const url = new URL(req.url);
    const action = url.searchParams.get('action') ?? 'record';

    if (req.method === 'GET' && action === 'dashboard') {
      const { data, error } = await supabase.rpc('get_gamification_dashboard');
      if (error) return jsonResponse({ error: error.message }, 400);
      return jsonResponse({ dashboard: data });
    }

    if (req.method !== 'POST') {
      return jsonResponse({ error: 'Method not allowed' }, 405);
    }

    const body = (await req.json()) as RecordBody;

    if (action === 'redeem') {
      const slug = body.challengeSlug;
      if (!slug) return jsonResponse({ error: 'reward slug required' }, 400);
      const { data, error } = await supabase.rpc('redeem_gamification_reward', {
        p_reward_slug: slug,
      });
      if (error) return jsonResponse({ error: error.message }, 400);
      return jsonResponse({ redemption: data });
    }

    if (!body.eventType) {
      return jsonResponse({ error: 'eventType required' }, 400);
    }

    const { data, error } = await supabase.rpc('record_gamification_activity', {
      p_event_type: body.eventType,
      p_challenge_slug: body.challengeSlug ?? null,
      p_value: body.value ?? null,
      p_metadata: body.metadata ?? {},
      p_idempotency_key: body.idempotencyKey ?? null,
    });

    if (error) return jsonResponse({ error: error.message }, 400);
    return jsonResponse({ result: data });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Gamification request failed';
    return jsonResponse({ error: message }, 500);
  }
});
