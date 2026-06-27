import { ScrollView, View, Text } from 'react-native';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  Card,
  Button,
  AppHeader,
  SectionHeader,
  QuickActionGrid,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { useAuthStore, useAppStore } from '@/core/stores';
import { getDailyTip } from '@/features/guidance/data/daily-tips';
import { getChildAge, getLifeStage } from '@/shared/utils/age';
import { router } from 'expo-router';
import { usePremiumGate } from '@/features/subscription/api/subscription-api';

export default function HomeScreen() {
  const { colors, typography, radii } = useTheme();
  const { profile } = useAuthStore();
  const children = useAppStore((s) => s.children);
  const activeChildId = useAppStore((s) => s.activeChildId);
  const { isPremium } = usePremiumGate();

  const activeChild =
    children.find((c) => c.id === activeChildId) ?? children[0] ?? null;
  const childBirthDate = activeChild?.birth_date ?? '2026-01-01';
  const age = getChildAge(childBirthDate);
  const stage = getLifeStage(childBirthDate);
  const dayOfYear = Math.floor(
    (Date.now() - new Date(new Date().getFullYear(), 0, 0).getTime()) / 86400000
  );
  const dailyTip = getDailyTip(stage, dayOfYear);
  const firstName = profile?.full_name?.split(' ')[0];

  const quickActions = [
    { id: 'health', label: 'Log health', emoji: '📝', route: '/(app)/(tabs)/health' },
    { id: 'growth', label: 'Growth', emoji: '📈', route: '/(app)/(tabs)/child' },
    { id: 'routines', label: 'Routines', emoji: '⏰', route: '/(app)/(tabs)/child' },
    { id: 'challenges', label: 'Challenges', emoji: '🏃‍♀️', route: '/(app)/(tabs)/health' },
  ];

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader
        title={firstName ? `Hello, ${firstName}` : 'Hello'}
        subtitle="How are you today?"
        large
      />
      <ScrollView showsVerticalScrollIndicator={false} style={{ backgroundColor: colors.background }}>
        <AnimatedScreenBody className="pt-4">
          <Card
            className="mb-4"
            enterDelay={80}
            elevated
            style={{ borderLeftWidth: 4, borderLeftColor: colors.accent }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <Text style={{ fontSize: 18 }}>💡</Text>
              <Text style={[typography.bodySemibold, { color: colors.accent, flex: 1 }]}>
                Today's tip
              </Text>
              {dailyTip.isPremium && !isPremium ? (
                <View
                  style={{
                    paddingHorizontal: 8,
                    paddingVertical: 3,
                    borderRadius: radii.sm,
                    backgroundColor: colors.accent,
                  }}
                >
                  <Text style={[typography.tabLabel, { color: '#FFFFFF' }]}>PRIME</Text>
                </View>
              ) : null}
            </View>
            <Text style={[typography.bodySemibold, { marginBottom: 6 }]}>{dailyTip.title}</Text>
            <Text style={typography.caption}>{dailyTip.body}</Text>
          </Card>

          <View style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}>
            <Card className="flex-1" enterDelay={150} elevated style={{ flex: 1 }}>
              <Text style={{ fontSize: 28, marginBottom: 8 }}>👶</Text>
              <Text style={typography.label}>Baby age</Text>
              <Text style={[typography.bodySemibold, { marginTop: 2 }]}>{age.label}</Text>
            </Card>
            <Card className="flex-1" enterDelay={220} elevated style={{ flex: 1 }}>
              <Text style={{ fontSize: 28, marginBottom: 8 }}>🌱</Text>
              <Text style={typography.label}>Stage</Text>
              <Text style={[typography.bodySemibold, { marginTop: 2, textTransform: 'capitalize' }]}>
                {stage.replace('_', ' ')}
              </Text>
            </Card>
          </View>

          <SectionHeader title="Quick actions" />
          <View style={{ marginBottom: 24 }}>
            <QuickActionGrid
              actions={quickActions.map((action) => ({
                ...action,
                onPress: () => router.push(action.route as never),
              }))}
            />
          </View>

          {!isPremium ? (
            <Card className="mb-8" enterDelay={400} muted elevated>
              <Text style={[typography.h3, { marginBottom: 6 }]}>Unlock Premium</Text>
              <Text style={[typography.caption, { marginBottom: 14 }]}>
                AI coach, advanced challenges, and personalized meal plans
              </Text>
              <Button title="Try Premium — free trial" size="sm" onPress={() => router.push('/(app)/paywall')} />
            </Card>
          ) : null}
        </AnimatedScreenBody>
      </ScrollView>
    </AnimatedScreen>
  );
}
