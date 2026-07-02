import type { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';

export interface CoachContextPayload {
  mother: Record<string, unknown>;
  child: Record<string, unknown> | null;
  health: Record<string, unknown>;
  activity: Record<string, unknown>;
  session: Record<string, unknown>;
}

function ageFromBirthDate(birthDate: string): { months: number; label: string; stage: string } {
  const birth = new Date(birthDate);
  const now = new Date();
  const months = Math.max(
    0,
    (now.getFullYear() - birth.getFullYear()) * 12 + (now.getMonth() - birth.getMonth())
  );
  const years = Math.floor(months / 12);
  const rem = months % 12;

  let stage = 'infant';
  if (months < 1) stage = 'newborn';
  else if (months < 12) stage = 'infant';
  else if (months < 36) stage = 'toddler';
  else if (years < 5) stage = 'preschool';
  else if (years < 12) stage = 'school_age';
  else if (years < 13) stage = 'preteen';
  else stage = 'teen';

  const label = years > 0 ? `${years}y ${rem}m` : months > 0 ? `${months} months` : 'newborn';
  return { months, label, stage };
}

function weeksPostpartum(deliveryDate: string | null): number | null {
  if (!deliveryDate) return null;
  const days = Math.floor((Date.now() - new Date(deliveryDate).getTime()) / 86400000);
  return Math.max(1, Math.ceil(days / 7));
}

export async function buildCoachContext(
  supabase: SupabaseClient,
  userId: string,
  sessionId: string,
  childId?: string,
  clientGoals?: string[]
): Promise<{ prose: string; payload: CoachContextPayload }> {
  const [profileRes, motherRes, childRes, sessionRes, healthRes, challengesRes, feedingRes, sleepRes] =
    await Promise.all([
      supabase
        .from('profiles')
        .select('full_name, delivery_date, timezone, locale, subscription_tier')
        .eq('id', userId)
        .maybeSingle(),
      supabase
        .from('mothers')
        .select('breastfeeding_status, weeks_postpartum, recovery_stage, delivery_type')
        .eq('id', userId)
        .maybeSingle(),
      childId
        ? supabase
            .from('children')
            .select('id, name, birth_date, gender')
            .eq('id', childId)
            .eq('user_id', userId)
            .maybeSingle()
        : Promise.resolve({ data: null, error: null }),
      supabase
        .from('ai_conversations')
        .select('title, summary, child_id')
        .eq('id', sessionId)
        .eq('user_id', userId)
        .maybeSingle(),
      supabase
        .from('weight_logs')
        .select('mood, energy_level, sleep_hours, logged_at')
        .eq('mother_id', userId)
        .order('logged_at', { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from('challenge_progress')
        .select('current_day, streak_days, challenges(title)')
        .eq('user_id', userId)
        .is('completed_at', null)
        .is('deleted_at', null)
        .limit(3),
      childId
        ? supabase
            .from('feeding_logs')
            .select('id')
            .eq('child_id', childId)
            .gte('logged_at', new Date(Date.now() - 7 * 86400000).toISOString())
        : Promise.resolve({ data: [], error: null }),
      childId
        ? supabase
            .from('sleep_logs')
            .select('duration_minutes')
            .eq('child_id', childId)
            .gte('started_at', new Date(Date.now() - 7 * 86400000).toISOString())
        : Promise.resolve({ data: [], error: null }),
    ]);

  let milestonesAchieved: string[] = [];
  let milestonesUpcoming: string[] = [];

  if (childId) {
    const { data: achieved } = await supabase
      .from('milestones')
      .select('title')
      .eq('child_id', childId)
      .eq('status', 'achieved')
      .is('deleted_at', null)
      .order('achieved_at', { ascending: false })
      .limit(3);

    const { data: pending } = await supabase
      .from('milestones')
      .select('title')
      .eq('child_id', childId)
      .eq('status', 'pending')
      .is('deleted_at', null)
      .limit(3);

    milestonesAchieved = (achieved ?? []).map((m: { title: string }) => m.title);
    milestonesUpcoming = (pending ?? []).map((m: { title: string }) => m.title);
  }

  const profile = profileRes.data;
  const mother = motherRes.data;
  const child = childRes.data;
  const session = sessionRes.data;
  const health = healthRes.data;

  const wp =
    mother?.weeks_postpartum ??
    weeksPostpartum(profile?.delivery_date ?? null);

  const motherBlock: Record<string, unknown> = {
    weeks_postpartum: wp,
    breastfeeding_status: mother?.breastfeeding_status ?? 'unknown',
    recovery_stage: mother?.recovery_stage ?? null,
    delivery_type: mother?.delivery_type ?? null,
    goals: clientGoals?.length ? clientGoals : [],
    locale: profile?.locale ?? 'en',
    timezone: profile?.timezone ?? 'UTC',
    subscription_tier: profile?.subscription_tier ?? 'free',
  };

  let childBlock: Record<string, unknown> | null = null;
  if (child) {
    const age = ageFromBirthDate(child.birth_date);
    childBlock = {
      name: child.name,
      age_label: age.label,
      age_months: age.months,
      life_stage: age.stage,
      gender: child.gender ?? 'unspecified',
      milestones_achieved: milestonesAchieved,
      milestones_upcoming: milestonesUpcoming,
    };
  }

  const sleepLogs = sleepRes.data ?? [];
  const totalSleepMins = sleepLogs.reduce(
    (sum: number, s: { duration_minutes: number | null }) => sum + (s.duration_minutes ?? 0),
    0
  );
  const avgSleepHours =
    sleepLogs.length > 0 ? Math.round((totalSleepMins / sleepLogs.length / 60) * 10) / 10 : null;

  const activeChallenges = (challengesRes.data ?? []).map(
    (c: { challenges?: { title?: string }; current_day?: number; streak_days?: number }) => ({
      title: c.challenges?.title ?? 'Challenge',
      day: c.current_day,
      streak: c.streak_days,
    })
  );

  const healthBlock: Record<string, unknown> = {
    last_check_in_mood: health?.mood ?? null,
    last_check_in_energy: health?.energy_level ?? null,
    last_check_in_sleep_hours: health?.sleep_hours ?? null,
    last_check_in_days_ago: health?.logged_at
      ? Math.floor((Date.now() - new Date(health.logged_at).getTime()) / 86400000)
      : null,
    active_challenges: activeChallenges,
  };

  const activityBlock: Record<string, unknown> = {
    feeding_logs_last_7d: (feedingRes.data ?? []).length,
    avg_sleep_session_hours_7d: avgSleepHours,
  };

  const sessionBlock: Record<string, unknown> = {
    title: session?.title ?? 'Conversation',
    summary: session?.summary ?? null,
  };

  const payload: CoachContextPayload = {
    mother: motherBlock,
    child: childBlock,
    health: healthBlock,
    activity: activityBlock,
    session: sessionBlock,
  };

  const lines: string[] = ['[USER CONTEXT]'];

  if (wp) lines.push(`Mother: ${wp} weeks postpartum.`);
  if (mother?.breastfeeding_status) lines.push(`Feeding: ${mother.breastfeeding_status}.`);
  if (clientGoals?.length) lines.push(`Priorities: ${clientGoals.join(', ')}.`);
  if (health?.mood) lines.push(`Recent mood (1-5): ${health.mood}.`);
  if (activeChallenges.length) {
    lines.push(`Active challenges: ${activeChallenges.map((c) => c.title).join(', ')}.`);
  }

  if (childBlock) {
    lines.push(
      `Child ${childBlock.name}: ${childBlock.age_label}, stage ${childBlock.life_stage}${
        childBlock.gender ? `, gender ${childBlock.gender}` : ''
      }.`
    );
    if (milestonesAchieved.length) lines.push(`Achieved milestones: ${milestonesAchieved.join(', ')}.`);
    if (milestonesUpcoming.length) lines.push(`Upcoming milestones: ${milestonesUpcoming.join(', ')}.`);
    if (avgSleepHours) lines.push(`Recent sleep sessions avg ~${avgSleepHours}h (7d).`);
    if ((feedingRes.data ?? []).length) {
      lines.push(`Feeding logs in last 7 days: ${(feedingRes.data ?? []).length}.`);
    }
  }

  if (session?.summary) lines.push(`Earlier in this chat: ${session.summary}`);

  return { prose: lines.join('\n'), payload };
}
