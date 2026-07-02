import type { RemoteCoachMessage, RemoteCoachSession } from '@/features/coach/api/coach-api';
import type { CoachMessage, CoachMode, CoachSession, CoachTone } from '@/features/coach/stores/coach-store';

const COACH_TONES: CoachTone[] = ['warm', 'concise', 'clinical'];
const COACH_MODES: CoachMode[] = ['default', 'teen_roleplay', 'milestone_deepdive'];

function parseTone(value?: string | null): CoachTone {
  return COACH_TONES.includes(value as CoachTone) ? (value as CoachTone) : 'warm';
}

function parseMode(value?: string | null): CoachMode {
  return COACH_MODES.includes(value as CoachMode) ? (value as CoachMode) : 'default';
}

export function mapRemoteSession(
  row: RemoteCoachSession,
  local?: Partial<Pick<CoachSession, 'tone' | 'mode' | 'preview'>>
): CoachSession {
  return {
    id: row.id,
    title: row.title,
    childId: row.child_id ?? undefined,
    tone: local?.tone ?? parseTone(row.coach_tone),
    mode: local?.mode ?? parseMode(row.coach_mode),
    archived: row.is_archived,
    updatedAt: row.updated_at,
    preview: local?.preview ?? row.title,
  };
}

export function mapRemoteMessage(row: RemoteCoachMessage): CoachMessage {
  return {
    id: row.id,
    sessionId: row.session_id,
    role: row.role === 'assistant' ? 'assistant' : 'user',
    content: row.content,
    createdAt: row.created_at,
  };
}

export function previewFromMessages(messages: CoachMessage[]): string {
  const last = messages[messages.length - 1];
  return last?.content.slice(0, 60) ?? 'New conversation';
}
