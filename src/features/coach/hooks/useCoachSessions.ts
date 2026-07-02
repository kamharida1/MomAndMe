import { useCallback } from 'react';
import { env } from '@/core/config';
import { useAppStore, useAuthStore } from '@/core/stores';
import {
  coachApi,
  type RemoteCoachMessage,
  type RemoteCoachSession,
} from '@/features/coach/api/coach-api';
import {
  mapRemoteMessage,
  mapRemoteSession,
  previewFromMessages,
} from '@/features/coach/lib/coach-mappers';
import { isRemoteSessionId, resolveCoachChildId } from '@/features/coach/lib/session-id';
import { useCoachStore } from '@/features/coach/stores/coach-store';
import type { CoachMode, CoachTone } from '@/features/coach/stores/coach-store';

export function useCoachRemoteEnabled(): boolean {
  const user = useAuthStore((s) => s.user);
  return env.aiCoachEnabled && !!user?.id;
}

export function useCoachSessions() {
  const user = useAuthStore((s) => s.user);
  const activeChildId = useAppStore((s) => s.activeChildId);
  const useRemote = useCoachRemoteEnabled();
  const {
    hydrateSessions,
    registerSession,
    setSessionMessages,
    createSession: createLocalSession,
    archiveSession: archiveLocalSession,
    clearHistory: clearLocalHistory,
    updateSession,
  } = useCoachStore();

  const syncSessions = useCallback(async () => {
    if (!useRemote || !user?.id) return;
    const rows = await coachApi.getSessions(user.id);
    const active = rows.filter((r) => !r.is_archived);
    const previews = await Promise.all(
      active.slice(0, 12).map(async (row) => {
        try {
          const msgs = await coachApi.getMessages(row.id);
          return { id: row.id, preview: previewFromMessages(msgs.map(mapRemoteMessage)) };
        } catch {
          return { id: row.id, preview: row.title };
        }
      })
    );
    const previewById = new Map(previews.map((p) => [p.id, p.preview]));
    const mapped = active.map((row: RemoteCoachSession) =>
      mapRemoteSession(row, { preview: previewById.get(row.id) })
    );
    hydrateSessions(mapped);
  }, [hydrateSessions, useRemote, user?.id]);

  const createSession = useCallback(
    async (title: string, childId?: string) => {
      const resolvedChildId = resolveCoachChildId(childId ?? activeChildId ?? undefined);
      if (useRemote && user?.id) {
        const row = await coachApi.createSession(user.id, title, resolvedChildId);
        const session = mapRemoteSession(row);
        registerSession(session);
        return row.id;
      }
      return createLocalSession(title, resolvedChildId);
    },
    [activeChildId, createLocalSession, registerSession, useRemote, user?.id]
  );

  const loadMessages = useCallback(
    async (sessionId: string) => {
      if (!useRemote || !isRemoteSessionId(sessionId)) return;
      const rows = await coachApi.getMessages(sessionId);
      const messages = rows.map((row: RemoteCoachMessage) => mapRemoteMessage(row));
      setSessionMessages(sessionId, messages);
      if (messages.length > 0) {
        updateSession(sessionId, { preview: previewFromMessages(messages) });
      }
    },
    [setSessionMessages, updateSession, useRemote]
  );

  const archiveSession = useCallback(
    async (sessionId: string) => {
      archiveLocalSession(sessionId);
      if (useRemote && isRemoteSessionId(sessionId)) {
        await coachApi.archiveSession(sessionId);
      }
    },
    [archiveLocalSession, useRemote]
  );

  const clearHistory = useCallback(
    async (sessionId: string) => {
      clearLocalHistory(sessionId);
      if (useRemote && isRemoteSessionId(sessionId)) {
        await coachApi.clearMessages(sessionId);
      }
    },
    [clearLocalHistory, useRemote]
  );

  const persistSessionSettings = useCallback(
    async (sessionId: string, settings: { childId?: string; tone?: CoachTone; mode?: CoachMode }) => {
      if (!useRemote || !isRemoteSessionId(sessionId)) return;
      await coachApi.updateConversation(sessionId, {
        child_id: resolveCoachChildId(settings.childId) ?? null,
        coach_tone: settings.tone,
        coach_mode: settings.mode,
      });
    },
    [useRemote]
  );

  return {
    useRemote,
    syncSessions,
    createSession,
    loadMessages,
    archiveSession,
    clearHistory,
    persistSessionSettings,
  };
}
