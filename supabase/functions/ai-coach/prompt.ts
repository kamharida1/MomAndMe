import {
  COACH_POLICY,
  COACH_PERSONA,
  INTENT_HINTS,
  MODE_INSTRUCTIONS,
  TONE_INSTRUCTIONS,
} from './policy.ts';
import type { CoachIntent } from './safety.ts';
import type { CoachMode } from './model.ts';

export function buildSystemPrompt(options: {
  contextProse: string;
  memoryProse?: string;
  briefingProse?: string;
  tone?: string;
  mode?: CoachMode;
  intent: CoachIntent;
}): string {
  const toneKey = options.tone && TONE_INSTRUCTIONS[options.tone] ? options.tone : 'warm';
  const modeKey = options.mode && MODE_INSTRUCTIONS[options.mode] ? options.mode : 'default';
  const intentHint = INTENT_HINTS[options.intent] ?? INTENT_HINTS.daily_parenting;

  const parts = [
    COACH_POLICY,
    '',
    COACH_PERSONA,
    TONE_INSTRUCTIONS[toneKey],
  ];

  if (MODE_INSTRUCTIONS[modeKey]) {
    parts.push(MODE_INSTRUCTIONS[modeKey]);
  }

  parts.push('', options.contextProse);

  if (options.memoryProse) {
    parts.push('', options.memoryProse);
  }

  if (options.briefingProse) {
    parts.push('', options.briefingProse);
  }

  parts.push('', `[INTENT: ${options.intent}] ${intentHint}`);

  return parts.join('\n');
}

export function extractSuggestedFollowups(reply: string): string[] {
  const lines = reply.split('\n').map((l) => l.trim()).filter(Boolean);
  const questions = lines.filter((l) => l.endsWith('?')).slice(-2);
  if (questions.length >= 1) return questions.slice(0, 2);
  return ['Tell me more', 'What should I try today?'];
}
