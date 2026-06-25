import { ScrollView, View, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ScreenContainer, Heading, BodyText, Card, Button } from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { useAuthStore } from '@/core/stores';
import { getDailyTip } from '@/features/guidance/data/daily-tips';
import { getChildAge, getLifeStage } from '@/shared/utils/age';
import { router } from 'expo-router';
import { usePremiumGate } from '@/features/subscription/api/subscription-api';

export default function HomeScreen() {
  const { colors } = useTheme();
  const { profile } = useAuthStore();
  const { isPremium } = usePremiumGate();

  const childBirthDate = '2026-01-01';
  const age = getChildAge(childBirthDate);
  const stage = getLifeStage(childBirthDate);
  const dayOfYear = Math.floor((Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000);
  const dailyTip = getDailyTip(stage, dayOfYear);

  const quickActions = [
    { label: 'Log health', emoji: '📝', route: '/(app)/(tabs)/health' },
    { label: 'Growth', emoji: '📈', route: '/(app)/(tabs)/child' },
    { label: 'Routines', emoji: '⏰', route: '/(app)/(tabs)/child' },
    { label: 'Challenges', emoji: '🏃‍♀️', route: '/(app)/(tabs)/health' },
  ];

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: colors.background }}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <ScreenContainer>
          <View className="pt-4 pb-2">
            <BodyText muted>Good morning{profile?.full_name ? `, ${profile.full_name.split(' ')[0]}` : ''}</BodyText>
            <Heading className="text-2xl mt-1">How are you today?</Heading>
          </View>

          <Card className="mb-4 mt-4" style={{ backgroundColor: colors.brandLight, borderColor: 'transparent' }}>
            <View className="flex-row items-center gap-2 mb-2">
              <Text>💡</Text>
              <BodyText className="font-semibold" style={{ color: colors.brand }}>Today's tip</BodyText>
              {dailyTip.isPremium && !isPremium && (
                <View className="px-2 py-0.5 rounded-full" style={{ backgroundColor: colors.brand }}>
                  <Text className="text-xs text-white font-bold">PRO</Text>
                </View>
              )}
            </View>
            <BodyText className="font-semibold text-base mb-1" style={{ color: colors.text }}>{dailyTip.title}</BodyText>
            <BodyText className="text-sm">{dailyTip.body}</BodyText>
          </Card>

          <View className="flex-row gap-3 mb-6">
            <Card className="flex-1">
              <Text className="text-2xl mb-1">👶</Text>
              <BodyText className="font-semibold text-sm" style={{ color: colors.text }}>Baby age</BodyText>
              <BodyText muted className="text-xs">{age.label}</BodyText>
            </Card>
            <Card className="flex-1">
              <Text className="text-2xl mb-1">🌱</Text>
              <BodyText className="font-semibold text-sm" style={{ color: colors.text }}>Stage</BodyText>
              <BodyText muted className="text-xs">{stage.replace('_', ' ')}</BodyText>
            </Card>
          </View>

          <BodyText className="font-semibold mb-3" style={{ color: colors.text }}>Quick actions</BodyText>
          <View className="flex-row flex-wrap gap-3 mb-6">
            {quickActions.map((action) => (
              <Card key={action.label} className="w-[47%]" onPress={() => router.push(action.route as never)}>
                <Text className="text-xl mb-2">{action.emoji}</Text>
                <BodyText className="font-medium text-sm" style={{ color: colors.text }}>{action.label}</BodyText>
              </Card>
            ))}
          </View>

          {!isPremium && (
            <Card className="mb-8">
              <BodyText className="font-semibold mb-1" style={{ color: colors.text }}>Unlock Premium</BodyText>
              <BodyText muted className="text-sm mb-3">AI coach, advanced challenges, and personalized meal plans</BodyText>
              <Button title="Try Premium" size="sm" onPress={() => router.push('/(app)/paywall')} />
            </Card>
          )}
        </ScreenContainer>
      </ScrollView>
    </SafeAreaView>
  );
}
