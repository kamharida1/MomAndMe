import { useEffect, useState } from 'react';
import { Alert, ScrollView } from 'react-native';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Card,
  EmptyState,
  LoadingSkeleton,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { useActiveChild } from '@/features/child/hooks/useActiveChild';
import { useRoutineStore } from '@/features/routines/stores/routine-store';
import {
  AddRoutineSheet,
  RoutineCard,
  TrackingFab,
} from '@/features/tracking/components/tracking-components';

export default function RoutinesScreen() {
  const { colors } = useTheme();
  const activeChild = useActiveChild();
  const { seedIfEmpty, forChild, toggle, add, remove, addFromTemplate } = useRoutineStore();
  const [status, setStatus] = useState<'loading' | 'loaded'>('loading');
  const [sheetOpen, setSheetOpen] = useState(false);

  useEffect(() => {
    if (activeChild) seedIfEmpty(activeChild.id);
    const timer = setTimeout(() => setStatus('loaded'), 300);
    return () => clearTimeout(timer);
  }, [activeChild, seedIfEmpty]);

  if (!activeChild) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Routines" showBack />
        <EmptyState emoji="⏰" title="No child profile" message="Add a child to manage routines." />
      </AnimatedScreen>
    );
  }

  const routines = forChild(activeChild.id);
  const activeCount = routines.filter((r) => r.active).length;

  if (status === 'loading') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Routines" showBack />
        <LoadingSkeleton message="Loading routines…" />
      </AnimatedScreen>
    );
  }

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Routines" showBack subtitle={`${activeCount} active`} />
      <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ paddingBottom: 100 }}>
        <AnimatedScreenBody className="pt-4">
          {routines.length === 0 ? (
            <>
              <BodyText muted style={{ marginBottom: 16 }}>
                Suggested templates — tap to add
              </BodyText>
              <Card
                elevated
                onPress={() => addFromTemplate(activeChild.id, 'feeding')}
                style={{ marginBottom: 10 }}
              >
                <BodyText semibold>🍼 Morning feed · 7:00</BodyText>
              </Card>
              <Card
                elevated
                onPress={() => addFromTemplate(activeChild.id, 'bedtime')}
                style={{ marginBottom: 10 }}
              >
                <BodyText semibold>🌙 Bedtime · 19:30</BodyText>
              </Card>
            </>
          ) : activeCount === 0 ? (
            <>
              <BodyText muted style={{ marginBottom: 12 }}>
                All routines are inactive — turn one on to get reminders.
              </BodyText>
              {routines.map((routine) => (
                <RoutineCard
                  key={routine.id}
                  routine={routine}
                  onToggle={() => {
                    toggle(routine.id);
                    if (!routine.active) {
                      Alert.alert('Reminders', 'Make sure notifications are enabled in device settings.');
                    }
                  }}
                  onDelete={() => remove(routine.id)}
                />
              ))}
            </>
          ) : (
            routines.map((routine) => (
              <RoutineCard
                key={routine.id}
                routine={routine}
                onToggle={() => {
                  toggle(routine.id);
                  if (!routine.active) {
                    Alert.alert('Reminders', 'Make sure notifications are enabled in device settings.');
                  }
                }}
                onDelete={() => remove(routine.id)}
              />
            ))
          )}
        </AnimatedScreenBody>
      </ScrollView>

      <TrackingFab label="Add routine" onPress={() => setSheetOpen(true)} />

      <AddRoutineSheet
        visible={sheetOpen}
        onClose={() => setSheetOpen(false)}
        onSave={(data) =>
          add({
            childId: activeChild.id,
            title: data.title,
            time: data.time,
            type: data.type,
            days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
            active: true,
          })
        }
      />
    </AnimatedScreen>
  );
}
