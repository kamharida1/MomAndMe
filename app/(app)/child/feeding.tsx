import { useEffect, useState } from 'react';
import { Alert, ScrollView } from 'react-native';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Button,
  EmptyState,
  LoadingSkeleton,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { useActiveChild } from '@/features/child/hooks/useActiveChild';
import { useFeedingStore, type FeedType } from '@/features/feeding/stores/feeding-store';
import { useNetworkStatus } from '@/core/hooks/useNetworkStatus';
import { OfflineBanner } from '@/features/dashboard/components/dashboard-components';
import {
  AmountInput,
  DurationTimer,
  FeedTypeSelector,
  LogRow,
  TrackingFab,
} from '@/features/tracking/components/tracking-components';
import { format } from 'date-fns';

const FEED_TYPES: { type: FeedType; label: string; emoji: string }[] = [
  { type: 'breast', label: 'Breast', emoji: '🤱' },
  { type: 'bottle', label: 'Bottle', emoji: '🍼' },
  { type: 'solid', label: 'Solid', emoji: '🥣' },
];

export default function FeedingScreen() {
  const { colors } = useTheme();
  const activeChild = useActiveChild();
  const { isOffline } = useNetworkStatus();
  const [status, setStatus] = useState<'loading' | 'loaded'>('loading');
  const [selectedType, setSelectedType] = useState<FeedType | null>(null);
  const [bottleMl, setBottleMl] = useState('120');
  const [, setTick] = useState(0);

  const {
    seedIfEmpty,
    todayForChild,
    startTimer,
    stopTimer,
    quickLog,
    remove,
    activeTimerChildId,
    activeTimerStartedAt,
    activeTimerType,
  } = useFeedingStore();

  useEffect(() => {
    if (activeChild) seedIfEmpty(activeChild.id);
    const timer = setTimeout(() => setStatus('loaded'), 300);
    return () => clearTimeout(timer);
  }, [activeChild, seedIfEmpty]);

  useEffect(() => {
    if (!activeTimerStartedAt) return;
    const interval = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(interval);
  }, [activeTimerStartedAt]);

  if (!activeChild) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Feeding log" showBack />
        <EmptyState emoji="🍼" title="No child profile" message="Add a child to log feeds." />
      </AnimatedScreen>
    );
  }

  if (status === 'loading') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Feeding log" showBack />
        <LoadingSkeleton message="Loading feeds…" />
      </AnimatedScreen>
    );
  }

  const logs = todayForChild(activeChild.id);
  const timerRunning =
    activeTimerChildId === activeChild.id && !!activeTimerStartedAt && !!activeTimerType;
  const elapsedMin = timerRunning
    ? Math.max(1, Math.floor((Date.now() - new Date(activeTimerStartedAt).getTime()) / 60000))
    : 0;

  const handleQuickLog = (type: FeedType) => {
    setSelectedType(type);
    if (type === 'breast') {
      startTimer(activeChild.id, 'breast');
    } else if (type === 'bottle') {
      const ml = Number(bottleMl);
      if (!ml || ml <= 0) {
        Alert.alert('Invalid amount', 'Enter a valid amount in ml.');
        return;
      }
      quickLog(activeChild.id, 'bottle', ml);
      if (isOffline) {
        Alert.alert('Saved locally', 'Feed logged offline — will sync when connected.');
      }
    } else {
      quickLog(activeChild.id, 'solid', undefined, 'Solid food');
      if (isOffline) {
        Alert.alert('Saved locally', 'Feed logged offline — will sync when connected.');
      }
    }
  };

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Feeding log" showBack subtitle={activeChild.name} />
      <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ paddingBottom: 100 }}>
        <AnimatedScreenBody className="pt-4">
          {isOffline ? (
            <OfflineBanner message="Offline — feeds are saved locally on this device." />
          ) : null}

          {timerRunning ? (
            <DurationTimer
              label={`${FEED_TYPES.find((f) => f.type === activeTimerType)?.emoji} Timer running`}
              minutes={elapsedMin}
            />
          ) : null}

          {timerRunning ? (
            <Button
              title="Stop & log"
              fullWidth
              className="mb-4"
              onPress={() => {
                stopTimer(activeChild.id);
                if (isOffline) {
                  Alert.alert('Saved locally', 'Feed logged offline — will sync when connected.');
                }
              }}
            />
          ) : null}

          <BodyText semibold style={{ marginBottom: 10 }}>
            Quick log
          </BodyText>
          <FeedTypeSelector types={FEED_TYPES} selected={selectedType} onSelect={handleQuickLog} />

          {selectedType === 'bottle' && !timerRunning ? (
            <>
              <BodyText muted style={{ marginBottom: 8 }}>
                Bottle amount
              </BodyText>
              <AmountInput value={bottleMl} onChangeText={setBottleMl} />
              <Button title="Log bottle feed" fullWidth className="mb-4" onPress={() => handleQuickLog('bottle')} />
            </>
          ) : null}

          <BodyText semibold style={{ marginBottom: 10 }}>
            Today&apos;s feeds
          </BodyText>
          {logs.length === 0 ? (
            <BodyText muted>No feeds logged today.</BodyText>
          ) : (
            logs.map((log) => (
              <LogRow
                key={log.id}
                emoji={FEED_TYPES.find((f) => f.type === log.type)?.emoji}
                title={log.type.charAt(0).toUpperCase() + log.type.slice(1)}
                subtitle={[
                  log.amountMl ? `${log.amountMl} ml` : null,
                  log.durationMin ? `${log.durationMin} min` : null,
                  log.notes,
                  format(new Date(log.loggedAt), 'h:mm a'),
                ]
                  .filter(Boolean)
                  .join(' · ')}
                onDelete={() => remove(log.id)}
              />
            ))
          )}
        </AnimatedScreenBody>
      </ScrollView>
      <TrackingFab
        label="Log feed"
        onPress={() => Alert.alert('Quick log', 'Select a feed type above to log quickly.')}
      />
    </AnimatedScreen>
  );
}
