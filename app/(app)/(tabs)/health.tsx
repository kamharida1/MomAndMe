import { ScrollView, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenContainer, Heading, BodyText, Card, Button } from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { NUTRITION_GUIDES } from '@/features/nutrition/data/nutrition-guides';
import { EXERCISE_CHALLENGES } from '@/features/nutrition/data/nutrition-guides';
import { usePremiumGate } from '@/features/subscription/api/subscription-api';
import { router } from 'expo-router';

export default function HealthScreen() {
  const { colors } = useTheme();
  const { isPremium, canAccess } = usePremiumGate();

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: colors.background }}>
      <ScrollView>
        <ScreenContainer>
          <Heading className="pt-4 mb-1">My Health</Heading>
          <BodyText muted className="mb-6">Postpartum recovery, nutrition & fitness</BodyText>

          <Card className="mb-4">
            <BodyText className="font-semibold mb-3" style={{ color: colors.text }}>Today's check-in</BodyText>
            {['Mood', 'Sleep', 'Energy', 'Pain level'].map((metric) => (
              <View key={metric} className="flex-row justify-between items-center py-2 border-b" style={{ borderColor: colors.border }}>
                <BodyText>{metric}</BodyText>
                <BodyText muted>Tap to log</BodyText>
              </View>
            ))}
            <Button title="Log Health" size="sm" className="mt-4" />
          </Card>

          <BodyText className="font-semibold mb-3" style={{ color: colors.text }}>Nutrition guides</BodyText>
          {NUTRITION_GUIDES.filter((g) => g.lifeStage === 'postpartum' || g.lifeStage === 'breastfeeding').map((guide) => (
            <Card key={guide.id} className="mb-3">
              <BodyText className="font-semibold" style={{ color: colors.text }}>{guide.title}</BodyText>
              <BodyText muted className="text-sm mt-1 mb-2">{guide.description}</BodyText>
              <BodyText className="text-sm" style={{ color: colors.sage }}>
                {guide.foods.slice(0, 4).join(' · ')}...
              </BodyText>
            </Card>
          ))}

          <BodyText className="font-semibold mb-3 mt-4" style={{ color: colors.text }}>Exercise challenges</BodyText>
          {EXERCISE_CHALLENGES.map((challenge) => (
            <Card key={challenge.id} className="mb-3">
              <View className="flex-row justify-between items-start">
                <View className="flex-1">
                  <BodyText className="font-semibold" style={{ color: colors.text }}>{challenge.title}</BodyText>
                  <BodyText muted className="text-sm mt-1">{challenge.description}</BodyText>
                  <BodyText muted className="text-xs mt-2">{challenge.durationDays} days · {challenge.difficulty}</BodyText>
                </View>
                {challenge.isPremium && !isPremium && (
                  <Button title="PRO" size="sm" variant="outline" onPress={() => router.push('/(app)/paywall')} />
                )}
              </View>
              {canAccess(!challenge.isPremium) && (
                <Button title="Start Challenge" size="sm" className="mt-3" variant="secondary" />
              )}
            </Card>
          ))}
        </ScreenContainer>
      </ScrollView>
    </SafeAreaView>
  );
}
