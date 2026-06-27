import { ScrollView, View } from 'react-native';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  Heading,
  BodyText,
  Card,
  Button,
  MotionView,
  STAGGER_MS,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { NUTRITION_GUIDES } from '@/features/nutrition/data/nutrition-guides';
import { EXERCISE_CHALLENGES } from '@/features/nutrition/data/nutrition-guides';
import { usePremiumGate } from '@/features/subscription/api/subscription-api';
import { router } from 'expo-router';

export default function HealthScreen() {
  const { colors } = useTheme();
  const { isPremium, canAccess } = usePremiumGate();

  const postpartumGuides = NUTRITION_GUIDES.filter((g) => g.lifeStage === 'postpartum' || g.lifeStage === 'breastfeeding');

  return (
    <AnimatedScreen>
      <ScrollView>
        <AnimatedScreenBody>
          <MotionView delay={0} variant="fadeDown" className="pt-4">
            <Heading className="mb-1">My Health</Heading>
            <BodyText muted className="mb-6">Postpartum recovery, nutrition & fitness</BodyText>
          </MotionView>

          <Card className="mb-4" enterDelay={100}>
            <BodyText className="font-semibold mb-3" style={{ color: colors.text }}>Today's check-in</BodyText>
            {['Mood', 'Sleep', 'Energy', 'Pain level'].map((metric) => (
              <View key={metric} className="flex-row justify-between items-center py-2 border-b" style={{ borderColor: colors.border }}>
                <BodyText>{metric}</BodyText>
                <BodyText muted>Tap to log</BodyText>
              </View>
            ))}
            <Button title="Log Health" size="sm" className="mt-4" enterDelay={240} />
          </Card>

          <MotionView delay={280}>
            <BodyText className="font-semibold mb-3" style={{ color: colors.text }}>Nutrition guides</BodyText>
          </MotionView>
          {postpartumGuides.map((guide, index) => (
            <Card key={guide.id} className="mb-3" enterDelay={350 + index * STAGGER_MS}>
              <BodyText className="font-semibold" style={{ color: colors.text }}>{guide.title}</BodyText>
              <BodyText muted className="text-sm mt-1 mb-2">{guide.description}</BodyText>
              <BodyText className="text-sm" style={{ color: colors.sage }}>
                {guide.foods.slice(0, 4).join(' · ')}...
              </BodyText>
            </Card>
          ))}

          <MotionView delay={500}>
            <BodyText className="font-semibold mb-3 mt-4" style={{ color: colors.text }}>Exercise challenges</BodyText>
          </MotionView>
          {EXERCISE_CHALLENGES.map((challenge, index) => (
            <Card key={challenge.id} className="mb-3" enterDelay={570 + index * STAGGER_MS}>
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
        </AnimatedScreenBody>
      </ScrollView>
    </AnimatedScreen>
  );
}
