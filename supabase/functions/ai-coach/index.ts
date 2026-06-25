import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import OpenAI from 'https://esm.sh/openai@4';

const SYSTEM_PROMPT = `You are Mama & Me AI Coach — a warm, evidence-based parenting assistant for mothers from childbirth through their child's adolescence.

Guidelines:
- Provide practical, compassionate advice grounded in pediatric and postpartum best practices
- Always recommend consulting a healthcare provider for medical concerns
- Tailor responses to the child's age and developmental stage when provided
- Cover: bonding, feeding, sleep, development, postpartum recovery, nutrition, and emotional wellbeing
- Keep responses concise (2-4 paragraphs max) and actionable
- Never diagnose medical conditions or prescribe medications
- Be culturally sensitive and non-judgmental`;

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
      },
    });
  }

  try {
    const authHeader = req.headers.get('Authorization');
    if (!authHeader) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }

    const supabase = createClient(
      Deno.env.get('SUPABASE_URL')!,
      Deno.env.get('SUPABASE_ANON_KEY')!,
      { global: { headers: { Authorization: authHeader } } }
    );

    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) {
      return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
    }

    const { sessionId, message, childId } = await req.json();

    // Rate limit: check message count in last hour
    const oneHourAgo = new Date(Date.now() - 3600000).toISOString();
    const { count } = await supabase
      .from('coach_messages')
      .select('*', { count: 'exact', head: true })
      .eq('role', 'user')
      .gte('created_at', oneHourAgo)
      .in('session_id', (
        await supabase.from('coach_sessions').select('id').eq('user_id', user.id)
      ).data?.map((s: { id: string }) => s.id) ?? []);

    if ((count ?? 0) >= 20) {
      return new Response(JSON.stringify({ error: 'Rate limit exceeded' }), { status: 429 });
    }

    // Save user message
    await supabase.from('coach_messages').insert({
      session_id: sessionId,
      role: 'user',
      content: message,
    });

    // Fetch conversation history
    const { data: history } = await supabase
      .from('coach_messages')
      .select('role, content')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true })
      .limit(20);

    // Optional child context
    let childContext = '';
    if (childId) {
      const { data: child } = await supabase
        .from('children')
        .select('name, birth_date')
        .eq('id', childId)
        .single();
      if (child) {
        childContext = `\nChild context: ${child.name}, born ${child.birth_date}.`;
      }
    }

    const openai = new OpenAI({ apiKey: Deno.env.get('OPENAI_API_KEY')! });

    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        { role: 'system', content: SYSTEM_PROMPT + childContext },
        ...(history ?? []).map((m: { role: string; content: string }) => ({
          role: m.role as 'user' | 'assistant' | 'system',
          content: m.content,
        })),
      ],
      max_tokens: 800,
      temperature: 0.7,
    });

    const reply = completion.choices[0]?.message?.content ?? 'I apologize, I could not generate a response. Please try again.';

    const { data: savedMessage } = await supabase
      .from('coach_messages')
      .insert({ session_id: sessionId, role: 'assistant', content: reply })
      .select()
      .single();

    await supabase
      .from('coach_sessions')
      .update({ updated_at: new Date().toISOString() })
      .eq('id', sessionId);

    return new Response(
      JSON.stringify({ reply, messageId: savedMessage?.id }),
      { headers: { 'Content-Type': 'application/json' } }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: (error as Error).message }),
      { status: 500 }
    );
  }
});
