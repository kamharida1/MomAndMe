import { View } from 'react-native';
import { router } from 'expo-router';
import { ScreenContainer, Button, Heading, BodyText } from '@/shared/components/ui';

const STEPS = [
  { emoji: '👶', title: 'Track your baby', desc: 'Growth, milestones, and vaccinations in one place' },
  { emoji: '💪', title: 'Recover & thrive', desc: 'Postpartum health, nutrition, and gentle exercise' },
  { emoji: '🤖', title: 'AI parenting coach', desc: 'Personalized guidance whenever you need it' },
];

export default function OnboardingScreen() {
  return (
    <ScreenContainer className="justify-between pb-12">
      <View className="pt-16">
        <Heading className="text-3xl mb-3">Let's set things up</Heading>
        <BodyText muted className="mb-10">A few quick steps to personalize your experience</BodyText>

        {STEPS.map((step) => (
          <View key={step.title} className="flex-row items-center mb-6 gap-4">
            <View className="w-12 h-12 rounded-2xl items-center justify-center bg-brand-100">
              <BodyText>{step.emoji}</BodyText>
            </View>
            <View className="flex-1">
              <BodyText className="font-semibold text-base" style={{ color: undefined }}>{step.title}</BodyText>
              <BodyText muted className="text-sm">{step.desc}</BodyText>
            </View>
          </View>
        ))}
      </View>

      <Button title="Continue" fullWidth onPress={() => router.push('/(onboarding)/add-child')} />
    </ScreenContainer>
  );
}
