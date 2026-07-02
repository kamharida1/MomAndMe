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

/**
 * Hourly cron target — schedules streak-at-risk reminders at 6pm user-local time.
 * Supabase Dashboard → Edge Functions → Cron: 0 * * * * (every hour)
 */
serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }

  try {
    const cronSecret = Deno.env.get('CRON_SECRET');
    const cronHeader = req.headers.get('x-cron-secret');
    const authHeader = req.headers.get('Authorization');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';
    const bearerToken = authHeader?.startsWith('Bearer ') ? authHeader.slice(7) : null;

    const isAuthorized =
      (cronSecret && cronHeader === cronSecret) ||
      (serviceRoleKey && bearerToken === serviceRoleKey);

    if (!isAuthorized) {
      return jsonResponse({ error: 'Unauthorized' }, 401);
    }

    const reminderHour = Number(new URL(req.url).searchParams.get('hour') ?? '18');

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const { data, error } = await supabase.rpc('schedule_streak_risk_notifications', {
      p_reminder_hour: reminderHour,
    });

    if (error) return jsonResponse({ error: error.message }, 400);

    return jsonResponse({ ok: true, result: data });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Streak reminder job failed';
    return jsonResponse({ error: message }, 500);
  }
});
