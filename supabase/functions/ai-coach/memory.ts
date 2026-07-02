import type { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';
import type OpenAI from 'https://esm.sh/openai@4';

export interface MemoryFact {
  fact_key: string;
  fact_value: string;
  confidence?: number;
}

export async function loadUserMemoryProse(
  supabase: SupabaseClient,
  userId: string,
  childId?: string
): Promise<string> {
  let query = supabase
    .from('coach_user_memory')
    .select('fact_key, fact_value')
    .eq('user_id', userId)
    .is('deleted_at', null)
    .order('updated_at', { ascending: false })
    .limit(8);

  if (childId) {
    query = query.or(`child_id.is.null,child_id.eq.${childId}`);
  }

  const { data } = await query;
  if (!data?.length) return '';

  const lines = data.map(
    (f: { fact_key: string; fact_value: string }) => `- ${f.fact_key}: ${f.fact_value}`
  );
  return `[MEMORY]\n${lines.join('\n')}`;
}

export async function extractAndSaveMemory(
  supabase: SupabaseClient,
  openai: OpenAI,
  userId: string,
  childId: string | undefined,
  userMessage: string,
  assistantReply: string
) {
  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      max_tokens: 200,
      temperature: 0.2,
      response_format: { type: 'json_object' },
      messages: [
        {
          role: 'system',
          content: `Extract 0-2 durable facts about this parent/child from the exchange.
Return JSON: { "facts": [{ "fact_key": "short_snake_case", "fact_value": "plain sentence" }] }
Only include stable preferences, routines, or concerns — not one-off questions.
If nothing worth remembering, return { "facts": [] }.`,
        },
        {
          role: 'user',
          content: `User: ${userMessage}\nAssistant: ${assistantReply}`,
        },
      ],
    });

    const raw = completion.choices[0]?.message?.content;
    if (!raw) return;

    const parsed = JSON.parse(raw) as { facts?: MemoryFact[] };
    const facts = parsed.facts ?? [];

    for (const fact of facts.slice(0, 2)) {
      if (!fact.fact_key?.trim() || !fact.fact_value?.trim()) continue;
      const factKey = fact.fact_key.trim().slice(0, 80);

      let staleQuery = supabase
        .from('coach_user_memory')
        .update({ deleted_at: new Date().toISOString() })
        .eq('user_id', userId)
        .eq('fact_key', factKey)
        .is('deleted_at', null);

      staleQuery = childId ? staleQuery.eq('child_id', childId) : staleQuery.is('child_id', null);
      await staleQuery;

      await supabase.from('coach_user_memory').insert({
        user_id: userId,
        child_id: childId ?? null,
        fact_key: factKey,
        fact_value: fact.fact_value.trim().slice(0, 300),
        source: 'conversation',
        confidence: fact.confidence ?? 0.8,
      });
    }
  } catch {
    // Non-blocking
  }
}

export async function loadTodayBriefingProse(
  supabase: SupabaseClient,
  userId: string,
  childId?: string
): Promise<string> {
  const today = new Date().toISOString().slice(0, 10);

  let query = supabase
    .from('coach_daily_briefings')
    .select('tip, encouragement')
    .eq('user_id', userId)
    .eq('briefing_date', today)
    .limit(1);

  if (childId) {
    query = query.eq('child_id', childId);
  } else {
    query = query.is('child_id', null);
  }

  const { data } = await query.maybeSingle();
  if (!data) return '';

  return `[TODAY'S BRIEFING]\nTip: ${data.tip}\nEncouragement: ${data.encouragement}`;
}
