import { useEffect, useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import { format } from 'date-fns';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Button,
  EmptyState,
  LoadingSkeleton,
  SectionHeader,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { useDailyTasks } from '@/features/dashboard/hooks/useDailyTasks';
import { useOfflineStore } from '@/core/stores';
import {
  Fab,
  OfflineBanner,
  ProgressRing,
  SnoozeSheet,
  TaskRow,
} from '@/features/dashboard/components/dashboard-components';
import { CelebrateModal } from '@/features/tracking/components/tracking-components';

export default function DailyTasksScreen() {
  const { colors } = useTheme();
  const { pending, completed, progress, allComplete, complete, uncomplete, snooze, skip, tasks } =
    useDailyTasks();
  const offlineQueue = useOfflineStore((s) => s.queue.length);
  const [snoozeTaskId, setSnoozeTaskId] = useState<string | null>(null);
  const [status, setStatus] = useState<'loading' | 'loaded'>('loading');
  const [celebrate, setCelebrate] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setStatus('loaded'), 300);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (allComplete && tasks.length > 0) {
      setCelebrate(true);
    }
  }, [allComplete, tasks.length]);

  const todayLabel = format(new Date(), 'EEEE, MMM d');

  const handleSnooze = (hours: number) => {
    if (!snoozeTaskId) return;
    const until = new Date(Date.now() + hours * 60 * 60 * 1000).toISOString();
    snooze(snoozeTaskId, until);
    setSnoozeTaskId(null);
  };

  const handleAddTask = () => {
    router.push('/(app)/child/routines' as never);
  };

  if (status === 'loading') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Daily tasks" showBack />
        <LoadingSkeleton message="Loading today's tasks…" />
      </AnimatedScreen>
    );
  }

  if (tasks.length === 0) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Daily tasks" showBack />
        <EmptyState
          emoji="📋"
          title="No tasks today"
          message="Add a routine or check back tomorrow for fresh suggestions."
          actionLabel="Add routine"
          onAction={handleAddTask}
        />
      </AnimatedScreen>
    );
  }

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Daily tasks" showBack subtitle={todayLabel} />
      <ScrollView
        style={{ backgroundColor: colors.background }}
        contentContainerStyle={{ paddingBottom: 100 }}
      >
        <AnimatedScreenBody className="pt-4">
          {offlineQueue > 0 ? (
            <OfflineBanner message={`${offlineQueue} task update(s) queued for sync.`} />
          ) : null}

          <View
            style={{
              flexDirection: 'row',
              alignItems: 'center',
              gap: 16,
              marginBottom: 20,
              padding: 16,
              borderRadius: 12,
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor: colors.border,
            }}
          >
            <ProgressRing progress={progress} />
            <View style={{ flex: 1 }}>
              <BodyText semibold>
                {allComplete ? 'All done for today!' : `${pending.length} task(s) remaining`}
              </BodyText>
              <BodyText muted>
                {completed.length} of {tasks.length} completed
              </BodyText>
            </View>
          </View>

          {pending.length > 0 ? (
            <>
              <SectionHeader title="To do" />
              {pending.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  onToggle={() => complete(task.id)}
                  onSnooze={() => setSnoozeTaskId(task.id)}
                  onSkip={() => skip(task.id)}
                />
              ))}
            </>
          ) : null}

          {completed.length > 0 ? (
            <>
              <SectionHeader title="Completed" />
              {completed.map((task) => (
                <TaskRow
                  key={task.id}
                  task={task}
                  onToggle={() => uncomplete(task.id)}
                  onSnooze={() => undefined}
                  onSkip={() => skip(task.id)}
                />
              ))}
            </>
          ) : null}

          <Button
            title="Back to Home"
            variant="ghost"
            fullWidth
            onPress={() => router.back()}
          />
        </AnimatedScreenBody>
      </ScrollView>

      <Fab onPress={() => Alert.alert('Add task', 'Create routines that become daily tasks.', [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Go to routines', onPress: handleAddTask },
      ])} label="Add task" />

      <SnoozeSheet
        visible={!!snoozeTaskId}
        onClose={() => setSnoozeTaskId(null)}
        onSnooze={handleSnooze}
      />

      <CelebrateModal
        visible={celebrate}
        title="All tasks complete!"
        message="You crushed today's checklist. Take a moment to celebrate."
        onClose={() => setCelebrate(false)}
      />
    </AnimatedScreen>
  );
}
