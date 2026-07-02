import { useEffect, useState } from 'react';
import { Alert, View } from 'react-native';
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Button,
  Heading,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { ComparisonTable } from '@/features/subscription/components/subscription-components';
import type { PlanTier } from '@/features/subscription/data/subscription-data';

export default function PlanComparisonScreen() {
  const { colors } = useTheme();
  const insets = useSafeAreaInsets();
  const [selectedTier, setSelectedTier] = useState<PlanTier>('premium');

  const handleSelect = (tier: PlanTier) => {
    if (tier === 'free') {
      router.back();
      return;
    }
    setSelectedTier(tier);
  };

  return (
    <AnimatedScreen ambient={false} className="flex-1">
      <AppHeader title="Compare plans" showBack />
      <AnimatedScreenBody className="pb-28">
        <Heading className="text-xl mb-2">Free vs Premium vs Family</Heading>
        <BodyText muted className="mb-6">
          Choose the plan that fits your household.
        </BodyText>
        <ComparisonTable onSelectPlan={handleSelect} />
      </AnimatedScreenBody>

      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          paddingHorizontal: 16,
          paddingTop: 12,
          paddingBottom: insets.bottom + 12,
          backgroundColor: colors.surface,
          borderTopWidth: 1,
          borderTopColor: colors.border,
        }}
      >
        <Button
          title={selectedTier === 'family' ? 'Upgrade — Family' : 'Upgrade — Premium'}
          fullWidth
          onPress={() => router.replace('/(app)/paywall' as never)}
        />
      </View>
    </AnimatedScreen>
  );
}
