import { useEffect, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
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
  MotionView,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { SUBSCRIPTION_PRODUCTS } from '@/core/config';
import { isExpoGo } from '@/core/lib/runtime';
import { useSubscriptionStore } from '@/core/stores';
import { subscriptionApi } from '@/features/subscription/api/subscription-api';
import {
  FeatureChecklist,
  LegalLinks,
  PlanCard,
} from '@/features/subscription/components/subscription-components';
import { PLAN_PRICES, PREMIUM_FEATURES } from '@/features/subscription/data/subscription-data';

type ScreenState = 'loading' | 'ready' | 'purchasing' | 'success' | 'subscribed' | 'error';

export default function PaywallScreen() {
  const { colors, typography } = useTheme();
  const { isPremium, tier } = useSubscriptionStore();
  const [screenState, setScreenState] = useState<ScreenState>('loading');
  const [selectedPlan, setSelectedPlan] = useState<'annual' | 'monthly' | 'family'>('annual');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      if (isPremium) {
        setScreenState('subscribed');
        return;
      }
      try {
        await subscriptionApi.getCustomerInfo();
        const { isPremium: premium } = useSubscriptionStore.getState();
        if (premium) {
          setScreenState('subscribed');
          return;
        }
        await subscriptionApi.getOfferings();
        setScreenState('ready');
      } catch {
        setErrorMessage('Store unavailable — try again later.');
        setScreenState('error');
      }
    };
    void load();
  }, [isPremium]);

  const productForPlan = () => {
    if (selectedPlan === 'monthly') return SUBSCRIPTION_PRODUCTS.MONTHLY;
    if (selectedPlan === 'family') return SUBSCRIPTION_PRODUCTS.FAMILY_ANNUAL;
    return SUBSCRIPTION_PRODUCTS.ANNUAL;
  };

  useEffect(() => {
    if (screenState !== 'success') return;
    const timer = setTimeout(() => router.back(), 1500);
    return () => clearTimeout(timer);
  }, [screenState]);

  const handlePurchase = async () => {
    setScreenState('purchasing');
    try {
      await subscriptionApi.purchasePackage(productForPlan());
      setScreenState('success');
    } catch (error) {
      const message = (error as Error).message;
      if (message.toLowerCase().includes('cancel')) {
        setScreenState('ready');
        return;
      }
      Alert.alert('Purchase failed', message);
      setScreenState('ready');
    }
  };

  const handleRestore = async () => {
    setScreenState('loading');
    try {
      const result = await subscriptionApi.restorePurchases();
      if (result.isPremium) {
        Alert.alert('Restored', 'Your subscription is active.');
        router.back();
      } else {
        Alert.alert('No purchases found', 'We could not find an active subscription for this account.');
        setScreenState('ready');
      }
    } catch {
      Alert.alert('Restore failed', 'Could not restore purchases. Try again later.');
      setScreenState('ready');
    }
  };

  if (screenState === 'loading') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Premium" showBack />
        <LoadingSkeleton message="Loading plans…" />
      </AnimatedScreen>
    );
  }

  if (screenState === 'error') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Premium" showBack />
        <ErrorState
          title="Store unavailable"
          message={errorMessage ?? 'Could not load subscription options.'}
          actionLabel="Try again"
          onAction={() => {
            setScreenState('loading');
            void subscriptionApi.getOfferings().then(() => setScreenState('ready')).catch(() => setScreenState('error'));
          }}
        />
      </AnimatedScreen>
    );
  }

  if (screenState === 'subscribed') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Premium" showBack />
        <AnimatedScreenBody className="justify-center items-center py-12">
          <Text style={{ fontSize: 48, marginBottom: 16 }}>✨</Text>
          <Heading className="text-center mb-2">You&apos;re on {tier === 'family' ? 'Family' : 'Premium'}!</Heading>
          <BodyText muted className="text-center mb-8">
            Enjoy full access to all premium features.
          </BodyText>
          <Button title="Manage subscription" fullWidth onPress={() => router.replace('/(app)/subscription' as never)} />
          <Button title="Close" variant="ghost" fullWidth onPress={() => router.back()} />
        </AnimatedScreenBody>
      </AnimatedScreen>
    );
  }

  if (screenState === 'success') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Premium" showBack />
        <AnimatedScreenBody className="justify-center items-center py-12">
          <Text style={{ fontSize: 48, marginBottom: 16 }}>🎉</Text>
          <Heading className="text-center">Welcome to Premium!</Heading>
          <BodyText muted className="text-center mt-2">Unlocking your features…</BodyText>
        </AnimatedScreenBody>
      </AnimatedScreen>
    );
  }

  return (
    <AnimatedScreen ambient={false} className="pb-4">
      <AppHeader title="Premium" showBack />
      <AnimatedScreenBody className="justify-between pb-8">
        <View>
          <MotionView delay={0} variant="zoomIn" className="pt-4">
            <Heading className="text-center text-3xl mb-2">Mama & Me Premium</Heading>
            <BodyText muted className="text-center mb-2">
              Everything you need for a thriving motherhood journey
            </BodyText>
            <Pressable
              onPress={() => router.push('/(app)/paywall/compare' as never)}
              style={{ alignSelf: 'center', marginBottom: 16 }}
            >
              <Text style={typography.link}>Compare all plans</Text>
            </Pressable>
          </MotionView>
          <FeatureChecklist features={PREMIUM_FEATURES} />
          {isExpoGo ? (
            <BodyText muted style={{ marginBottom: 12, textAlign: 'center' }}>
              Subscriptions require a development build. Super-admin accounts get premium in Expo Go.
            </BodyText>
          ) : null}
        </View>

        <View>
          <PlanCard
            title={`${PLAN_PRICES.annual.label} — Best Value`}
            price={PLAN_PRICES.annual.price}
            subprice={PLAN_PRICES.annual.subprice}
            bestValue
            selected={selectedPlan === 'annual'}
            onPress={() => setSelectedPlan('annual')}
          />
          <PlanCard
            title={PLAN_PRICES.monthly.label}
            price={PLAN_PRICES.monthly.price}
            selected={selectedPlan === 'monthly'}
            onPress={() => setSelectedPlan('monthly')}
          />
          <PlanCard
            title={PLAN_PRICES.family.label}
            price={PLAN_PRICES.family.price}
            subprice={PLAN_PRICES.family.subprice}
            selected={selectedPlan === 'family'}
            onPress={() => setSelectedPlan('family')}
          />
          <Button
            title={
              selectedPlan === 'family'
                ? 'Subscribe — Family Annual'
                : selectedPlan === 'monthly'
                  ? 'Subscribe — Monthly'
                  : 'Subscribe — Annual'
            }
            fullWidth
            loading={screenState === 'purchasing'}
            onPress={() => void handlePurchase()}
          />
          <Button title="Restore purchases" variant="ghost" fullWidth onPress={() => void handleRestore()} />
          <LegalLinks />
        </View>
      </AnimatedScreenBody>
    </AnimatedScreen>
  );
}
