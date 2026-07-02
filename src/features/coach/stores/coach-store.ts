import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { RESOURCE_LIMITS } from '@/core/limits';
import { trimNewest } from '@/shared/utils/bounded-collection';
import { runMockSeed } from '@/core/config/mock-data';
import { useAuthStore, useAppStore } from '@/core/stores';
import { generateCoachSessions } from '@/mock-data/generators/platform';
import { resolveChildProfileForSeed } from '@/mock-data/resolve-child';
import { INPUT_LIMITS, sanitizeText } from '@/shared/utils/input-safety';

export type CoachTone = 'warm' | 'concise' | 'clinical';
export type CoachMode = 'default' | 'teen_roleplay' | 'milestone_deepdive';

export interface CoachSession {
  id: string;
  title: string;
  childId?: string;
  tone: CoachTone;
  mode: CoachMode;
  archived: boolean;
  updatedAt: string;
  preview: string;
}

export interface CoachMessage {
  id: string;
  sessionId: string;
  role: 'user' | 'assistant';
  content: string;
  createdAt: string;
}


function buildCoachSeed() {
  const { MOCK_WORLD } = require('@/mock-data/world') as typeof import('@/mock-data/world');
  const userId = useAuthStore.getState().user?.id;
  if (userId && MOCK_WORLD.coachByUserId[userId]) {
    return MOCK_WORLD.coachByUserId[userId];
  }

  const childProfiles = useAppStore.getState().children.map((child) =>
    resolveChildProfileForSeed(child.id)
  );
  return generateCoachSessions(userId ?? 'local-user', childProfiles);
}
interface CoachStore {
  sessions: CoachSession[];
  messages: CoachMessage[];
  seedIfEmpty: () => void;
  hydrateSessions: (sessions: CoachSession[]) => void;
  registerSession: (session: CoachSession) => void;
  setSessionMessages: (sessionId: string, messages: CoachMessage[]) => void;
  getSessions: (includeArchived?: boolean) => CoachSession[];
  getSession: (id: string) => CoachSession | null;
  createSession: (title: string, childId?: string) => string;
  archiveSession: (id: string) => void;
  updateSession: (id: string, updates: Partial<Pick<CoachSession, 'title' | 'childId' | 'tone' | 'mode' | 'preview'>>) => void;
  clearHistory: (sessionId: string) => void;
  getMessages: (sessionId: string) => CoachMessage[];
  sendMessage: (sessionId: string, content: string) => CoachMessage;
  addAssistantReply: (sessionId: string, content: string) => CoachMessage;
  updateMessageContent: (messageId: string, content: string) => void;
  removeMessage: (messageId: string) => void;
}

function boundCoachData(sessions: CoachSession[], messages: CoachMessage[]) {
  const boundedSessions = trimNewest(
    [...sessions].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
    RESOURCE_LIMITS.COACH_SESSIONS_MAX
  );
  const allowedIds = new Set(boundedSessions.map((session) => session.id));
  const boundedMessages = trimNewest(
    messages
      .filter((message) => allowedIds.has(message.sessionId))
      .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    RESOURCE_LIMITS.COACH_MESSAGES_MAX
  );
  return { sessions: boundedSessions, messages: boundedMessages };
}

export const useCoachStore = create<CoachStore>()(
  persist(
    (set, get) => ({
      sessions: [],
      messages: [],
      seedIfEmpty: () => {
        runMockSeed(() => {
          if (get().sessions.length === 0) {
            const seed = buildCoachSeed();
            set(boundCoachData(seed.sessions, seed.messages));
          }
        });
      },
      hydrateSessions: (sessions) => {
        const existing = get().sessions;
        const toneById = new Map(existing.map((s) => [s.id, s.tone]));
        const modeById = new Map(existing.map((s) => [s.id, s.mode]));
        const previewById = new Map(existing.map((s) => [s.id, s.preview]));
        set({
          sessions: sessions.map((s) => ({
            ...s,
            tone: toneById.get(s.id) ?? s.tone,
            mode: modeById.get(s.id) ?? s.mode,
            preview: previewById.get(s.id) ?? s.preview,
          })),
        });
      },
      registerSession: (session) =>
        set(
          boundCoachData(
            [session, ...get().sessions.filter((s) => s.id !== session.id)],
            get().messages
          )
        ),
      setSessionMessages: (sessionId, messages) => {
        const others = get().messages.filter((m) => m.sessionId !== sessionId);
        set(boundCoachData(get().sessions, [...others, ...messages]));
      },
      getSessions: (includeArchived = false) =>
        get()
          .sessions.filter((s) => includeArchived || !s.archived)
          .sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)),
      getSession: (id) => get().sessions.find((s) => s.id === id) ?? null,
      createSession: (title, childId) => {
        const id = `cs-${Date.now()}`;
        const welcome: CoachMessage = {
          id: `cm-${Date.now()}`,
          sessionId: id,
          role: 'assistant',
          content: `Hi! Let's talk about "${title}". What would you like to know?`,
          createdAt: new Date().toISOString(),
        };
        set(
          boundCoachData(
            [
              {
                id,
                title,
                childId,
                tone: 'warm',
                mode: 'default',
                archived: false,
                updatedAt: new Date().toISOString(),
                preview: 'New conversation',
              },
              ...get().sessions,
            ],
            [welcome, ...get().messages]
          )
        );
        return id;
      },
      archiveSession: (id) =>
        set({
          sessions: get().sessions.map((s) =>
            s.id === id ? { ...s, archived: true } : s
          ),
        }),
      updateSession: (id, updates) =>
        set({
          sessions: get().sessions.map((s) =>
            s.id === id ? { ...s, ...updates, updatedAt: new Date().toISOString() } : s
          ),
        }),
      clearHistory: (sessionId) =>
        set({
          messages: get().messages.filter((m) => m.sessionId !== sessionId),
          sessions: get().sessions.map((s) =>
            s.id === sessionId
              ? { ...s, preview: 'Conversation cleared', updatedAt: new Date().toISOString() }
              : s
          ),
        }),
      getMessages: (sessionId) =>
        get()
          .messages.filter((m) => m.sessionId === sessionId)
          .sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
      sendMessage: (sessionId, content) => {
        const safeContent = sanitizeText(content.trim(), INPUT_LIMITS.COACH_MESSAGE_MAX);
        if (!safeContent) {
          throw new Error('Message cannot be empty.');
        }
        const userMsg: CoachMessage = {
          id: `cm-${Date.now()}`,
          sessionId,
          role: 'user',
          content: safeContent,
          createdAt: new Date().toISOString(),
        };
        set(
          boundCoachData(
            get().sessions.map((s) =>
              s.id === sessionId
                ? { ...s, preview: safeContent.slice(0, 60), updatedAt: new Date().toISOString() }
                : s
            ),
            [...get().messages, userMsg]
          )
        );
        return userMsg;
      },
      addAssistantReply: (sessionId, content) => {
        const safeContent = sanitizeText(content, INPUT_LIMITS.COACH_MESSAGE_MAX);
        const reply: CoachMessage = {
          id: `cm-${Date.now()}-a`,
          sessionId,
          role: 'assistant',
          content: safeContent,
          createdAt: new Date().toISOString(),
        };
        set(
          boundCoachData(
            get().sessions.map((s) =>
              s.id === sessionId
                ? { ...s, preview: safeContent.slice(0, 60) || s.preview, updatedAt: new Date().toISOString() }
                : s
            ),
            [...get().messages, reply]
          )
        );
        return reply;
      },
      updateMessageContent: (messageId, content) =>
        set({
          messages: get().messages.map((m) => (m.id === messageId ? { ...m, content } : m)),
          sessions: get().sessions.map((s) => {
            const msg = get().messages.find((m) => m.id === messageId);
            if (!msg || msg.sessionId !== s.id) return s;
            return { ...s, preview: content.slice(0, 60), updatedAt: new Date().toISOString() };
          }),
        }),
      removeMessage: (messageId) =>
        set({
          messages: get().messages.filter((m) => m.id !== messageId),
        }),
    }),
    { name: 'mama-me-coach', storage: createJSONStorage(() => AsyncStorage) }
  )
);
