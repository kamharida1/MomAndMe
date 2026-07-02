import { useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Button,
  ErrorState,
} from '@/shared/components/ui';
import { SelectChips } from '@/shared/components/ui/form';
import { useActiveChild } from '@/features/child/hooks/useActiveChild';
import { useCoachStore, type CoachMode, type CoachTone } from '@/features/coach/stores/coach-store';
import { useCoachSessions } from '@/features/coach/hooks/useCoachSessions';
import { resolveCoachChildId } from '@/features/coach/lib/session-id';

const TONE_OPTIONS = [
  { value: 'warm', label: 'Warm' },
  { value: 'concise', label: 'Concise' },
  { value: 'clinical', label: 'Clinical' },
];

const MODE_OPTIONS = [
  { value: 'default', label: 'Default' },
  { value: 'teen_roleplay', label: 'Teen role-play' },
  { value: 'milestone_deepdive', label: 'Milestone deep-dive' },
];

export default function CoachSessionSettingsScreen() {
  const { sessionId } = useLocalSearchParams<{ sessionId?: string }>();
  const activeChild = useActiveChild();
  const { getSession, updateSession } = useCoachStore();
  const { clearHistory, persistSessionSettings } = useCoachSessions();
  const session = sessionId ? getSession(sessionId) : null;
  const [tone, setTone] = useState<CoachTone>(session?.tone ?? 'warm');
  const [mode, setMode] = useState<CoachMode>(session?.mode ?? 'default');
  const [saving, setSaving] = useState(false);

  if (!sessionId || !session) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Session settings" showBack />
        <ErrorState title="Not found" message="This session could not be loaded." />
      </AnimatedScreen>
    );
  }

  const save = async () => {
    setSaving(true);
    try {
      updateSession(sessionId, {
        tone,
        mode,
        childId: resolveCoachChildId(activeChild?.id),
      });
      await persistSessionSettings(sessionId, {
        childId: activeChild?.id,
        tone,
        mode,
      });
      Alert.alert('Saved', 'Session settings updated.');
      router.back();
    } catch {
      Alert.alert('Save failed', 'Could not save settings. Try again.');
    } finally {
      setSaving(false);
    }
  };

  const handleClear = () => {
    Alert.alert('Clear history', 'Delete all messages in this conversation?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Clear',
        style: 'destructive',
        onPress: () => {
          void clearHistory(sessionId).then(() => router.back());
        },
      },
    ]);
  };

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Session settings" showBack subtitle={session.title} />
      <ScrollView>
        <AnimatedScreenBody className="pt-4 pb-8 gap-6">
          <View>
            <BodyText semibold style={{ marginBottom: 8 }}>Linked child</BodyText>
            <BodyText muted>
              {activeChild ? `${activeChild.name} (active profile)` : 'No child linked'}
            </BodyText>
          </View>

          <SelectChips
            label="Coach tone"
            options={TONE_OPTIONS}
            value={tone}
            onChange={(v) => setTone(v as CoachTone)}
          />

          <SelectChips
            label="Coaching mode"
            options={MODE_OPTIONS}
            value={mode}
            onChange={(v) => setMode(v as CoachMode)}
          />

          {mode === 'teen_roleplay' ? (
            <BodyText muted>
              Practice difficult teen conversations. The coach plays your teen and debriefs afterward.
            </BodyText>
          ) : null}
          {mode === 'milestone_deepdive' ? (
            <BodyText muted>
              Get detailed developmental context, typical ranges, and activity ideas for milestones.
            </BodyText>
          ) : null}

          <Button title="Save settings" fullWidth onPress={save} loading={saving} />
          <Button title="Clear conversation history" variant="ghost" fullWidth onPress={handleClear} />
        </AnimatedScreenBody>
      </ScrollView>
    </AnimatedScreen>
  );
}
