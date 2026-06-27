import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const DEFAULT_SUPER_ADMIN_EMAIL = 'kamharida007@gmail.com';

function json(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

async function applySuperAdminProfile(
  admin: ReturnType<typeof createClient>,
  userId: string
) {
  const { error } = await admin.rpc('apply_super_admin_privileges', {
    target_user_id: userId,
  });

  if (error) {
    await admin
      .from('profiles')
      .update({
        is_super_admin: true,
        onboarding_completed: true,
        subscription_tier: 'family',
        full_name: 'Super Admin',
      })
      .eq('id', userId);
  }
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  if (req.method !== 'POST') {
    return json({ error: 'Method not allowed' }, 405);
  }

  try {
    const expectedEmail =
      Deno.env.get('SUPER_ADMIN_EMAIL') ?? DEFAULT_SUPER_ADMIN_EMAIL;
    const expectedPassword = Deno.env.get('SUPER_ADMIN_PASSWORD');

    if (!expectedPassword) {
      return json({ error: 'Super admin bootstrap is not configured' }, 503);
    }

    const { email, password } = await req.json();
    if (
      typeof email !== 'string' ||
      typeof password !== 'string' ||
      email.toLowerCase() !== expectedEmail.toLowerCase() ||
      password !== expectedPassword
    ) {
      return json({ error: 'Forbidden' }, 403);
    }

    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const serviceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!supabaseUrl || !serviceRoleKey) {
      return json({ error: 'Supabase service role is unavailable' }, 500);
    }

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const { data: created, error: createError } = await admin.auth.admin.createUser({
      email: expectedEmail,
      password: expectedPassword,
      email_confirm: true,
      user_metadata: { full_name: 'Super Admin' },
    });

    if (created.user) {
      await applySuperAdminProfile(admin, created.user.id);
      return json({ ok: true, action: 'created', userId: created.user.id });
    }

    if (!createError) {
      return json({ error: 'Unable to create super admin user' }, 500);
    }

    const { data: listed, error: listError } = await admin.auth.admin.listUsers({
      page: 1,
      perPage: 1000,
    });

    if (listError) {
      return json({ error: listError.message }, 500);
    }

    const existing = listed.users.find(
      (user) => user.email?.toLowerCase() === expectedEmail.toLowerCase()
    );

    if (!existing) {
      return json({ error: createError.message }, 500);
    }

    const { error: updateError } = await admin.auth.admin.updateUserById(existing.id, {
      password: expectedPassword,
      email_confirm: true,
      user_metadata: { full_name: 'Super Admin' },
    });

    if (updateError) {
      return json({ error: updateError.message }, 500);
    }

    await applySuperAdminProfile(admin, existing.id);
    return json({ ok: true, action: 'updated', userId: existing.id });
  } catch (error) {
    return json({ error: (error as Error).message }, 500);
  }
});
