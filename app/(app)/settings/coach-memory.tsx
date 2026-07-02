import { useCallback, useEffect, useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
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
import { coachApi, type CoachMemoryFact } from '@/features/coach/api/coach-api';
import { useCoachRemoteEnabled } from '@/features/coach/hooks/useCoachSessions';
import { SettingsSection } from '@/features/settings/components/settings-components';

export default function CoachMemorySettingsScreen() {
  const { colors } = useTheme();
  const useRemote = useCoachRemoteEnabled();
  const [facts, setFacts] = useState<CoachMemoryFact[]>([]);
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');

  const load = useCallback(async () => {
    if (!useRemote) {
      setStatus('loaded');
      return;
    }
    try {
      const rows = await coachApi.getUserMemory();
      setFacts(rows);
      setStatus('loaded');
    } catch {
      setStatus('error');
    }
  }, [useRemote]);

  useEffect(() => {
    void load();
  }, [load]);

  const handleDelete = (fact: CoachMemoryFact) => {
    Alert.alert('Remove memory', `Forget "${fact.fact_key}"?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Remove',
        style: 'destructive',
        onPress: () => {
          void coachApi.deleteMemoryFact(fact.id).then(() => {
            setFacts((prev) => prev.filter((f) => f.id !== fact.id));
          });
        },
      },
    ]);
  };

  const handleClearAll = () => {
    Alert.alert('Clear coach memory', 'Remove all facts the coach has learned?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear all',
        style: 'destructive',
        onPress: () => {
          void coachApi.clearAllMemory().then(() => setFacts([]));
        },
      },
    ]);
  };

  if (status === 'loading') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Coach memory" showBack />
        <LoadingSkeleton message="Loading memories…" />
      </AnimatedScreen>
    );
  }

  if (status === 'error') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Coach memory" showBack />
        <ErrorState title="Could not load" message="Try again." actionLabel="Retry" onAction={() => void load()} />
      </AnimatedScreen>
    );
  }

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Coach memory" showBack subtitle="What your coach remembers" />
      <ScrollView style={{ backgroundColor: colors.background }}>
        <AnimatedScreenBody className="pt-4 pb-8">
          <BodyText muted style={{ marginBottom: 16 }}>
            The coach saves a few durable preferences from your chats to personalize future answers.
            You can review or remove them anytime.
          </BodyText>

          {!useRemote ? (
            <BodyText muted>Enable the live AI coach to sync memory to your account.</BodyText>
          ) : facts.length === 0 ? (
            <BodyText muted>No saved memories yet. Chat with the coach to build context over time.</BodyText>
          ) : (
            <SettingsSection title="Saved facts">
              {facts.map((fact, index) => (
                <View
                  key={fact.id}
                  style={{
                    paddingVertical: 12,
                    borderBottomWidth: index < facts.length - 1 ? 1 : 0,
                    borderBottomColor: colors.border,
                  }}
                >
                  <BodyText semibold>{fact.fact_key.replace(/_/g, ' ')}</BodyText>
                  <BodyText muted style={{ marginTop: 4 }}>{fact.fact_value}</BodyText>
                  <Button
                    title="Remove"
                    size="sm"
                    variant="ghost"
                    onPress={() => handleDelete(fact)}
                  />
                </View>
              ))}
            </SettingsSection>
          )}

          {facts.length > 0 ? (
            <Button title="Clear all memories" variant="outline" fullWidth onPress={handleClearAll} />
          ) : null}
        </AnimatedScreenBody>
      </ScrollView>
    </AnimatedScreen>
  );
}
