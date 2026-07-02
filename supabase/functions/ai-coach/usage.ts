import type { SupabaseClient } from 'https://esm.sh/@supabase/supabase-js@2';
import type OpenAI from 'https://esm.sh/openai@4';

export async function logCoachUsage(
  supabase: SupabaseClient,
  row: {
    userId: string;
    conversationId: string;
    messageId: string | null;
    model: string;
    promptTokens: number | null;
    completionTokens: number | null;
    intent: string;
    coachMode: string;
    streamed: boolean;
  }
) {
  const total =
    row.promptTokens != null && row.completionTokens != null
      ? row.promptTokens + row.completionTokens
      : null;

  await supabase.from('ai_coach_usage_logs').insert({
    user_id: row.userId,
    conversation_id: row.conversationId,
    message_id: row.messageId,
    model: row.model,
    prompt_tokens: row.promptTokens,
    completion_tokens: row.completionTokens,
    total_tokens: total,
    intent: row.intent,
    coach_mode: row.coachMode,
    streamed: row.streamed,
  });
}

export async function maybeUpdateSessionSummary(
  supabase: SupabaseClient,
  openai: OpenAI,
  sessionId: string,
  history: { role: string; content: string }[]
) {
  const { data: conv } = await supabase
    .from('ai_conversations')
    .select('summary, message_count')
    .eq('id', sessionId)
    .maybeSingle();

  if (!conv || (conv.message_count ?? 0) < 4) return;

  const transcript = history
    .slice(-10)
    .map((m) => `${m.role}: ${m.content}`)
    .join('\n');

  try {
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      max_tokens: 120,
      temperature: 0.3,
      messages: [
        {
          role: 'system',
          content:
            'Summarize this parenting coach conversation in 2-3 concise sentences for future context. Focus on topics discussed and advice given. No bullet points.',
        },
        { role: 'user', content: transcript },
      ],
    });

    const summary = completion.choices[0]?.message?.content?.trim();
    if (!summary) return;

    await supabase.from('ai_conversations').update({ summary }).eq('id', sessionId);
  } catch {
    // Non-blocking — summary is best-effort
  }
}
