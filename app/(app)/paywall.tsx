import { View } from 'react-native';
import { router } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  Heading,
  BodyText,
  Button,
  Card,
  MotionView,
  STAGGER_MS,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { SUBSCRIPTION_PRODUCTS } from '@/core/config';
import { subscriptionApi } from '@/features/subscription/api/subscription-api';

const FEATURES = [
  'Unlimited AI parenting coach',
  'Advanced exercise challenges',
  'Personalized meal plans',
  'Priority community support',
  'Growth percentile charts',
  'Family sharing (up to 2 caregivers)',
];

export default function PaywallScreen() {
  const { colors } = useTheme();
  const [loading, setLoading] = useState(false);

  const handlePurchase = async (product: string) => {
    setLoading(true);
    try {
      await subscriptionApi.purchasePackage(product);
      Alert.alert('Welcome to Premium!', 'You now have access to all premium features.');
      router.back();
    } catch (error) {
      Alert.alert('Purchase failed', (error as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatedScreen className="pb-4">
      <AnimatedScreenBody className="justify-between pb-8">
        <View>
          <MotionView delay={0} variant="zoomIn" className="pt-8">
            <Heading className="text-center text-3xl mb-2">Mama & Me Premium</Heading>
            <BodyText muted className="text-center mb-8">Everything you need for a thriving motherhood journey</BodyText>
          </MotionView>

          {FEATURES.map((feature, index) => (
            <MotionView key={feature} delay={120 + index * STAGGER_MS} className="flex-row items-center mb-3 gap-3">
              <BodyText style={{ color: colors.sage }}>✓</BodyText>
              <BodyText>{feature}</BodyText>
            </MotionView>
          ))}
        </View>

        <View className="gap-3">
          <Card enterDelay={120 + FEATURES.length * STAGGER_MS}>
            <BodyText className="font-bold text-lg" style={{ color: colors.text }}>Annual — Best Value</BodyText>
            <BodyText muted className="mb-3">$59.99/year ($4.99/mo)</BodyText>
            <Button
              title="Subscribe Annually"
              fullWidth
              loading={loading}
              onPress={() => handlePurchase(SUBSCRIPTION_PRODUCTS.ANNUAL)}
            />
          </Card>
          <Button
            title="Monthly — $9.99/mo"
            variant="outline"
            fullWidth
            enterDelay={190 + FEATURES.length * STAGGER_MS}
            onPress={() => handlePurchase(SUBSCRIPTION_PRODUCTS.MONTHLY)}
          />
          <Button
            title="Restore Purchases"
            variant="ghost"
            fullWidth
            enterDelay={260 + FEATURES.length * STAGGER_MS}
            onPress={() => subscriptionApi.restorePurchases()}
          />
        </View>
      </AnimatedScreenBody>
    </AnimatedScreen>
  );
}
