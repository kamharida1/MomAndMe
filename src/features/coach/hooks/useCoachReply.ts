import { useCallback, useEffect, useRef, useState } from 'react';
import { env } from '@/core/config';
import { shouldUseMockData } from '@/core/config/mock-data';
import { captureError } from '@/core/lib/error-monitoring';
import { useAppStore, useAuthStore } from '@/core/stores';
import { coachApi } from '@/features/coach/api/coach-api';
import type { CoachDailyBriefing } from '@/features/coach/api/coach-api';
import { mapRemoteMessage } from '@/features/coach/lib/coach-mappers';
import { MOCK_COACH_REPLY } from '@/features/coach/data/coach-mock';
import { useCoachStore, type CoachMode, type CoachTone } from '@/features/coach/stores/coach-store';
import { isRemoteSessionId } from '@/features/coach/lib/session-id';
import { useCoachRemoteEnabled } from '@/features/coach/hooks/useCoachSessions';

export type CoachReplyError =
  | 'offline'
  | 'unavailable'
  | 'rate_limit'
  | 'filtered'
  | 'premium'
  | 'unknown';

export class CoachReplyFailure extends Error {
  constructor(
    public code: CoachReplyError,
    message: string
  ) {
    super(message);
  }
}

function parseApiError(error: unknown): CoachReplyFailure {
  const message = error instanceof Error ? error.message.toLowerCase() : '';
  if (message.includes('rate') || message.includes('429')) {
    return new CoachReplyFailure('rate_limit', 'You have reached the message limit. Try again in an hour.');
  }
  if (message.includes('premium') || message.includes('subscription')) {
    return new CoachReplyFailure('premium', 'AI Coach is a Premium feature. Upgrade to continue.');
  }
  if (message.includes('filter') || message.includes('moderation') || message.includes('policy')) {
    return new CoachReplyFailure('filtered', 'This message could not be processed. Please rephrase.');
  }
  if (message.includes('network') || message.includes('fetch')) {
    return new CoachReplyFailure('unavailable', 'AI coach is temporarily unavailable.');
  }
  return new CoachReplyFailure('unavailable', 'Could not get a reply. Please try again.');
}

async function streamMockReply(
  messageId: string,
  fullText: string,
  onChunk: (content: string) => void
) {
  const words = fullText.split(' ');
  let built = '';
  for (let i = 0; i < words.length; i++) {
    built += (i === 0 ? '' : ' ') + words[i];
    onChunk(built);
    await new Promise((r) => setTimeout(r, 35));
  }
}

export interface CoachReplyResult {
  suggestedFollowups?: string[];
  safetyRedirect?: string | null;
}

export function useCoachReply() {
  const { addAssistantReply, updateMessageContent, setSessionMessages, removeMessage } =
    useCoachStore();
  const user = useAuthStore((s) => s.user);
  const onboardingGoals = useAppStore((s) => s.onboardingGoals);
  const useRemote = useCoachRemoteEnabled();
  const streamAbortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      streamAbortRef.current?.abort();
    };
  }, []);

  const sendCoachReply = async (
    sessionId: string,
    userMessage: string,
    options?: { childId?: string; tone?: CoachTone; mode?: CoachMode }
  ): Promise<CoachReplyResult> => {
    const useApi =
      env.aiCoachEnabled && !!user?.id && useRemote && isRemoteSessionId(sessionId);

    if (useApi) {
      const msg = addAssistantReply(sessionId, '');
      streamAbortRef.current?.abort();
      const controller = new AbortController();
      streamAbortRef.current = controller;

      try {
        let result: CoachReplyResult = {};
        let built = '';

        await new Promise<void>((resolve, reject) => {
          void coachApi.streamMessage(
            {
              sessionId,
              message: userMessage,
              childId: options?.childId,
              tone: options?.tone,
              mode: options?.mode,
              goals: onboardingGoals.length ? onboardingGoals : undefined,
            },
            {
              onChunk: (text) => {
                built += text;
                updateMessageContent(msg.id, built);
              },
              onDone: async (response) => {
                updateMessageContent(msg.id, response.reply);
                result = {
                  suggestedFollowups: response.suggested_followups,
                  safetyRedirect: response.safety_redirect,
                };
                resolve();
              },
              onError: (error) => reject(error),
            },
            { signal: controller.signal }
          );
        });

        const rows = await coachApi.getMessages(sessionId);
        setSessionMessages(sessionId, rows.map(mapRemoteMessage));
        return result;
      } catch (error) {
        if (error instanceof DOMException && error.name === 'AbortError') {
          removeMessage(msg.id);
          return {};
        }
        captureError(error, { feature: 'coach', sessionId });
        removeMessage(msg.id);
        throw parseApiError(error);
      }
    }

    if (userMessage.toLowerCase().includes('rate limit')) {
      throw new CoachReplyFailure('rate_limit', 'You have reached the message limit. Try again in an hour.');
    }

    if (!shouldUseMockData()) {
      throw new CoachReplyFailure(
        'unavailable',
        'AI Coach requires a connection to our servers. Check your network and try again.'
      );
    }

    const reply = MOCK_COACH_REPLY(userMessage);
    const msg = addAssistantReply(sessionId, '');
    await streamMockReply(msg.id, reply, (content) => updateMessageContent(msg.id, content));
    return {};
  };

  return { sendCoachReply };
}

export function useCoachDailyBriefing(childId?: string) {
  const useRemote = useCoachRemoteEnabled();
  const [briefing, setBriefing] = useState<CoachDailyBriefing | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    if (!useRemote) return;
    setLoading(true);
    setError(null);
    try {
      const data = await coachApi.getDailyBriefing(childId);
      setBriefing(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load briefing');
    } finally {
      setLoading(false);
    }
  }, [childId, useRemote]);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  return { briefing, loading, error, refresh };
}
