import { useState } from 'react';
import { Alert, ScrollView } from 'react-native';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { RewardShopCard } from '@/features/gamification/components/gamification-components';
import { useGamificationHub } from '@/features/gamification/hooks/useGamificationHub';

export default function RewardsScreen() {
  const { colors } = useTheme();
  const { dashboard, loading, error, redeemReward, refresh, isRemote } = useGamificationHub();
  const [redeeming, setRedeeming] = useState<string | null>(null);

  const handleRedeem = async (slug: string) => {
    setRedeeming(slug);
    try {
      await redeemReward(slug);
    } catch {
      Alert.alert('Redeem failed', 'Could not redeem this reward. Try again.');
    } finally {
      setRedeeming(null);
    }
  };

  if (loading && !dashboard) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Reward shop" showBack />
        <LoadingSkeleton message="Loading rewards…" />
      </AnimatedScreen>
    );
  }

  if (error && !dashboard) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Reward shop" showBack />
        <ErrorState
          title="Could not load rewards"
          message={error}
          actionLabel="Retry"
          onAction={() => void refresh()}
        />
      </AnimatedScreen>
    );
  }

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader
        title="Reward shop"
        showBack
        subtitle={dashboard ? `${dashboard.profile.spendable_points} points available` : undefined}
      />
      <ScrollView style={{ backgroundColor: colors.background }}>
        <AnimatedScreenBody>
          {!isRemote ? (
            <BodyText muted>Connect to Supabase to redeem rewards.</BodyText>
          ) : (dashboard?.rewards ?? []).length === 0 ? (
            <EmptyState
              emoji="🎁"
              title="No rewards available"
              message="Check back soon for new items in the reward shop."
            />
          ) : (
            (dashboard?.rewards ?? []).map((reward) => (
              <RewardShopCard
                key={reward.slug}
                reward={reward}
                redeeming={redeeming === reward.slug}
                onRedeem={() => void handleRedeem(reward.slug)}
              />
            ))
          )}
        </AnimatedScreenBody>
      </ScrollView>
    </AnimatedScreen>
  );
}
