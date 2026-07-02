import { useState } from 'react';
import { ScrollView, Share, View } from 'react-native';
import { router } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Button,
  Card,
  EmptyState,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { EXERCISE_CHALLENGES } from '@/features/nutrition/data/nutrition-guides';
import { useChallengeStore } from '@/features/challenges/stores/challenge-store';
import { CalendarHeatmap, EnrollmentCard, FilterChip } from '@/features/health/components/health-components';

type Tab = 'active' | 'completed';

export default function ChallengeProgressScreen() {
  const { colors } = useTheme();
  const { enrollments, getCompletionDates, resume } = useChallengeStore();
  const [tab, setTab] = useState<Tab>('active');

  const active = enrollments.filter((e) => e.status === 'active' || e.status === 'paused');
  const completed = enrollments.filter((e) => e.status === 'completed');
  const items = tab === 'active' ? active : completed;

  if (enrollments.length === 0) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Progress" showBack />
        <EmptyState
          emoji="🏆"
          title="Start your first challenge"
          message="Build healthy habits with guided daily tasks."
          actionLabel="Browse challenges"
          onAction={() => router.replace('/(app)/challenges' as never)}
        />
      </AnimatedScreen>
    );
  }

  const shareCertificate = (title: string) => {
    void Share.share({ message: `I completed "${title}" on Mama & Me! 🏆` });
  };

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Progress" showBack subtitle="Your challenge history" />
      <ScrollView style={{ backgroundColor: colors.background }}>
        <AnimatedScreenBody className="pt-4 pb-8">
          <CalendarHeatmap dates={getCompletionDates()} />

          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
            <FilterChip label="Active" active={tab === 'active'} onPress={() => setTab('active')} />
            <FilterChip label="Completed" active={tab === 'completed'} onPress={() => setTab('completed')} />
          </View>

          {items.length === 0 ? (
            <EmptyState
              emoji={tab === 'active' ? '🏃‍♀️' : '🏆'}
              title={tab === 'active' ? 'No active challenges' : 'No completed challenges yet'}
              message={
                tab === 'active'
                  ? 'Browse the catalog and start a new program.'
                  : 'Finish an active challenge to see it here.'
              }
              actionLabel="Browse challenges"
              onAction={() => router.replace('/(app)/challenges' as never)}
            />
          ) : (
            items.map((enrollment) => {
              const challenge = EXERCISE_CHALLENGES.find((c) => c.id === enrollment.challengeId);
              if (!challenge) return null;
              const progress = enrollment.completedDayIndices.length / challenge.durationDays;
              return (
                <View key={enrollment.challengeId}>
                  <EnrollmentCard
                    title={challenge.title}
                    subtitle={`${enrollment.completedDayIndices.length}/${challenge.durationDays} days`}
                    progress={progress}
                    streak={enrollment.streak}
                    status={enrollment.status === 'paused' ? 'Paused' : undefined}
                    onPress={() =>
                      enrollment.status === 'active'
                        ? router.push('/(app)/challenges/active' as never)
                        : router.push({ pathname: '/(app)/challenges/[id]' as never, params: { id: enrollment.challengeId } })
                    }
                    onResume={
                      enrollment.status === 'paused'
                        ? () => {
                            resume(enrollment.challengeId);
                            router.push('/(app)/challenges/active' as never);
                          }
                        : undefined
                    }
                  />
                  {enrollment.status === 'completed' ? (
                    <Button
                      title="Share certificate"
                      variant="outline"
                      size="sm"
                      fullWidth
                      onPress={() => shareCertificate(challenge.title)}
                    />
                  ) : null}
                </View>
              );
            })
          )}

          {completed.length > 0 ? (
            <Card muted style={{ marginTop: 16, alignItems: 'center', padding: 20 }}>
              <BodyText style={{ fontSize: 40 }}>🏅</BodyText>
              <BodyText semibold className="mt-2">Certificate of completion</BodyText>
              <BodyText muted style={{ textAlign: 'center', marginTop: 4 }}>
                {completed.length} challenge{completed.length > 1 ? 's' : ''} completed
              </BodyText>
            </Card>
          ) : null}
        </AnimatedScreenBody>
      </ScrollView>
    </AnimatedScreen>
  );
}
