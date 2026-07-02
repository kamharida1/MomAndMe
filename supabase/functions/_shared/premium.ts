import type { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';

export interface PremiumInfo {
  isPremium: boolean;
  tier: string;
  isSuperAdmin: boolean;
}

/** Authoritative premium check — subscriptions table + profile flags. */
export async function getPremiumInfo(
  supabase: SupabaseClient,
  userId: string
): Promise<PremiumInfo> {
  const { data: profile } = await supabase
    .from('profiles')
    .select('subscription_tier, is_super_admin')
    .eq('id', userId)
    .maybeSingle();

  const tier = profile?.subscription_tier ?? 'free';
  const isSuperAdmin = profile?.is_super_admin ?? false;

  if (isSuperAdmin) return { isPremium: true, tier, isSuperAdmin };
  if (tier === 'premium' || tier === 'family') return { isPremium: true, tier, isSuperAdmin };

  const { data: sub } = await supabase
    .from('subscriptions')
    .select('tier, status, expires_at')
    .eq('user_id', userId)
    .in('status', ['active', 'trialing', 'grace_period'])
    .order('updated_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (!sub) return { isPremium: false, tier, isSuperAdmin };
  if (sub.expires_at && new Date(sub.expires_at).getTime() < Date.now()) {
    return { isPremium: false, tier, isSuperAdmin };
  }

  const isPremium = sub.tier === 'premium' || sub.tier === 'family';
  return { isPremium, tier: isPremium ? sub.tier : tier, isSuperAdmin };
}
