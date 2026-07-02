import { useMemo, useState } from 'react';
import { Alert, ScrollView } from 'react-native';
import { router } from 'expo-router';
import { format, subDays } from 'date-fns';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Button,
  EmptyState,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { useActiveChild } from '@/features/child/hooks/useActiveChild';
import { useGrowthStore } from '@/features/growth/stores/growth-store';
import {
  DateRangeFilterTabs,
  LogRow,
  type DateRangeFilter,
} from '@/features/tracking/components/tracking-components';

export default function GrowthHistoryScreen() {
  const { colors } = useTheme();
  const activeChild = useActiveChild();
  const { forChild, remove } = useGrowthStore();
  const [filter, setFilter] = useState<DateRangeFilter>('all');

  const measurements = activeChild ? forChild(activeChild.id) : [];

  const filtered = useMemo(() => {
    if (filter === 'all') return measurements;
    const days = filter === '30d' ? 30 : 90;
    const cutoff = subDays(new Date(), days);
    return measurements.filter((m) => new Date(m.date) >= cutoff);
  }, [measurements, filter]);

  if (!activeChild) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Growth history" showBack />
        <EmptyState emoji="📈" title="No child profile" message="Add a child first." />
      </AnimatedScreen>
    );
  }

  const handleDelete = (id: string) => {
    Alert.alert('Delete measurement', 'This cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          try {
            remove(id);
          } catch {
            Alert.alert('Delete failed', 'Please try again.');
          }
        },
      },
    ]);
  };

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Growth history" showBack subtitle={activeChild.name} />
      <ScrollView style={{ backgroundColor: colors.background }}>
        <AnimatedScreenBody className="pt-4 pb-8">
          <DateRangeFilterTabs value={filter} onChange={setFilter} />

          {filtered.length === 0 ? (
            <>
              <BodyText muted style={{ marginBottom: 16 }}>
                {measurements.length === 0
                  ? 'No measurements recorded yet.'
                  : 'No measurements in this date range.'}
              </BodyText>
              <Button
                title="Add measurement"
                onPress={() => router.push('/(app)/child/growth/add' as never)}
              />
            </>
          ) : (
            filtered.map((m) => (
              <LogRow
                key={m.id}
                emoji="📏"
                title={format(new Date(m.date), 'MMM d, yyyy')}
                subtitle={[
                  m.weightKg ? `${m.weightKg} kg` : null,
                  m.heightCm ? `${m.heightCm} cm` : null,
                  m.headCm ? `head ${m.headCm} cm` : null,
                  m.notes,
                ]
                  .filter(Boolean)
                  .join(' · ')}
                onPress={() =>
                  router.push({
                    pathname: '/(app)/child/growth/add' as never,
                    params: { id: m.id },
                  })
                }
                onDelete={() => handleDelete(m.id)}
              />
            ))
          )}
        </AnimatedScreenBody>
      </ScrollView>
    </AnimatedScreen>
  );
}
