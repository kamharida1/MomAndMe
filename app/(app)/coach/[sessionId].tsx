import { useEffect, useRef, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Share,
  TextInput,
  View,
} from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Button,
  ErrorState,
  LoadingSkeleton,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { useNetworkStatus } from '@/core/hooks/useNetworkStatus';
import { useActiveChild } from '@/features/child/hooks/useActiveChild';
import { useCoachStore } from '@/features/coach/stores/coach-store';
import { SUGGESTED_REPLIES } from '@/features/coach/data/coach-mock';
import {
  ChildContextChip,
  MessageBubble,
  SafetyNotice,
  SessionModeBadge,
  SuggestedReplies,
  TypingIndicator,
} from '@/features/coach/components/coach-components';
import { OfflineBanner } from '@/features/dashboard/components/dashboard-components';
import { CoachReplyFailure, useCoachReply } from '@/features/coach/hooks/useCoachReply';
import { useCoachSessions } from '@/features/coach/hooks/useCoachSessions';
import { resolveCoachChildId } from '@/features/coach/lib/session-id';

export default function CoachChatScreen() {
  const { sessionId } = useLocalSearchParams<{ sessionId?: string }>();
  const { colors, typography, radii } = useTheme();
  const { isOffline } = useNetworkStatus();
  const activeChild = useActiveChild();
  const scrollRef = useRef<ScrollView>(null);
  const { sendCoachReply } = useCoachReply();
  const { useRemote, loadMessages } = useCoachSessions();
  const {
    getSession,
    getMessages,
    sendMessage,
    updateSession,
  } = useCoachStore();

  const session = sessionId ? getSession(sessionId) : null;
  const messages = sessionId ? getMessages(sessionId) : [];
  const [input, setInput] = useState('');
  const [streaming, setStreaming] = useState(false);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [error, setError] = useState<{ message: string; retryText?: string } | null>(null);
  const [pendingRetry, setPendingRetry] = useState<string | null>(null);
  const [suggestedFollowups, setSuggestedFollowups] = useState<string[]>([]);
  const [lastSafetyRedirect, setLastSafetyRedirect] = useState<string | null>(null);

  useEffect(() => {
    if (!sessionId || !useRemote) return;
    let cancelled = false;
    setLoadingMessages(true);
    void loadMessages(sessionId)
      .catch(() => {
        if (!cancelled) {
          setError({ message: 'Could not load messages. Pull to refresh by reopening.' });
        }
      })
      .finally(() => {
        if (!cancelled) setLoadingMessages(false);
      });
    return () => {
      cancelled = true;
    };
  }, [sessionId, useRemote, loadMessages]);

  useEffect(() => {
    if (session && activeChild && !session.childId) {
      const childId = resolveCoachChildId(activeChild.id);
      if (childId) updateSession(session.id, { childId });
    }
  }, [session, activeChild, updateSession]);

  if (!sessionId || !session) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Coach" showBack />
        <ErrorState title="Session not found" message="This conversation could not be loaded." />
      </AnimatedScreen>
    );
  }

  const deliverReply = async (text: string) => {
    setError(null);
    setPendingRetry(null);
    setStreaming(true);
    try {
      if (isOffline) {
        throw new CoachReplyFailure('offline', 'Saved offline — coach reply will appear when connected.');
      }
      const result = await sendCoachReply(sessionId, text, {
        childId: activeChild?.id,
        tone: session.tone,
        mode: session.mode,
      });
      if (result.suggestedFollowups?.length) {
        setSuggestedFollowups(result.suggestedFollowups);
      }
      if (result.safetyRedirect) {
        setLastSafetyRedirect(result.safetyRedirect);
      }
      scrollRef.current?.scrollToEnd({ animated: true });
    } catch (err) {
      const failure = err instanceof CoachReplyFailure ? err : new CoachReplyFailure('unknown', 'Could not get a reply.');
      setError({ message: failure.message, retryText: text });
      setPendingRetry(text);
    } finally {
      setStreaming(false);
    }
  };

  const handleSend = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || streaming) return;
    try {
      sendMessage(sessionId, trimmed);
    } catch {
      return;
    }
    setInput('');
    await deliverReply(trimmed);
  };

  const handleRetry = () => {
    if (!pendingRetry) return;
    void deliverReply(pendingRetry);
  };

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title={session.title} showBack subtitle="AI parenting coach" />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={80}
      >
        <AnimatedScreenBody className="flex-1 pt-2">
          {isOffline ? (
            <OfflineBanner message="Offline — messages are saved locally." />
          ) : null}

          {activeChild ? <ChildContextChip childName={activeChild.name} /> : null}
          <SessionModeBadge mode={session.mode} />
          {lastSafetyRedirect ? <SafetyNotice type={lastSafetyRedirect} /> : null}

          {loadingMessages ? (
            <LoadingSkeleton message="Loading messages…" />
          ) : null}

          <ScrollView
            ref={scrollRef}
            className="flex-1 mb-2"
            showsVerticalScrollIndicator={false}
            onContentSizeChange={() => scrollRef.current?.scrollToEnd({ animated: true })}
          >
            {messages.map((msg) => (
              <View key={msg.id}>
                <MessageBubble
                  role={msg.role}
                  content={msg.content}
                  streaming={streaming && msg.role === 'assistant' && msg === messages[messages.length - 1]}
                />
                {msg.role === 'assistant' && msg.content ? (
                  <View style={{ flexDirection: 'row', gap: 12, marginBottom: 8, marginLeft: 4 }}>
                    <Button
                      title="Copy"
                      size="sm"
                      variant="ghost"
                      onPress={() => void Share.share({ message: msg.content })}
                    />
                    <Button
                      title="Report"
                      size="sm"
                      variant="ghost"
                      onPress={() => Alert.alert('Report', "Thanks — we'll review this response.")}
                    />
                  </View>
                ) : null}
              </View>
            ))}
            {streaming && messages[messages.length - 1]?.role !== 'assistant' ? <TypingIndicator /> : null}
          </ScrollView>

          {error ? (
            <View style={{ marginBottom: 8, gap: 8 }}>
              <BodyText muted>{error.message}</BodyText>
              <Button title="Retry" variant="outline" size="sm" onPress={handleRetry} />
            </View>
          ) : null}

          {!streaming ? (
            <SuggestedReplies
              replies={
                suggestedFollowups.length > 0
                  ? suggestedFollowups
                  : messages.length <= 2
                    ? SUGGESTED_REPLIES
                    : []
              }
              onSelect={handleSend}
            />
          ) : null}

          <View style={{ flexDirection: 'row', gap: 8, paddingBottom: 8 }}>
            <TextInput
              value={input}
              onChangeText={setInput}
              placeholder="Ask about feeding, sleep, development…"
              placeholderTextColor={colors.textMuted}
              accessibilityLabel="Message to coach"
              multiline
              style={{
                flex: 1,
                ...typography.body,
                backgroundColor: colors.surface,
                borderColor: colors.borderStrong,
                borderRadius: radii.md,
                borderWidth: 1,
                paddingHorizontal: 14,
                paddingVertical: 10,
                color: colors.text,
                maxHeight: 100,
              }}
            />
            <Button
              title="Send"
              size="sm"
              onPress={() => void handleSend(input)}
              disabled={streaming || !input.trim()}
            />
          </View>

          <Button
            title="Session settings"
            variant="ghost"
            size="sm"
            onPress={() =>
              router.push({
                pathname: '/(app)/coach/[sessionId]/settings' as never,
                params: { sessionId },
              })
            }
          />
        </AnimatedScreenBody>
      </KeyboardAvoidingView>
    </AnimatedScreen>
  );
}
