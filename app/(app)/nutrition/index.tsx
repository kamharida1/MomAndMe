import { useEffect, useMemo, useState } from 'react';
import { ScrollView } from 'react-native';
import { router } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Button,
  ErrorState,
  LoadingSkeleton,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { usePremiumGate } from '@/features/subscription/api/subscription-api';
import { NUTRITION_GUIDES } from '@/features/nutrition/data/nutrition-guides';
import { NUTRITION_STAGE_TABS } from '@/features/nutrition/stores/nutrition-store';
import { FilterChip, GuideCard, SearchBar } from '@/features/health/components/health-components';

export default function NutritionHubScreen() {
  const { colors } = useTheme();
  const { isLocked } = usePremiumGate();
  const mealPlanLocked = isLocked(true);
  const [filter, setFilter] = useState<string>('postpartum');
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');

  useEffect(() => {
    const timer = setTimeout(() => setStatus('loaded'), 400);
    return () => clearTimeout(timer);
  }, []);

  const filtered = useMemo(() => {
    let list = NUTRITION_GUIDES.filter((g) => g.lifeStage === filter);
    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (g) => g.title.toLowerCase().includes(q) || g.description.toLowerCase().includes(q)
      );
    }
    return list;
  }, [filter, search]);

  if (status === 'loading') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Nutrition" showBack />
        <LoadingSkeleton message="Loading guides…" />
      </AnimatedScreen>
    );
  }

  if (status === 'error') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Nutrition" showBack />
        <ErrorState title="Could not load guides" message="Try again later." actionLabel="Retry" onAction={() => setStatus('loading')} />
      </AnimatedScreen>
    );
  }

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Nutrition" showBack subtitle="Guides & meal planning" />
      <ScrollView style={{ backgroundColor: colors.background }}>
        <AnimatedScreenBody className="pt-4 pb-8">
          <SearchBar value={search} onChangeText={setSearch} placeholder="Search guides…" />

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
            {NUTRITION_STAGE_TABS.map((stage) => (
              <FilterChip key={stage.id} label={stage.label} active={filter === stage.id} onPress={() => setFilter(stage.id)} />
            ))}
          </ScrollView>

          <Button
            title={mealPlanLocked ? 'Weekly meal plan (Premium)' : 'Weekly meal plan'}
            fullWidth
            className="mb-3"
            onPress={() =>
              mealPlanLocked
                ? router.push('/(app)/paywall')
                : router.push('/(app)/nutrition/meal-plan' as never)
            }
          />
          <Button
            title="Food & symptom log"
            variant="outline"
            fullWidth
            className="mb-6"
            onPress={() => router.push('/(app)/nutrition/log' as never)}
          />

          {filtered.length === 0 ? (
            <BodyText muted>Guides coming for your stage — try another tab.</BodyText>
          ) : (
            filtered.map((guide) => (
              <GuideCard
                key={guide.id}
                guide={guide}
                onPress={() =>
                  router.push({ pathname: '/(app)/nutrition/[id]' as never, params: { id: guide.id } })
                }
              />
            ))
          )}
        </AnimatedScreenBody>
      </ScrollView>
    </AnimatedScreen>
  );
}
