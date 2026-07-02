import { useEffect, useState } from 'react';
import { Alert, Modal, ScrollView, View } from 'react-native';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Button,
  EmptyState,
  LoadingSkeleton,
} from '@/shared/components/ui';
import { DateField } from '@/shared/components/ui/form';
import { useTheme } from '@/core/hooks/useTheme';
import { useActiveChild } from '@/features/child/hooks/useActiveChild';
import {
  formatSleepDuration,
  useSleepStore,
  type SleepQuality,
} from '@/features/sleep/stores/sleep-store';
import {
  LogRow,
  QualitySelector,
  SimpleLineChart,
} from '@/features/tracking/components/tracking-components';
import { validateIsoDateField } from '@/shared/utils/input-safety';
import { format } from 'date-fns';

export default function SleepScreen() {
  const { colors, isDark } = useTheme();
  const activeChild = useActiveChild();
  const [status, setStatus] = useState<'loading' | 'loaded'>('loading');
  const [quality, setQuality] = useState<SleepQuality>('good');
  const [pastOpen, setPastOpen] = useState(false);
  const [pastStart, setPastStart] = useState(format(new Date(), 'yyyy-MM-dd'));
  const [pastEnd, setPastEnd] = useState(format(new Date(), 'yyyy-MM-dd'));

  const { seedIfEmpty, forChild, startSleep, endSleep, logPast, remove, activeSleepChildId, activeSleepStartedAt } =
    useSleepStore();

  useEffect(() => {
    if (activeChild) seedIfEmpty(activeChild.id);
    const timer = setTimeout(() => setStatus('loaded'), 300);
    return () => clearTimeout(timer);
  }, [activeChild, seedIfEmpty]);

  if (!activeChild) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Sleep log" showBack />
        <EmptyState emoji="😴" title="No child profile" message="Add a child to track sleep." />
      </AnimatedScreen>
    );
  }

  if (status === 'loading') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Sleep log" showBack />
        <LoadingSkeleton message="Loading sleep data…" />
      </AnimatedScreen>
    );
  }

  const logs = forChild(activeChild.id);
  const sleeping = activeSleepChildId === activeChild.id && !!activeSleepStartedAt;
  const chartValues = logs.slice(0, 7).reverse().map((l) => {
    const mins = (new Date(l.endedAt).getTime() - new Date(l.startedAt).getTime()) / 60000;
    return Math.round((mins / 60) * 10) / 10;
  });
  const chartLabels = logs.slice(0, 7).reverse().map((l) => format(new Date(l.endedAt), 'EEE'));

  const handleEndSleep = () => {
    const error = endSleep(activeChild.id, quality);
    if (error) Alert.alert('Could not save', error);
  };

  const handleLogPast = () => {
    const startError = validateIsoDateField(pastStart, { allowFuture: false, required: true });
    const endError = validateIsoDateField(pastEnd, { allowFuture: false, required: true });
    if (startError || endError) {
      Alert.alert('Invalid date', startError ?? endError ?? 'Check your dates.');
      return;
    }

    const startIso = new Date(`${pastStart}T22:00:00`).toISOString();
    const endIso = new Date(`${pastEnd}T06:00:00`).toISOString();
    const error = logPast(activeChild.id, startIso, endIso, quality);
    if (error) {
      Alert.alert('Could not save', error);
      return;
    }
    setPastOpen(false);
  };

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Sleep log" showBack subtitle={activeChild.name} />
      <ScrollView style={{ backgroundColor: colors.background }}>
        <AnimatedScreenBody className="pt-4 pb-8">
          {sleeping ? (
            <>
              <BodyText semibold style={{ marginBottom: 8 }}>
                😴 Sleep in progress
              </BodyText>
              <BodyText muted style={{ marginBottom: 12 }}>
                Started {format(new Date(activeSleepStartedAt!), 'h:mm a')}
              </BodyText>
              <BodyText semibold style={{ marginBottom: 8 }}>
                Sleep quality
              </BodyText>
              <QualitySelector value={quality} onChange={setQuality} />
              <Button title="End sleep" fullWidth className="mb-4" onPress={handleEndSleep} />
            </>
          ) : (
            <View style={{ marginBottom: 16, gap: 10 }}>
              <Button title="Start sleep" fullWidth onPress={() => startSleep(activeChild.id)} />
              <Button title="Log past session" variant="outline" fullWidth onPress={() => setPastOpen(true)} />
            </View>
          )}

          {chartValues.length >= 2 ? (
            <>
              <BodyText semibold style={{ marginBottom: 8 }}>
                This week (hours)
              </BodyText>
              <SimpleLineChart values={chartValues} labels={chartLabels} unit="Hours slept" />
            </>
          ) : (
            <BodyText muted style={{ marginBottom: 16 }}>
              Start tracking sleep to see patterns.
            </BodyText>
          )}

          <BodyText semibold style={{ marginBottom: 10 }}>
            History
          </BodyText>
          {logs.length === 0 ? (
            <BodyText muted>No sleep sessions logged yet.</BodyText>
          ) : (
            logs.map((log) => (
              <LogRow
                key={log.id}
                emoji="😴"
                title={formatSleepDuration(log.startedAt, log.endedAt)}
                subtitle={`${format(new Date(log.startedAt), 'MMM d, h:mm a')} · ${log.quality ?? '—'}`}
                onDelete={() => remove(log.id)}
              />
            ))
          )}
        </AnimatedScreenBody>
      </ScrollView>

      <Modal visible={pastOpen} transparent animationType="slide" onRequestClose={() => setPastOpen(false)}>
        <View style={{ flex: 1, backgroundColor: isDark ? 'rgba(0,0,0,0.65)' : 'rgba(0,0,0,0.4)', justifyContent: 'flex-end' }}>
          <View style={{ backgroundColor: colors.surface, padding: 20, borderTopLeftRadius: 16, borderTopRightRadius: 16 }}>
            <BodyText semibold style={{ marginBottom: 12 }}>
              Log past sleep
            </BodyText>
            <DateField label="Start date" value={pastStart} onChangeText={setPastStart} />
            <DateField label="End date" value={pastEnd} onChangeText={setPastEnd} />
            <QualitySelector value={quality} onChange={setQuality} />
            <Button title="Save session" fullWidth onPress={handleLogPast} />
            <Button title="Cancel" variant="ghost" fullWidth onPress={() => setPastOpen(false)} />
          </View>
        </View>
      </Modal>
    </AnimatedScreen>
  );
}
