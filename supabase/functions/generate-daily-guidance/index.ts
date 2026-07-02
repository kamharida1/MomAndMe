import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import {
  buildDailyGuidanceSelection,
  lifeStageFromBirthDate,
  weeksPostpartumFromDelivery,
  type CatalogItem,
  type GuidanceContext,
} from './algorithm.ts';
import { buildDigestCopy, nextMorningInTimezone } from './notifications.ts';
import { jsonResponse, optionsResponse } from '../_shared/cors.ts';
import { getPremiumInfo } from '../_shared/premium.ts';

async function loadContext(
  supabase: ReturnType<typeof createClient>,
  userId: string,
  childId?: string,
  goals?: string[]
): Promise<GuidanceContext & { childName: string | null; timezone: string }> {
  const [profileRes, motherRes, childRes, healthRes, milestonesRes, recentRes] = await Promise.all([
    supabase.from('profiles').select('delivery_date, timezone').eq('id', userId).maybeSingle(),
    supabase.from('mothers').select('weeks_postpartum, breastfeeding_status').eq('id', userId).maybeSingle(),
    childId
      ? supabase.from('children').select('name, birth_date').eq('id', childId).eq('user_id', userId).maybeSingle()
      : Promise.resolve({ data: null }),
    supabase.from('weight_logs').select('mood, energy_level').eq('mother_id', userId).order('logged_at', { ascending: false }).limit(1).maybeSingle(),
    childId
      ? supabase.from('milestones').select('title').eq('child_id', childId).eq('status', 'pending').is('deleted_at', null).limit(3)
      : Promise.resolve({ data: [] }),
    supabase
      .from('daily_guidance_plans')
      .select('id, guidance_date')
      .eq('user_id', userId)
      .gte('guidance_date', new Date(Date.now() - 14 * 86400000).toISOString().slice(0, 10))
      .order('guidance_date', { ascending: false }),
  ]);

  const profile = profileRes.data;
  const mother = motherRes.data;
  const child = childRes.data;
  const health = healthRes.data;

  const planIds = (recentRes.data ?? []).map((p: { id: string }) => p.id);
  let recentCatalogSlugs: string[] = [];

  if (planIds.length > 0) {
    const { data: recentItems } = await supabase
      .from('daily_guidance_items')
      .select('catalog_id')
      .in('plan_id', planIds);

    const catalogIds = (recentItems ?? [])
      .map((row: { catalog_id: string | null }) => row.catalog_id)
      .filter((id): id is string => !!id);

    if (catalogIds.length > 0) {
      const { data: slugRows } = await supabase
        .from('guidance_content_catalog')
        .select('slug')
        .in('id', catalogIds);

      recentCatalogSlugs = (slugRows ?? []).map((r: { slug: string }) => r.slug);
    }
  }

  const wp = mother?.weeks_postpartum ?? weeksPostpartumFromDelivery(profile?.delivery_date ?? null);
  const lifeStage = child?.birth_date ? lifeStageFromBirthDate(child.birth_date) : 'newborn';
  const premium = await getPremiumInfo(supabase, userId);

  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
  );

  return {
    lifeStage,
    weeksPostpartum: wp,
    breastfeedingStatus: mother?.breastfeeding_status ?? null,
    goals: goals ?? [],
    recentMood: health?.mood ?? null,
    recentEnergy: health?.energy_level ?? null,
    upcomingMilestones: (milestonesRes.data ?? []).map((m: { title: string }) => m.title),
    recentCatalogSlugs,
    isPremium: premium.isPremium,
    dayOfYear,
    childName: child?.name ?? null,
    timezone: profile?.timezone ?? 'UTC',
  };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return optionsResponse(req);
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) return jsonResponse(req, { error: 'Unauthorized' }, 401);

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) return jsonResponse(req, { error: 'Unauthorized' }, 401);

    const body = req.method === 'POST' ? await req.json().catch(() => ({})) : {};
    const childId = typeof body.childId === 'string' ? body.childId : undefined;
    const goals = Array.isArray(body.goals) ? body.goals.filter((g: unknown) => typeof g === 'string') : [];
    const guidanceDate = typeof body.date === 'string' ? body.date : new Date().toISOString().slice(0, 10);

    let planQuery = supabase
      .from('daily_guidance_plans')
      .select('id, guidance_date, generated_by, context_snapshot, notification_scheduled_at')
      .eq('user_id', user.id)
      .eq('guidance_date', guidanceDate)
      .limit(1);

    planQuery = childId ? planQuery.eq('child_id', childId) : planQuery.is('child_id', null);

    const { data: existingPlan } = await planQuery.maybeSingle();

    if (existingPlan) {
      const { data: items } = await supabase
        .from('daily_guidance_items')
        .select('*')
        .eq('plan_id', existingPlan.id)
        .order('sort_order', { ascending: true });

      return jsonResponse(req, {
        plan: existingPlan,
        items: items ?? [],
        cached: true,
      });
    }

    const { data: catalog, error: catalogError } = await supabase
      .from('guidance_content_catalog')
      .select('*')
      .eq('is_active', true);

    if (catalogError) throw catalogError;

    const ctx = await loadContext(supabase, user.id, childId, goals);
    const selection = buildDailyGuidanceSelection((catalog ?? []) as CatalogItem[], ctx);

    const { data: plan, error: planError } = await supabase
      .from('daily_guidance_plans')
      .insert({
        user_id: user.id,
        child_id: childId ?? null,
        guidance_date: guidanceDate,
        generated_by: 'rules',
        context_snapshot: {
          lifeStage: ctx.lifeStage,
          weeksPostpartum: ctx.weeksPostpartum,
          goals: ctx.goals,
          recentMood: ctx.recentMood,
        },
      })
      .select()
      .single();

    if (planError) throw planError;

    const itemRows = selection.map((item, index) => ({
      plan_id: plan.id,
      audience: item.audience,
      mother_category: item.mother_category,
      child_category: item.child_category,
      catalog_id: item.id,
      title: item.title,
      body: item.body,
      action_url: item.action_url,
      sort_order: index,
      score: item.priority,
    }));

    const { data: items, error: itemsError } = await supabase
      .from('daily_guidance_items')
      .insert(itemRows)
      .select();

    if (itemsError) throw itemsError;

    const motherHealth = selection.find((s) => s.mother_category === 'health_tip');
    const childBonding = selection.find((s) => s.child_category === 'bonding');
    const digest = buildDigestCopy(
      ctx.childName,
      motherHealth?.title ?? 'Your health tip',
      childBonding?.title ?? 'Bonding activity'
    );

    const scheduledFor = nextMorningInTimezone(ctx.timezone, 8);

    const serviceSupabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!
    );

    await serviceSupabase.from('notifications').insert({
      user_id: user.id,
      type: 'daily_guidance',
      channel: 'in_app',
      title: digest.title,
      body: digest.body,
      action_url: digest.actionUrl,
      entity_type: 'daily_guidance_plan',
      entity_id: plan.id,
      payload: {
        child_id: childId ?? null,
        guidance_date: guidanceDate,
        categories: selection.map((s) => s.mother_category ?? s.child_category),
      },
      scheduled_for: scheduledFor.toISOString(),
      sent_at: scheduledFor.getTime() <= Date.now() ? new Date().toISOString() : null,
    });

    await supabase
      .from('daily_guidance_plans')
      .update({ notification_scheduled_at: scheduledFor.toISOString() })
      .eq('id', plan.id);

    return jsonResponse(req, {
      plan,
      items: items ?? [],
      cached: false,
      notification_scheduled_for: scheduledFor.toISOString(),
    });
  } catch (error) {
    return jsonResponse(req, { error: (error as Error).message }, 500);
  }
});
