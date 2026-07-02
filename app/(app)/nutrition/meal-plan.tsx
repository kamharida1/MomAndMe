import { useEffect, useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Button,
  Card,
  Checkbox,
  LoadingSkeleton,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { usePremiumGate } from '@/features/subscription/api/subscription-api';
import {
  MEAL_SWAP_OPTIONS,
  useNutritionStore,
  type MealPlanDay,
} from '@/features/nutrition/stores/nutrition-store';
import { SwapSheet } from '@/features/health/components/health-components';

type MealKey = keyof Omit<MealPlanDay, 'day'>;

export default function MealPlanScreen() {
  const { colors } = useTheme();
  const { isPremium, isLoading } = usePremiumGate();
  const { mealPlan, mealPlanGenerated, generateMealPlan, swapMeal, toggleCooked, isCooked } =
    useNutritionStore();
  const [swapTarget, setSwapTarget] = useState<{ day: string; meal: MealKey } | null>(null);
  const [showGrocery, setShowGrocery] = useState(false);

  useEffect(() => {
    if (isLoading || !isPremium) return;
    if (!mealPlanGenerated) generateMealPlan();
  }, [isLoading, isPremium, mealPlanGenerated, generateMealPlan]);

  const groceryList = useMemo(() => {
    const items = new Set<string>();
    mealPlan.forEach((day) => {
      items.add(day.breakfast);
      items.add(day.lunch);
      items.add(day.dinner);
      items.add(day.snack);
    });
    return [...items].sort();
  }, [mealPlan]);

  if (isLoading) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Meal plan" showBack />
        <LoadingSkeleton message="Checking subscription…" />
      </AnimatedScreen>
    );
  }

  if (!isPremium) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Meal plan" showBack />
        <AnimatedScreenBody className="pt-4">
          <BodyText muted style={{ marginBottom: 16 }}>
            Personalized weekly meal plans are a Premium feature.
          </BodyText>
          <Button title="Unlock Premium" fullWidth onPress={() => router.push('/(app)/paywall')} />
        </AnimatedScreenBody>
      </AnimatedScreen>
    );
  }

  if (!mealPlanGenerated) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Meal plan" showBack />
        <AnimatedScreenBody className="pt-4">
          <BodyText muted style={{ marginBottom: 16 }}>Generate your first personalized weekly plan.</BodyText>
          <Button title="Generate meal plan" fullWidth onPress={() => generateMealPlan()} />
        </AnimatedScreenBody>
      </AnimatedScreen>
    );
  }

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Weekly meal plan" showBack subtitle="Tap swap to change a meal" />
      <ScrollView style={{ backgroundColor: colors.background }}>
        <AnimatedScreenBody className="pt-4 pb-8">
          <View style={{ flexDirection: 'row', gap: 8, marginBottom: 16 }}>
            <Button title="Regenerate" variant="outline" onPress={() => generateMealPlan()} />
            <Button
              title={showGrocery ? 'Hide grocery list' : 'Grocery list'}
              variant="secondary"
              onPress={() => setShowGrocery((v) => !v)}
            />
          </View>

          {showGrocery ? (
            <Card elevated style={{ marginBottom: 20 }}>
              <BodyText semibold style={{ marginBottom: 8 }}>Grocery list</BodyText>
              {groceryList.map((item, index) => (
                <BodyText key={`grocery-${index}-${item}`} muted>• {item}</BodyText>
              ))}
            </Card>
          ) : null}

          {mealPlan.map((dayPlan) => (
            <View key={dayPlan.day} style={{ marginBottom: 20 }}>
              <BodyText semibold style={{ marginBottom: 8 }}>{dayPlan.day}</BodyText>
              {(['breakfast', 'lunch', 'dinner', 'snack'] as MealKey[]).map((meal) => {
                const cooked = isCooked(dayPlan.day, meal);
                return (
                  <Card key={`${dayPlan.day}-${meal}`} elevated style={{ marginBottom: 8 }}>
                    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                      <BodyText muted style={{ textTransform: 'capitalize' }}>{meal}</BodyText>
                      <Checkbox
                        label="Cooked"
                        checked={cooked}
                        onToggle={() => toggleCooked(dayPlan.day, meal)}
                      />
                    </View>
                    <BodyText className="mt-1">{dayPlan[meal]}</BodyText>
                    <Button
                      title="Swap"
                      size="sm"
                      variant="outline"
                      className="mt-2"
                      onPress={() => setSwapTarget({ day: dayPlan.day, meal })}
                    />
                  </Card>
                );
              })}
            </View>
          ))}

          <Button title="Log what you ate" variant="secondary" fullWidth onPress={() => router.push('/(app)/nutrition/log' as never)} />
        </AnimatedScreenBody>
      </ScrollView>

      <SwapSheet
        visible={swapTarget !== null}
        title="Swap meal"
        options={MEAL_SWAP_OPTIONS}
        onClose={() => setSwapTarget(null)}
        onSelect={(option) => {
          if (swapTarget) swapMeal(swapTarget.day, swapTarget.meal, option);
          setSwapTarget(null);
        }}
      />
    </AnimatedScreen>
  );
}
