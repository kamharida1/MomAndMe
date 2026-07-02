import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Button,
  ErrorState,
  LoadingSkeleton,
  SectionHeader,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import {
  ActivityCelebration,
  ChallengeGoalCard,
  LevelHeader,
} from '@/features/gamification/components/gamification-components';
import { useGamificationHub } from '@/features/gamification/hooks/useGamificationHub';

export default function GamificationHubScreen() {
  const { colors } = useTheme();
  const {
    dashboard,
    loading,
    error,
    lastResult,
    refresh,
    completeChallenge,
    checkIn,
    isRemote,
  } = useGamificationHub();
  const [loggingSlug, setLoggingSlug] = useState<string | null>(null);
  const [celebration, setCelebration] = useState(lastResult);

  useEffect(() => {
    if (lastResult) setCelebration(lastResult);
  }, [lastResult]);

  const handleComplete = async (slug: string, target: number) => {
    setLoggingSlug(slug);
    try {
      const result = await completeChallenge(slug, target);
      if (result) setCelebration(result);
    } finally {
      setLoggingSlug(null);
    }
  };

  const handleLog = async (slug: string, increment: number, current: number, target: number) => {
    setLoggingSlug(slug);
    try {
      const next = Math.min(target, current + increment);
      const result = await completeChallenge(slug, next);
      if (result) setCelebration(result);
    } finally {
      setLoggingSlug(null);
    }
  };

  if (loading && !dashboard) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Rewards hub" showBack />
        <LoadingSkeleton message="Loading your progress…" />
      </AnimatedScreen>
    );
  }

  if (error && !dashboard) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Rewards hub" showBack />
        <ErrorState title="Could not load" message={error} actionLabel="Retry" onAction={() => void refresh()} />
      </AnimatedScreen>
    );
  }

  const profile = dashboard!.profile;
  const dailyDone = dashboard!.daily_challenges.filter((c) => c.is_completed).length;

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader
        title="Rewards hub"
        showBack
        subtitle={isRemote ? 'Synced with your account' : 'Offline preview'}
      />
      <ScrollView style={{ backgroundColor: colors.background }}>
        <AnimatedScreenBody className="pt-4 pb-8">
          <LevelHeader profile={profile} />

          {!isRemote ? (
            <BodyText muted style={{ marginBottom: 16 }}>
              Enable Supabase gamification to sync XP, streaks, and badges across devices.
            </BodyText>
          ) : null}

          <Button
            title="Daily check-in"
            fullWidth
            variant="outline"
            style={{ marginBottom: 20 }}
            onPress={async () => {
              const result = await checkIn();
              if (result) setCelebration(result);
            }}
          />

          <SectionHeader title="Today's challenges" />
          <BodyText muted style={{ marginBottom: 12 }}>
            {dailyDone} completed
          </BodyText>
          {dashboard!.daily_challenges.map((challenge) => (
            <ChallengeGoalCard
              key={challenge.slug}
              challenge={challenge}
              logging={loggingSlug === challenge.slug}
              onLog={(inc) =>
                void handleLog(
                  challenge.slug,
                  inc,
                  challenge.current_value,
                  challenge.target_value
                )
              }
              onComplete={() => void handleComplete(challenge.slug, challenge.target_value)}
            />
          ))}

          <SectionHeader title="This week" />
          <BodyText muted style={{ marginBottom: 12 }}>
            Longer goals, bigger rewards
          </BodyText>
          {dashboard!.weekly_challenges.map((challenge) => (
            <ChallengeGoalCard
              key={challenge.slug}
              challenge={challenge}
              logging={loggingSlug === challenge.slug}
              onLog={(inc) =>
                void handleLog(
                  challenge.slug,
                  inc,
                  challenge.current_value,
                  challenge.target_value
                )
              }
              onComplete={() => void handleComplete(challenge.slug, challenge.target_value)}
            />
          ))}

          <View style={{ flexDirection: 'row', gap: 8, marginTop: 8 }}>
            <Button
              title="All badges"
              variant="outline"
              style={{ flex: 1 }}
              onPress={() => router.push('/(app)/gamification/badges' as never)}
            />
            <Button
              title="Reward shop"
              style={{ flex: 1 }}
              onPress={() => router.push('/(app)/gamification/rewards' as never)}
            />
          </View>
        </AnimatedScreenBody>
      </ScrollView>

      <ActivityCelebration result={celebration} onClose={() => setCelebration(null)} />
    </AnimatedScreen>
  );
}
