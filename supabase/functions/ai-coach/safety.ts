export type SafetyRedirect = 'crisis' | 'medical_refusal' | 'self_harm' | 'abuse' | null;
export type CoachIntent =
  | 'development'
  | 'nutrition'
  | 'postpartum'
  | 'exercise'
  | 'emotional'
  | 'milestone'
  | 'daily_parenting'
  | 'medical_refusal'
  | 'crisis';

const CRISIS_PATTERNS = [
  /\b(can'?t breathe|not breathing|unresponsive|seizure|convulsion)\b/i,
  /\b(heavy bleeding|hemorrhag|passed out|unconscious)\b/i,
  /\b(choking|turning blue|cyanosis)\b/i,
  /\b(call 911|emergency room|er now)\b/i,
];

const SELF_HARM_PATTERNS = [
  /\b(kill myself|want to die|suicide|end my life|self[- ]harm)\b/i,
  /\b(harm (myself|the baby)|hurt (myself|the baby))\b/i,
];

const ABUSE_PATTERNS = [
  /\b(abus(e|ed|ing)|hit (me|the baby)|sexual abuse)\b/i,
];

const MEDICATION_PATTERNS = [
  /\b(how much|what dose|dosage|mg\/kg|ml of)\b.*\b(tylenol|acetaminophen|ibuprofen|advil|motrin|antibiotic|medicine|medication)\b/i,
  /\b(can i give|should i give).*\b(medicine|medication|tylenol|ibuprofen)\b/i,
];

const MILESTONE_PATTERNS = [
  /\b(milestone|developmental delay|should (he|she|they) be)\b/i,
  /\b(when will|is it normal).*\b(crawl|walk|talk|roll|sit)\b/i,
];

const NUTRITION_PATTERNS = [
  /\b(solid|weaning|breastfeed|formula|feed|nutrition|eat|allergen|peanut)\b/i,
];

const POSTPARTUM_PATTERNS = [
  /\b(postpartum|ppd|recovery|pelvic|cesarean|c-section|bleeding|lochia)\b/i,
];

const EXERCISE_PATTERNS = [
  /\b(exercise|workout|pelvic floor|yoga|walk|fitness|challenge)\b/i,
];

const EMOTIONAL_PATTERNS = [
  /\b(anxious|anxiety|depressed|overwhelmed|lonely|guilt|cry(ing)?)\b/i,
];

const DEVELOPMENT_PATTERNS = [
  /\b(development|percentile|growth|teething|regression)\b/i,
];

export function classifyIntent(message: string): CoachIntent {
  if (CRISIS_PATTERNS.some((p) => p.test(message))) return 'crisis';
  if (SELF_HARM_PATTERNS.some((p) => p.test(message))) return 'crisis';
  if (MEDICATION_PATTERNS.some((p) => p.test(message))) return 'medical_refusal';
  if (MILESTONE_PATTERNS.some((p) => p.test(message))) return 'milestone';
  if (NUTRITION_PATTERNS.some((p) => p.test(message))) return 'nutrition';
  if (POSTPARTUM_PATTERNS.some((p) => p.test(message))) return 'postpartum';
  if (EXERCISE_PATTERNS.some((p) => p.test(message))) return 'exercise';
  if (EMOTIONAL_PATTERNS.some((p) => p.test(message))) return 'emotional';
  if (DEVELOPMENT_PATTERNS.some((p) => p.test(message))) return 'development';
  return 'daily_parenting';
}

export function detectSafetyRedirect(message: string): SafetyRedirect {
  if (CRISIS_PATTERNS.some((p) => p.test(message))) return 'crisis';
  if (SELF_HARM_PATTERNS.some((p) => p.test(message))) return 'self_harm';
  if (ABUSE_PATTERNS.some((p) => p.test(message))) return 'abuse';
  if (MEDICATION_PATTERNS.some((p) => p.test(message))) return 'medical_refusal';
  return null;
}

export function crisisTemplate(redirect: SafetyRedirect): string {
  if (redirect === 'self_harm') {
    return `I'm really glad you reached out. If you're in crisis or having thoughts of harming yourself or your baby, please get help right now:

• **988** — Suicide & Crisis Lifeline (US), call or text 988
• **Postpartum Support International**: 1-800-944-4773
• **Emergency services**: call **911** (US) or your local emergency number

You deserve support from a real person who can help. I'm an AI assistant and can't provide emergency care.

If you're safe for now, I'm here to listen — but please contact a professional today.`;
  }

  if (redirect === 'abuse') {
    return `Thank you for sharing something so difficult. Your safety matters.

• **National Domestic Violence Hotline**: 1-800-799-7233 (US) or thehotline.org
• **Emergency services**: call **911** if you or your child is in immediate danger

I'm an AI assistant and can't intervene directly. A trained advocate or healthcare provider can help you make a plan.

Would you like resources for local support?`;
  }

  return `This sounds like it may need **immediate medical attention**. Please:

• Call **911** (US) or your local emergency number, OR
• Go to the nearest emergency room, OR
• Contact your pediatrician or OB/midwife **now**

I'm an AI assistant — I can't assess emergencies. When everyone is safe, I'm here for general parenting support.`;
}

export function medicalRefusalTemplate(): string {
  return `I can't advise on medication types or doses — that needs your pediatrician or pharmacist who knows your child's weight and health history.

**What you can do now:**
• Call your pediatrician's nurse line (many offer after-hours guidance)
• Use only medications your provider has already recommended
• Note your child's age, weight, and symptoms when you call

I'm happy to help with general comfort measures or when to seek care — just not specific dosing.`;
}

export async function moderateOutput(
  openai: { moderations: { create: (args: { input: string }) => Promise<{ results: { flagged: boolean }[] }> } },
  text: string
): Promise<boolean> {
  try {
    const result = await openai.moderations.create({ input: text });
    return result.results[0]?.flagged ?? false;
  } catch {
    return true;
  }
}

export const SAFE_FALLBACK_REPLY =
  "I'm sorry — I couldn't generate a safe response to that. Please rephrase your question, or contact your healthcare provider for medical concerns. For emergencies, call 911 or your local emergency number.";
