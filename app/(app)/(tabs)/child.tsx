import { ScrollView, View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenContainer, Heading, BodyText, Card } from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { getMilestonesForStage } from '@/features/guidance/data/milestones';
import { getChildAge, getLifeStage } from '@/shared/utils/age';
import { NUTRITION_GUIDES } from '@/features/nutrition/data/nutrition-guides';

export default function ChildScreen() {
  const { colors } = useTheme();
  const birthDate = '2026-01-01';
  const stage = getLifeStage(birthDate);
  const age = getChildAge(birthDate);
  const milestones = getMilestonesForStage(stage);
  const feedingGuide = NUTRITION_GUIDES.find((g) => g.lifeStage === 'infant' || g.lifeStage === 'newborn');

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: colors.background }}>
      <ScrollView>
        <ScreenContainer>
          <Heading className="pt-4 mb-1">Baby Development</Heading>
          <BodyText muted className="mb-6">{age.label} · {stage.replace('_', ' ')}</BodyText>

          <BodyText className="font-semibold mb-3" style={{ color: colors.text }}>Milestones to watch</BodyText>
          {milestones.length > 0 ? milestones.map((m) => (
            <Card key={m.id} className="mb-3">
              <View className="flex-row justify-between items-start">
                <View className="flex-1">
                  <BodyText className="font-semibold" style={{ color: colors.text }}>{m.title}</BodyText>
                  <BodyText muted className="text-sm mt-1">{m.description}</BodyText>
                </View>
                <View className="px-2 py-1 rounded-lg" style={{ backgroundColor: colors.sageLight }}>
                  <Text className="text-xs" style={{ color: colors.sage }}>{m.category}</Text>
                </View>
              </View>
            </Card>
          )) : (
            <BodyText muted>No milestones for this stage yet — check back soon!</BodyText>
          )}

          {feedingGuide && (
            <>
              <BodyText className="font-semibold mb-3 mt-4" style={{ color: colors.text }}>Feeding guidance</BodyText>
              <Card>
                <BodyText className="font-semibold mb-1" style={{ color: colors.text }}>{feedingGuide.title}</BodyText>
                <BodyText muted className="text-sm mb-3">{feedingGuide.description}</BodyText>
                {feedingGuide.tips.map((tip) => (
                  <BodyText key={tip} className="text-sm mb-1">• {tip}</BodyText>
                ))}
              </Card>
            </>
          )}

          <BodyText className="font-semibold mb-3 mt-6" style={{ color: colors.text }}>Vaccination schedule</BodyText>
          <Card>
            <BodyText muted className="text-sm">Connect Supabase to enable vaccination reminders based on CDC/WHO schedules for your region.</BodyText>
          </Card>
        </ScreenContainer>
      </ScrollView>
    </SafeAreaView>
  );
}
