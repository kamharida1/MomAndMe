import { useEffect, useState } from 'react';
import { Alert, Linking, Platform, Text, View } from 'react-native';
import { router } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Button,
  ErrorState,
  Heading,
  LoadingSkeleton,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { useSubscriptionStore } from '@/core/stores';
import { subscriptionApi } from '@/features/subscription/api/subscription-api';
import { PlanBadge, MetaList } from '@/features/subscription/components/subscription-components';
import { FAMILY_BENEFITS, PREMIUM_BENEFITS } from '@/features/subscription/data/subscription-data';

function formatRenewal(date: string | null): string {
  if (!date) return 'Renews automatically';
  const d = new Date(date);
  if (Number.isNaN(d.getTime())) return 'Renews automatically';
  return `Renews ${d.toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' })}`;
}

function isGracePeriod(expirationDate: string | null): boolean {
  if (!expirationDate) return false;
  const exp = new Date(expirationDate).getTime();
  const now = Date.now();
  return exp < now && exp > now - 7 * 86400000;
}

function isExpired(expirationDate: string | null): boolean {
  if (!expirationDate) return false;
  return new Date(expirationDate).getTime() < Date.now() - 7 * 86400000;
}

export default function ManageSubscriptionScreen() {
  const { colors } = useTheme();
  const { isPremium, tier, expirationDate, isLoading } = useSubscriptionStore();
  const [syncError, setSyncError] = useState(false);
  const [refreshing, setRefreshing] = useState(false);

  const refresh = async () => {
    setRefreshing(true);
    setSyncError(false);
    try {
      await subscriptionApi.getCustomerInfo();
    } catch {
      setSyncError(true);
    } finally {
      setRefreshing(false);
    }
  };

  useEffect(() => {
    void refresh();
  }, []);

  const openStoreManagement = () => {
    const url =
      Platform.OS === 'ios'
        ? 'https://apps.apple.com/account/subscriptions'
        : 'https://play.google.com/store/account/subscriptions';
    void Linking.openURL(url);
  };

  const grace = isGracePeriod(expirationDate);
  const expired = isExpired(expirationDate);

  if (isLoading && !refreshing) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Subscription" showBack />
        <LoadingSkeleton message="Loading subscription…" />
      </AnimatedScreen>
    );
  }

  if (syncError && !isPremium) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Subscription" showBack />
        <ErrorState
          title="Could not sync subscription"
          message="We couldn't verify your entitlement. Check your connection and try again."
          actionLabel="Retry"
          onAction={() => void refresh()}
        />
      </AnimatedScreen>
    );
  }

  if (!isPremium) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Subscription" showBack />
        <AnimatedScreenBody className="py-8">
          <PlanBadge tier="free" />
          <Heading className="text-xl mb-2">You&apos;re on the free plan</Heading>
          <BodyText muted className="mb-8">
            Upgrade to unlock the AI coach, meal plans, premium challenges, and more.
          </BodyText>
          <Button title="View Premium plans" fullWidth onPress={() => router.push('/(app)/paywall' as never)} />
          <Button
            title="Compare plans"
            variant="outline"
            fullWidth
            onPress={() => router.push('/(app)/paywall/compare' as never)}
          />
        </AnimatedScreenBody>
      </AnimatedScreen>
    );
  }

  const benefits = tier === 'family' ? FAMILY_BENEFITS : PREMIUM_BENEFITS;

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Subscription" showBack />
      <AnimatedScreenBody className="pb-8">
        <PlanBadge tier={tier} />
        {grace ? (
          <View
            style={{
              backgroundColor: colors.warningSurface,
              padding: 12,
              borderRadius: 8,
              marginBottom: 16,
            }}
          >
            <Text style={{ color: colors.warning, fontWeight: '600' }}>Grace period</Text>
            <BodyText muted style={{ marginTop: 4 }}>
              Your payment needs attention. Update billing to keep premium access.
            </BodyText>
          </View>
        ) : null}
        {expired ? (
          <View
            style={{
              backgroundColor: colors.errorSurface,
              padding: 12,
              borderRadius: 8,
              marginBottom: 16,
            }}
          >
            <Text style={{ color: colors.error, fontWeight: '600' }}>Subscription expired</Text>
            <BodyText muted style={{ marginTop: 4 }}>
              Resubscribe to restore premium features.
            </BodyText>
          </View>
        ) : null}
        <BodyText muted className="mb-6">{formatRenewal(expirationDate)}</BodyText>

        <BodyText semibold className="mb-3">Your benefits</BodyText>
        <MetaList items={benefits} />

        {tier === 'family' || tier === 'premium' ? (
          <View style={{ marginTop: 24 }}>
            <Button
              title="Family sharing"
              variant="outline"
              fullWidth
              onPress={() => router.push('/(app)/subscription/family' as never)}
            />
          </View>
        ) : null}

        <View style={{ marginTop: 16, gap: 12 }}>
          <Button title="Manage in App Store" fullWidth onPress={openStoreManagement} />
          <Button
            title="Contact support"
            variant="ghost"
            fullWidth
            onPress={() => Alert.alert('Support', 'Email hello@mamaandme.app for billing help.')}
          />
          <Button title="Refresh status" variant="ghost" fullWidth loading={refreshing} onPress={() => void refresh()} />
        </View>
      </AnimatedScreenBody>
    </AnimatedScreen>
  );
}
