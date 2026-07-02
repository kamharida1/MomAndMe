import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import OpenAI from 'https://esm.sh/openai@4';
import { buildCoachContext } from '../ai-coach/context.ts';
import { loadTodayBriefingProse } from '../ai-coach/memory.ts';
import { selectCoachModel } from '../ai-coach/model.ts';
import { jsonResponse, optionsResponse } from '../_shared/cors.ts';
import { getPremiumInfo } from '../_shared/premium.ts';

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
    const today = new Date().toISOString().slice(0, 10);

    let existingQuery = supabase
      .from('coach_daily_briefings')
      .select('id, tip, encouragement, briefing_date')
      .eq('user_id', user.id)
      .eq('briefing_date', today)
      .limit(1);

    existingQuery = childId
      ? existingQuery.eq('child_id', childId)
      : existingQuery.is('child_id', null);

    const { data: existing } = await existingQuery.maybeSingle();
    if (existing) {
      return jsonResponse(req, {
        tip: existing.tip,
        encouragement: existing.encouragement,
        briefing_date: existing.briefing_date,
        cached: true,
      });
    }

    const { isPremium, tier, isSuperAdmin } = await getPremiumInfo(supabase, user.id);
    if (!isPremium) return jsonResponse(req, { error: 'Premium subscription required' }, 403);

    const { prose: contextProse } = await buildCoachContext(
      supabase,
      user.id,
      '00000000-0000-0000-0000-000000000000',
      childId
    );

    const model = selectCoachModel(tier, isSuperAdmin);
    const openai = new OpenAI({ apiKey: Deno.env.get('OPENAI_API_KEY')! });

    const completion = await openai.chat.completions.create({
      model,
      max_tokens: 300,
      temperature: 0.6,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: `You are Mama & Me Coach. Given parent context, return JSON:
{ "tip": "one actionable parenting tip for today", "encouragement": "one warm encouragement sentence" }
Keep each under 200 characters. Evidence-based, age-appropriate, not medical advice.`,
        },
        { role: 'user', content: contextProse },
      ],
    });

    const raw = completion.choices[0]?.message?.content;
    if (!raw) return jsonResponse(req, { error: 'Could not generate briefing' }, 500);

    const parsed = JSON.parse(raw) as { tip?: string; encouragement?: string };
    const tip = parsed.tip?.trim();
    const encouragement = parsed.encouragement?.trim();
    if (!tip || !encouragement) {
      return jsonResponse(req, { error: 'Invalid briefing response' }, 500);
    }

    const { data: inserted, error: insertError } = await supabase
      .from('coach_daily_briefings')
      .insert({
        user_id: user.id,
        child_id: childId ?? null,
        briefing_date: today,
        tip,
        encouragement,
        metadata: { model },
      })
      .select('tip, encouragement, briefing_date')
      .single();

    if (insertError) {
      const cached = await loadTodayBriefingProse(supabase, user.id, childId);
      if (cached) {
        const lines = cached.replace("[TODAY'S BRIEFING]\n", '').split('\n');
        return jsonResponse(req, {
          tip: lines.find((l) => l.startsWith('Tip: '))?.replace('Tip: ', '') ?? tip,
          encouragement:
            lines.find((l) => l.startsWith('Encouragement: '))?.replace('Encouragement: ', '') ??
            encouragement,
          briefing_date: today,
          cached: true,
        });
      }
      throw insertError;
    }

    return jsonResponse(req, {
      tip: inserted.tip,
      encouragement: inserted.encouragement,
      briefing_date: inserted.briefing_date,
      cached: false,
    });
  } catch (error) {
    return jsonResponse(req, { error: (error as Error).message }, 500);
  }
});
