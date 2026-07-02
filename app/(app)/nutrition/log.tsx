import { useMemo } from 'react';
import { ScrollView, View } from 'react-native';
import { format, isToday } from 'date-fns';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Card,
  EmptyState,
  SectionHeader,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { QUICK_LOG_ITEMS, useNutritionStore } from '@/features/nutrition/stores/nutrition-store';
import { QuickLogGrid } from '@/features/health/components/health-components';

export default function FoodLogScreen() {
  const { colors } = useTheme();
  const { foodLogs, addFoodLog, todayLogs } = useNutritionStore();

  const today = todayLogs();
  const recent = useMemo(() => foodLogs.slice(0, 20), [foodLogs]);

  const quickItems = QUICK_LOG_ITEMS.map((item) => ({
    label: item.label,
    emoji: item.emoji,
    onPress: () => addFoodLog(item.type, item.label),
  }));

  const symptomCount = today.filter((e) => e.type === 'symptom').length;

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Food log" showBack subtitle="Quick log & daily summary" />
      <ScrollView style={{ backgroundColor: colors.background }}>
        <AnimatedScreenBody className="pt-4 pb-8">
          <SectionHeader title="Quick log" />
          <QuickLogGrid items={quickItems} />

          <Card elevated style={{ marginBottom: 20 }}>
            <BodyText semibold>Today&apos;s summary</BodyText>
            {today.length === 0 ? (
              <BodyText muted className="mt-2">Log what you ate today.</BodyText>
            ) : (
              <BodyText muted className="mt-2">
                {today.length} entries · {today.filter((e) => e.type === 'water').length} water ·{' '}
                {symptomCount} symptom{symptomCount === 1 ? '' : 's'}
              </BodyText>
            )}
          </Card>

          <SectionHeader title="Recent entries" />
          {recent.length === 0 ? (
            <EmptyState
              emoji="🍽️"
              title="No entries yet"
              message="Tap a quick-log button above to record your first meal or snack."
            />
          ) : (
            recent.map((entry) => (
              <Card key={entry.id} elevated style={{ marginBottom: 8 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <BodyText semibold>{entry.label}</BodyText>
                  <BodyText muted>
                    {isToday(new Date(entry.loggedAt))
                      ? format(new Date(entry.loggedAt), 'h:mm a')
                      : format(new Date(entry.loggedAt), 'MMM d, h:mm a')}
                  </BodyText>
                </View>
                <BodyText muted className="mt-1" style={{ textTransform: 'capitalize' }}>
                  {entry.type.replace('_', ' ')}
                </BodyText>
                {entry.notes ? <BodyText className="mt-1">{entry.notes}</BodyText> : null}
              </Card>
            ))
          )}
        </AnimatedScreenBody>
      </ScrollView>
    </AnimatedScreen>
  );
}
