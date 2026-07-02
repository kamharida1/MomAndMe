import { useCallback, useEffect, useRef, useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Button,
  Card,
  SectionHeader,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { NUTRITION_GUIDES } from '@/features/nutrition/data/nutrition-guides';
import { EXERCISE_CHALLENGES } from '@/features/nutrition/data/nutrition-guides';
import { usePremiumGate } from '@/features/subscription/api/subscription-api';
import { useHealthStore } from '@/features/health/stores/health-store';
import { useChallengeStore } from '@/features/challenges/stores/challenge-store';
import { useNetworkStatus } from '@/core/hooks/useNetworkStatus';
import { useOfflineStore } from '@/core/stores';
import { SimpleLineChart } from '@/features/tracking/components/tracking-components';
import { OfflineBanner } from '@/features/dashboard/components/dashboard-components';
import { format } from 'date-fns';

export default function HealthScreen() {
  const { colors } = useTheme();
  const { isPremium } = usePremiumGate();
  const { getToday, recentWeights, hasAnyCheckIn } = useHealthStore();
  const { getActive } = useChallengeStore();
  const { isOffline } = useNetworkStatus();
  const offlineQueue = useOfflineStore((s) => s.queue.length);
  const [refreshing, setRefreshing] = useState(false);
  const refreshTimerRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => {
    if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
  }, []);

  const todayCheckIn = getToday();
  const activeChallenge = getActive();
  const weights = recentWeights();
  const postpartumGuides = NUTRITION_GUIDES.filter(
    (g) => g.lifeStage === 'postpartum' || g.lifeStage === 'breastfeeding'
  ).slice(0, 2);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    if (refreshTimerRef.current) clearTimeout(refreshTimerRef.current);
    refreshTimerRef.current = setTimeout(() => setRefreshing(false), 600);
  }, []);

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="My Health" subtitle="Postpartum recovery dashboard" large />
      <ScrollView
        style={{ backgroundColor: colors.background }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={colors.accent} />}
      >
        <AnimatedScreenBody variant="tab">
          {isOffline ? (
            <OfflineBanner message="You're offline — changes will sync when connected." />
          ) : null}
          {offlineQueue > 0 ? (
            <OfflineBanner message={`${offlineQueue} item(s) waiting to sync.`} />
          ) : null}

          <Card elevated style={{ marginBottom: 20 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 12 }}>
              <BodyText semibold>Today&apos;s check-in</BodyText>
              {todayCheckIn ? (
                <BodyText style={{ color: colors.success, fontSize: 12 }}>✓ Done</BodyText>
              ) : (
                <BodyText muted style={{ fontSize: 12 }}>Pending</BodyText>
              )}
            </View>

            {todayCheckIn ? (
              <BodyText muted>
                Mood {todayCheckIn.mood}/5 · Sleep {todayCheckIn.sleep}/5 · Energy {todayCheckIn.energy}/5
              </BodyText>
            ) : !hasAnyCheckIn() ? (
              <BodyText muted style={{ marginBottom: 12 }}>
                Log your first check-in to start tracking recovery.
              </BodyText>
            ) : (
              <BodyText muted style={{ marginBottom: 12 }}>
                Take a moment to log how you&apos;re feeling today.
              </BodyText>
            )}

            <Button
              title={todayCheckIn ? 'Update check-in' : 'Log check-in'}
              onPress={() => router.push('/(app)/health/check-in' as never)}
              fullWidth
            />
          </Card>

          {weights.length >= 2 ? (
            <>
              <SectionHeader title="Weight trend" />
              <SimpleLineChart
                values={weights.map((w) => w.value)}
                labels={weights.map((w) => format(new Date(w.date), 'MMM d'))}
                unit="kg"
              />
            </>
          ) : null}

          <SectionHeader title="Nutrition" action="See all" onAction={() => router.push('/(app)/nutrition' as never)} />
          {postpartumGuides.map((guide) => (
            <Card
              key={guide.id}
              elevated
              onPress={() =>
                router.push({ pathname: '/(app)/nutrition/[id]' as never, params: { id: guide.id } })
              }
              style={{ marginBottom: 10 }}
            >
              <BodyText semibold>{guide.title}</BodyText>
              <BodyText muted className="mt-1">{guide.description}</BodyText>
            </Card>
          ))}
          <Button
            title="Food & symptom log"
            variant="outline"
            fullWidth
            className="mb-6"
            onPress={() => router.push('/(app)/nutrition/log' as never)}
          />

          <SectionHeader title="Challenges" action="Browse" onAction={() => router.push('/(app)/challenges' as never)} />
          {activeChallenge ? (
            <Card
              elevated
              onPress={() => router.push('/(app)/challenges/active' as never)}
              style={{ marginBottom: 12, borderLeftWidth: 4, borderLeftColor: colors.accent }}
            >
              <BodyText semibold>Active challenge</BodyText>
              <BodyText muted>
                Day {activeChallenge.currentDay} · 🔥 {activeChallenge.streak} streak
              </BodyText>
            </Card>
          ) : null}
          {EXERCISE_CHALLENGES.slice(0, 2).map((challenge) => (
            <Card key={challenge.id} elevated style={{ marginBottom: 10 }}>
              <BodyText semibold>{challenge.title}</BodyText>
              <BodyText muted className="mt-1">{challenge.description}</BodyText>
              {challenge.isPremium && !isPremium ? (
                <Button title="Unlock PRO" size="sm" variant="outline" className="mt-3" onPress={() => router.push('/(app)/paywall')} />
              ) : (
                <Button
                  title="View challenge"
                  size="sm"
                  variant="secondary"
                  className="mt-3"
                  onPress={() =>
                    router.push({ pathname: '/(app)/challenges/[id]' as never, params: { id: challenge.id } })
                  }
                />
              )}
            </Card>
          ))}
        </AnimatedScreenBody>
      </ScrollView>
    </AnimatedScreen>
  );
}
