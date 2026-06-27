import { ScrollView, View, Text } from 'react-native';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  BodyText,
  Card,
  MotionView,
  STAGGER_MS,
  AppHeader,
  SectionHeader,
} from '@/shared/components/ui';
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
    <AnimatedScreen ambient={false}>
      <AppHeader title="Baby Development" subtitle={`${age.label} · ${stage.replace('_', ' ')}`} />
      <ScrollView style={{ backgroundColor: colors.background }}>
        <AnimatedScreenBody className="pt-4">
          <SectionHeader title="Milestones to watch" />
          {milestones.length > 0 ? milestones.map((m, index) => (
            <Card key={m.id} className="mb-3" enterDelay={160 + index * STAGGER_MS} elevated>
              <View className="flex-row justify-between items-start">
                <View className="flex-1">
                  <BodyText semibold>{m.title}</BodyText>
                  <BodyText muted className="mt-1">{m.description}</BodyText>
                </View>
                <View
                  style={{
                    paddingHorizontal: 8,
                    paddingVertical: 4,
                    borderRadius: 4,
                    backgroundColor: colors.sageLight,
                  }}
                >
                  <Text style={{ fontSize: 11, fontFamily: 'Inter_600SemiBold', color: colors.sage }}>
                    {m.category}
                  </Text>
                </View>
              </View>
            </Card>
          )) : (
            <MotionView delay={160}>
              <BodyText muted>No milestones for this stage yet — check back soon!</BodyText>
            </MotionView>
          )}

          {feedingGuide && (
            <>
              <MotionView delay={300}>
                <BodyText className="font-semibold mb-3 mt-4" style={{ color: colors.text }}>Feeding guidance</BodyText>
              </MotionView>
              <Card enterDelay={370}>
                <BodyText className="font-semibold mb-1" style={{ color: colors.text }}>{feedingGuide.title}</BodyText>
                <BodyText muted className="text-sm mb-3">{feedingGuide.description}</BodyText>
                {feedingGuide.tips.map((tip) => (
                  <BodyText key={tip} className="text-sm mb-1">• {tip}</BodyText>
                ))}
              </Card>
            </>
          )}

          <MotionView delay={440}>
            <BodyText className="font-semibold mb-3 mt-6" style={{ color: colors.text }}>Vaccination schedule</BodyText>
          </MotionView>
          <Card enterDelay={510}>
            <BodyText muted className="text-sm">Connect Supabase to enable vaccination reminders based on CDC/WHO schedules for your region.</BodyText>
          </Card>
        </AnimatedScreenBody>
      </ScrollView>
    </AnimatedScreen>
  );
}
