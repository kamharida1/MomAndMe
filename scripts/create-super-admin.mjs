#!/usr/bin/env node

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

function loadEnv(filePath) {
  try {
    const contents = readFileSync(filePath, 'utf8');
    for (const line of contents.split('\n')) {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith('#')) continue;
      const separator = trimmed.indexOf('=');
      if (separator === -1) continue;
      const key = trimmed.slice(0, separator).trim();
      const value = trimmed.slice(separator + 1).trim();
      if (!process.env[key]) {
        process.env[key] = value;
      }
    }
  } catch {
    // Optional local env file.
  }
}

loadEnv(resolve(process.cwd(), '.env'));

const supabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL ?? process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const email = process.env.SUPER_ADMIN_EMAIL;
const password = process.env.SUPER_ADMIN_PASSWORD;

if (!supabaseUrl || !serviceRoleKey) {
  console.error(
    'Missing EXPO_PUBLIC_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env'
  );
  process.exit(1);
}

if (!email) {
  console.error('Missing SUPER_ADMIN_EMAIL in .env');
  process.exit(1);
}

if (!password) {
  console.error('Missing SUPER_ADMIN_PASSWORD in .env');
  process.exit(1);
}

async function applySuperAdminProfile(admin, userId) {
  const { error } = await admin.rpc('apply_super_admin_privileges', {
    target_user_id: userId,
  });

  if (error) {
    const { error: updateError } = await admin
      .from('profiles')
      .update({
        is_super_admin: true,
        onboarding_completed: true,
        subscription_tier: 'family',
        full_name: 'Super Admin',
      })
      .eq('id', userId);

    if (updateError) {
      throw updateError;
    }
  }
}

async function main() {
  const { createClient } = await import('@supabase/supabase-js');
  const admin = createClient(supabaseUrl, serviceRoleKey, {
    auth: { autoRefreshToken: false, persistSession: false },
  });

  const { data: created, error: createError } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: 'Super Admin' },
  });

  if (created?.user) {
    await applySuperAdminProfile(admin, created.user.id);
    console.log(`Created super admin: ${email}`);
    return;
  }

  const { data: listed, error: listError } = await admin.auth.admin.listUsers({
    page: 1,
    perPage: 1000,
  });

  if (listError) {
    throw listError;
  }

  const existing = listed.users.find(
    (user) => user.email?.toLowerCase() === email.toLowerCase()
  );

  if (!existing) {
    throw new Error(createError?.message ?? 'Unable to create super admin user');
  }

  const { error: updateError } = await admin.auth.admin.updateUserById(existing.id, {
    password,
    email_confirm: true,
    user_metadata: { full_name: 'Super Admin' },
  });

  if (updateError) {
    throw updateError;
  }

  await applySuperAdminProfile(admin, existing.id);
  console.log(`Updated super admin: ${email}`);
}

main().catch((error) => {
  console.error(error.message ?? error);
  process.exit(1);
});
