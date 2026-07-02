import { useState } from 'react';
import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Button,
  EmptyState,
  ProgressBar,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { EXERCISE_CHALLENGES } from '@/features/nutrition/data/nutrition-guides';
import { useChallengeStore } from '@/features/challenges/stores/challenge-store';
import {
  CelebrationModal,
  StreakBadge,
  TaskCard,
} from '@/features/health/components/health-components';

export default function ActiveChallengeScreen() {
  const { colors } = useTheme();
  const { getActive, getPaused, completeToday, skipToday, pause, abandon, resume } = useChallengeStore();
  const enrollment = getActive() ?? getPaused();
  const [celebrate, setCelebrate] = useState(false);
  const [celebrateMessage, setCelebrateMessage] = useState('');
  const [completing, setCompleting] = useState(false);

  if (!enrollment) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Active challenge" showBack />
        <EmptyState
          emoji="🏃‍♀️"
          title="No active challenge"
          message="Browse the catalog and start a program."
          actionLabel="Browse challenges"
          onAction={() => router.replace('/(app)/challenges' as never)}
        />
      </AnimatedScreen>
    );
  }

  const challenge = EXERCISE_CHALLENGES.find((c) => c.id === enrollment.challengeId);
  if (!challenge) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Active challenge" showBack />
        <EmptyState
          emoji="⚠️"
          title="Challenge not found"
          message="Try starting a new challenge."
          actionLabel="Browse challenges"
          onAction={() => router.replace('/(app)/challenges' as never)}
        />
      </AnimatedScreen>
    );
  }

  const isPaused = enrollment.status === 'paused';
  const dayIndex = enrollment.currentDay - 1;
  const todayTask = challenge.dailyTasks[dayIndex] ?? 'Rest & reflect on your progress';
  const alreadyDone = enrollment.completedDayIndices.includes(dayIndex);
  const totalDays = challenge.durationDays;
  const completedCount = enrollment.completedDayIndices.length;
  const isFinished = enrollment.status === 'completed';

  const handleComplete = () => {
    if (completing || alreadyDone || isFinished || isPaused) return;
    setCompleting(true);
    const finished = completeToday(enrollment.challengeId, totalDays);
    if (finished) {
      setCelebrateMessage('You finished the entire challenge. Amazing work!');
    } else {
      setCelebrateMessage("Today's task is complete. Keep the streak going!");
    }
    setCelebrate(true);
    setCompleting(false);
  };

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader
        title={challenge.title}
        showBack
        subtitle={isFinished ? 'Completed' : `Day ${Math.min(enrollment.currentDay, totalDays)} of ${totalDays}`}
      />
      <ScrollView style={{ backgroundColor: colors.background }}>
        <AnimatedScreenBody className="pt-4 pb-8">
          {isPaused ? (
            <BodyText muted style={{ marginBottom: 12 }}>This challenge is paused.</BodyText>
          ) : null}

          <StreakBadge streak={enrollment.streak} />

          <ProgressBar currentStep={completedCount} totalSteps={totalDays} label={`${completedCount} days completed`} />

          <TaskCard title="Today's task" task={todayTask} done={alreadyDone || isFinished} />

          {!isFinished && !isPaused && !alreadyDone ? (
            <View className="gap-3 mb-4">
              <Button title="Mark complete" fullWidth loading={completing} onPress={handleComplete} />
              <Button title="Skip today" variant="outline" fullWidth onPress={() => skipToday(enrollment.challengeId, totalDays)} />
            </View>
          ) : null}

          {isPaused ? (
            <Button title="Resume challenge" fullWidth onPress={() => resume(enrollment.challengeId)} />
          ) : null}

          <Button
            title="Log exercise in Health"
            variant="secondary"
            fullWidth
            className="mt-2 mb-6"
            onPress={() => router.push('/(app)/health/check-in' as never)}
          />

          {!isFinished ? (
            <View className="gap-3">
              <Button title="Pause challenge" variant="outline" fullWidth onPress={() => { pause(enrollment.challengeId); router.back(); }} />
              <Button
                title="Abandon challenge"
                variant="ghost"
                fullWidth
                onPress={() => {
                  abandon(enrollment.challengeId);
                  router.replace('/(app)/challenges' as never);
                }}
              />
            </View>
          ) : (
            <Button title="View certificate & progress" fullWidth onPress={() => router.push('/(app)/challenges/progress' as never)} />
          )}
        </AnimatedScreenBody>
      </ScrollView>

      <CelebrationModal
        visible={celebrate}
        title={completedCount + 1 >= totalDays ? 'Challenge complete!' : 'Great work!'}
        message={celebrateMessage}
        onClose={() => {
          setCelebrate(false);
          if (isFinished || completedCount + 1 >= totalDays) {
            router.push('/(app)/challenges/progress' as never);
          }
        }}
      />
    </AnimatedScreen>
  );
}
