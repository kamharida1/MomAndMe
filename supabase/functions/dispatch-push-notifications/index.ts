import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type, x-cron-secret',
};

interface PendingNotification {
  id: string;
  user_id: string;
  title: string;
  body: string;
  action_url: string | null;
}

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS_HEADERS, 'Content-Type': 'application/json' },
  });
}

async function sendExpoPush(
  messages: Array<{ to: string; title: string; body: string; data?: Record<string, string> }>
) {
  if (messages.length === 0) return { ok: true, tickets: [] };

  const response = await fetch('https://exp.host/--/api/v2/push/send', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(messages),
  });

  const payload = await response.json();
  if (!response.ok) {
    throw new Error(
      typeof payload === 'object' && payload && 'message' in payload
        ? String((payload as { message: string }).message)
        : 'Expo push dispatch failed'
    );
  }

  return payload;
}

/** Cron worker — dispatches pending push notifications via Expo Push API. */
serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: CORS_HEADERS });
  }

  if (req.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  const cronSecret = Deno.env.get('CRON_SECRET');
  const cronHeader = req.headers.get('x-cron-secret');
  const authHeader = req.headers.get('Authorization');
  const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? '';

  const isAuthorized =
    (cronSecret && cronHeader === cronSecret) ||
    (serviceRoleKey && authHeader?.includes(serviceRoleKey));

  if (!isAuthorized) {
    return jsonResponse({ error: 'Unauthorized' }, 401);
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    if (!supabaseUrl || !serviceRoleKey) {
      return jsonResponse({ error: 'Supabase service role is unavailable' }, 500);
    }

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const now = new Date().toISOString();
    const { data: pending, error: pendingError } = await admin
      .from('notifications')
      .select('id, user_id, title, body, action_url')
      .eq('channel', 'push')
      .is('sent_at', null)
      .is('deleted_at', null)
      .or(`scheduled_for.is.null,scheduled_for.lte.${now}`)
      .order('created_at', { ascending: true })
      .limit(100);

    if (pendingError) {
      return jsonResponse({ error: pendingError.message }, 500);
    }

    const notifications = (pending ?? []) as PendingNotification[];
    if (notifications.length === 0) {
      return jsonResponse({ ok: true, dispatched: 0 });
    }

    const userIds = [...new Set(notifications.map((n) => n.user_id))];
    const { data: tokens, error: tokenError } = await admin
      .from('push_tokens')
      .select('user_id, token')
      .in('user_id', userIds)
      .is('deleted_at', null);

    if (tokenError) {
      return jsonResponse({ error: tokenError.message }, 500);
    }

    const tokensByUser = new Map<string, string[]>();
    for (const row of tokens ?? []) {
      const list = tokensByUser.get(row.user_id) ?? [];
      list.push(row.token);
      tokensByUser.set(row.user_id, list);
    }

    const messages: Array<{
      to: string;
      title: string;
      body: string;
      data?: Record<string, string>;
    }> = [];
    const notificationIdsToMark: string[] = [];

    for (const notification of notifications) {
      const userTokens = tokensByUser.get(notification.user_id) ?? [];
      if (userTokens.length === 0) continue;

      for (const token of userTokens) {
        messages.push({
          to: token,
          title: notification.title,
          body: notification.body,
          data: notification.action_url
            ? { action_url: notification.action_url, notification_id: notification.id }
            : { notification_id: notification.id },
        });
      }

      notificationIdsToMark.push(notification.id);
    }

    if (messages.length > 0) {
      await sendExpoPush(messages);
    }

    if (notificationIdsToMark.length > 0) {
      const { error: updateError } = await admin
        .from('notifications')
        .update({ sent_at: now, updated_at: now })
        .in('id', notificationIdsToMark);

      if (updateError) {
        return jsonResponse({ error: updateError.message }, 500);
      }
    }

    return jsonResponse({
      ok: true,
      pending: notifications.length,
      dispatched: notificationIdsToMark.length,
      push_messages: messages.length,
    });
  } catch (error) {
    return jsonResponse({ error: (error as Error).message }, 500);
  }
});
