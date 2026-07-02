import { Alert, ScrollView, Share, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Button,
  Card,
  ErrorState,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { EXERCISE_CHALLENGES } from '@/features/nutrition/data/nutrition-guides';
import { usePremiumGate } from '@/features/subscription/api/subscription-api';
import { useChallengeStore } from '@/features/challenges/stores/challenge-store';
import { MetaBadges } from '@/features/health/components/health-components';

export default function ChallengeDetailScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { colors } = useTheme();
  const { isLocked } = usePremiumGate();
  const { getEnrollment, enroll } = useChallengeStore();

  const challenge = EXERCISE_CHALLENGES.find((c) => c.id === id);

  if (!challenge) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Challenge" showBack />
        <ErrorState title="Not found" message="This challenge could not be loaded." />
      </AnimatedScreen>
    );
  }

  const locked = isLocked(challenge.isPremium);
  const enrollment = getEnrollment(challenge.id);
  const previewDays = challenge.dailyTasks.slice(0, 5);

  const start = () => {
    if (locked) {
      router.push('/(app)/paywall');
      return;
    }
    try {
      enroll(challenge.id);
      router.push('/(app)/challenges/active' as never);
    } catch {
      Alert.alert('Enrollment failed', 'Please try again.');
    }
  };

  const share = () => {
    void Share.share({
      message: `Join me on "${challenge.title}" in Mama & Me — ${challenge.durationDays} days of guided wellness.`,
    });
  };

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title={challenge.title} showBack />
      <ScrollView style={{ backgroundColor: colors.background }}>
        <AnimatedScreenBody className="pt-4 pb-8">
          <Card muted elevated style={{ marginBottom: 16, paddingVertical: 40, alignItems: 'center' }}>
            <BodyText style={{ fontSize: 56 }}>🏃‍♀️</BodyText>
          </Card>

          <MetaBadges
            items={[
              `${challenge.durationDays} days`,
              challenge.difficulty,
              challenge.category.replace('_', ' '),
              challenge.isPremium ? 'Premium' : 'Free',
            ]}
          />

          <BodyText className="mb-6">{challenge.description}</BodyText>

          <BodyText semibold style={{ marginBottom: 10 }}>Day preview</BodyText>
          {previewDays.map((task, i) => (
            <Card key={`${challenge.id}-day-${i + 1}`} muted style={{ marginBottom: 8 }}>
              <BodyText muted>Day {i + 1}</BodyText>
              <BodyText>{task}</BodyText>
            </Card>
          ))}

          <View className="mt-6 gap-3">
            {enrollment?.status === 'active' ? (
              <Button title="Continue challenge" fullWidth onPress={() => router.push('/(app)/challenges/active' as never)} />
            ) : enrollment?.status === 'completed' ? (
              <BodyText semibold style={{ color: colors.success, textAlign: 'center' }}>
                ✓ You completed this challenge
              </BodyText>
            ) : enrollment?.status === 'paused' ? (
              <Button title="Resume challenge" fullWidth onPress={() => router.push('/(app)/challenges/progress' as never)} />
            ) : (
              <Button title={locked ? 'Unlock with Premium' : 'Start challenge'} fullWidth onPress={start} />
            )}
            <Button title="Share challenge" variant="outline" fullWidth onPress={share} />
          </View>
        </AnimatedScreenBody>
      </ScrollView>
    </AnimatedScreen>
  );
}
