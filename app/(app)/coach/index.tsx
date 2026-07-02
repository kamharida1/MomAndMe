import { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Button,
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { usePremiumGate } from '@/features/subscription/api/subscription-api';
import { useCoachStore } from '@/features/coach/stores/coach-store';
import { useCoachSessions } from '@/features/coach/hooks/useCoachSessions';
import { SAMPLE_QUESTIONS } from '@/features/coach/data/coach-mock';
import {
  ConversationRow,
  SampleQuestionChips,
} from '@/features/coach/components/coach-components';
import { SearchBar } from '@/features/health/components/health-components';
import { TrackingFab } from '@/features/tracking/components/tracking-components';
import { ChildSwitcher } from '@/features/dashboard/components/dashboard-components';
import { useDisplayChildren } from '@/features/children/hooks/useDisplayChildren';
import { useAppStore } from '@/core/stores';

export default function CoachConversationsScreen() {
  const { colors } = useTheme();
  const { isPremium, isLoading: entitlementLoading } = usePremiumGate();
  const { seedIfEmpty, getSessions } = useCoachStore();
  const { useRemote, syncSessions, createSession, archiveSession } = useCoachSessions();
  const displayChildren = useDisplayChildren();
  const setActiveChildId = useAppStore((s) => s.setActiveChildId);
  const activeChildId = useAppStore((s) => s.activeChildId);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error' | 'searching'>('loading');

  const [creating, setCreating] = useState(false);

  useEffect(() => {
    if (!isPremium) return;
    let cancelled = false;

    const load = async () => {
      try {
        if (useRemote) {
          await syncSessions();
        } else {
          seedIfEmpty();
        }
        if (!cancelled) setStatus('loaded');
      } catch {
        if (!cancelled) setStatus('error');
      }
    };

    void load();
    return () => {
      cancelled = true;
    };
  }, [isPremium, seedIfEmpty, syncSessions, useRemote]);

  const sessions = getSessions();
  const filtered = useMemo(() => {
    if (!search.trim()) return sessions;
    const q = search.toLowerCase();
    return sessions.filter(
      (s) => s.title.toLowerCase().includes(q) || s.preview.toLowerCase().includes(q)
    );
  }, [sessions, search]);

  useEffect(() => {
    if (!search.trim()) return;
    setStatus('searching');
    const timer = setTimeout(() => setStatus('loaded'), 200);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (entitlementLoading || isPremium) return;
    router.replace('/(app)/(tabs)/coach');
  }, [entitlementLoading, isPremium]);

  if (entitlementLoading || (!isPremium && !entitlementLoading)) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Coach" showBack />
        <LoadingSkeleton message={!isPremium ? 'Redirecting…' : 'Loading conversations…'} />
      </AnimatedScreen>
    );
  }

  if (status === 'loading') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Coach" showBack />
        <LoadingSkeleton message="Loading conversations…" />
      </AnimatedScreen>
    );
  }

  if (status === 'error') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Coach" showBack />
        <ErrorState
          title="Could not load sessions"
          message="Try again."
          actionLabel="Retry"
          onAction={() => {
            setStatus('loading');
            void (async () => {
              try {
                if (useRemote) await syncSessions();
                else seedIfEmpty();
                setStatus('loaded');
              } catch {
                setStatus('error');
              }
            })();
          }}
        />
      </AnimatedScreen>
    );
  }

  const startChat = (title: string) => {
    if (creating) return;
    setCreating(true);
    void createSession(title)
      .then((id) => {
        router.push({ pathname: '/(app)/coach/[sessionId]' as never, params: { sessionId: id } });
      })
      .catch(() => Alert.alert('Could not start chat', 'Please try again.'))
      .finally(() => setCreating(false));
  };

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Conversations" showBack subtitle="Your coaching sessions" />
      <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ paddingBottom: 100 }}>
        <AnimatedScreenBody className="pt-4">
          <SearchBar value={search} onChangeText={setSearch} placeholder="Search conversations…" />
          {displayChildren.length > 1 ? (
            <ChildSwitcher
              childList={displayChildren}
              activeChildId={activeChildId}
              onSelect={setActiveChildId}
            />
          ) : null}
          {status === 'searching' ? (
            <BodyText muted style={{ marginBottom: 12 }}>Searching…</BodyText>
          ) : null}

          {filtered.length === 0 ? (
            <>
              <EmptyState
                emoji="💬"
                title="Start your first chat"
                message="Pick a suggested topic or create a new conversation."
              />
              <SampleQuestionChips questions={SAMPLE_QUESTIONS} onSelect={startChat} />
              <Button title="New conversation" fullWidth onPress={() => startChat('New topic')} />
            </>
          ) : (
            <>
              {search.trim() ? null : (
                <SampleQuestionChips questions={SAMPLE_QUESTIONS.slice(0, 2)} onSelect={startChat} />
              )}
              {filtered.map((session) => (
                <ConversationRow
                  key={session.id}
                  session={session}
                  onPress={() =>
                    router.push({
                      pathname: '/(app)/coach/[sessionId]' as never,
                      params: { sessionId: session.id },
                    })
                  }
                  onArchive={() => {
                    Alert.alert('Archive conversation', 'Archive this chat?', [
                      { text: 'Cancel', style: 'cancel' },
                      { text: 'Archive', onPress: () => void archiveSession(session.id) },
                    ]);
                  }}
                />
              ))}
            </>
          )}
        </AnimatedScreenBody>
      </ScrollView>
      <TrackingFab
        label="New chat"
        onPress={() => startChat('New conversation')}
      />
    </AnimatedScreen>
  );
}
