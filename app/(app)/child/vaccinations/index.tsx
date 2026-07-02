import { useEffect, useMemo, useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Button,
  Card,
  EmptyState,
  LoadingSkeleton,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { useActiveChild } from '@/features/child/hooks/useActiveChild';
import { useVaccineStore, type VaccineStatus } from '@/features/vaccinations/stores/vaccine-store';
import { FilterChip, StatusBadge, TrackingFab } from '@/features/tracking/components/tracking-components';
import { format } from 'date-fns';

type StatusFilter = 'all' | VaccineStatus;

export default function VaccinationsScreen() {
  const { colors } = useTheme();
  const activeChild = useActiveChild();
  const { seedIfEmpty, generateSchedule, forChild } = useVaccineStore();
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [status, setStatus] = useState<'loading' | 'loaded'>('loading');

  useEffect(() => {
    if (activeChild) seedIfEmpty(activeChild.id);
    const timer = setTimeout(() => setStatus('loaded'), 350);
    return () => clearTimeout(timer);
  }, [activeChild, seedIfEmpty]);

  const records = activeChild ? forChild(activeChild.id) : [];
  const filtered = useMemo(() => {
    if (statusFilter === 'all') return records;
    return records.filter((r) => r.status === statusFilter);
  }, [records, statusFilter]);

  if (!activeChild) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Vaccinations" showBack />
        <EmptyState emoji="💉" title="No child profile" message="Add a child to view vaccine schedule." />
      </AnimatedScreen>
    );
  }

  const upcoming = records.filter((r) => r.status === 'upcoming');
  const overdue = records.filter((r) => r.status === 'overdue');
  const completed = records.filter((r) => r.status === 'completed');
  const dueSoon = upcoming.length > 0 || overdue.length > 0;

  const sections = [
    { title: 'Overdue', items: statusFilter === 'all' || statusFilter === 'overdue' ? overdue : [] },
    { title: 'Upcoming', items: statusFilter === 'all' || statusFilter === 'upcoming' ? upcoming : [] },
    { title: 'Completed', items: statusFilter === 'all' || statusFilter === 'completed' ? completed : [] },
  ];

  if (status === 'loading') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Vaccinations" showBack />
        <LoadingSkeleton message="Loading schedule…" />
      </AnimatedScreen>
    );
  }

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader
        title="Vaccinations"
        showBack
        subtitle={dueSoon ? `${upcoming.length + overdue.length} need attention` : 'All caught up'}
      />
      <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ paddingBottom: 100 }}>
        <AnimatedScreenBody className="pt-4">
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
            {(['all', 'overdue', 'upcoming', 'completed'] as StatusFilter[]).map((f) => (
              <FilterChip
                key={f}
                label={f === 'all' ? 'All' : f.charAt(0).toUpperCase() + f.slice(1)}
                active={statusFilter === f}
                onPress={() => setStatusFilter(f)}
              />
            ))}
          </ScrollView>

          {records.length === 0 ? (
            <Card muted style={{ alignItems: 'center', padding: 24, marginBottom: 16 }}>
              <BodyText semibold>Generate schedule for {activeChild.name}</BodyText>
              <BodyText muted style={{ marginTop: 8, textAlign: 'center', marginBottom: 16 }}>
                Load a CDC/WHO-style sample schedule for your child.
              </BodyText>
              <Button
                title="Generate schedule"
                onPress={() => {
                  try {
                    generateSchedule(activeChild.id);
                  } catch {
                    Alert.alert('Generation failed', 'Please try again.');
                  }
                }}
              />
            </Card>
          ) : statusFilter !== 'all' ? (
            filtered.length === 0 ? (
              <BodyText muted>No vaccines in this category.</BodyText>
            ) : (
              filtered.map((record) => (
                <Card
                  key={record.id}
                  elevated
                  onPress={() =>
                    router.push({
                      pathname: '/(app)/child/vaccinations/[id]' as never,
                      params: { id: record.id },
                    })
                  }
                  style={{ marginBottom: 10 }}
                >
                  <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                    <View style={{ flex: 1 }}>
                      <BodyText semibold>{record.name}</BodyText>
                      <BodyText muted>
                        {record.dose} ·{' '}
                        {format(
                          new Date(record.administeredDate ?? record.scheduledDate),
                          'MMM d, yyyy'
                        )}
                      </BodyText>
                    </View>
                    <StatusBadge status={record.status} />
                  </View>
                </Card>
              ))
            )
          ) : (
            sections.map(
              (section) =>
                section.items.length > 0 && (
                  <View key={section.title} style={{ marginBottom: 20 }}>
                    <BodyText semibold style={{ marginBottom: 10 }}>
                      {section.title}
                    </BodyText>
                    {section.items.map((record) => (
                      <Card
                        key={record.id}
                        elevated
                        onPress={() =>
                          router.push({
                            pathname: '/(app)/child/vaccinations/[id]' as never,
                            params: { id: record.id },
                          })
                        }
                        style={{ marginBottom: 10 }}
                      >
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
                          <View style={{ flex: 1 }}>
                            <BodyText semibold>{record.name}</BodyText>
                            <BodyText muted>
                              {record.dose} ·{' '}
                              {format(
                                new Date(record.administeredDate ?? record.scheduledDate),
                                'MMM d, yyyy'
                              )}
                            </BodyText>
                          </View>
                          <StatusBadge status={record.status} />
                        </View>
                      </Card>
                    ))}
                  </View>
                )
            )
          )}

          <BodyText
            link
            onPress={() => router.push('/(app)/child/vaccinations/reminders' as never)}
          >
            Reminder settings →
          </BodyText>
        </AnimatedScreenBody>
      </ScrollView>
      <TrackingFab
        label="Add vaccine"
        onPress={() =>
          Alert.alert('Custom vaccine', 'Custom vaccine entry will be available in a future update.')
        }
      />
    </AnimatedScreen>
  );
}
