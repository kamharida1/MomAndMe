import { useEffect, useState } from 'react';
import { Alert, ScrollView } from 'react-native';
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
import { isDemoChild } from '@/features/children/data/demo-children';
import {
  estimateWeightPercentile,
  useGrowthStore,
} from '@/features/growth/stores/growth-store';
import { usePremiumGate } from '@/features/subscription/api/subscription-api';
import { getChildAge } from '@/shared/utils/age';
import {
  MetricTab,
  PercentileBand,
  SimpleLineChart,
  TrackingFab,
} from '@/features/tracking/components/tracking-components';
import { format } from 'date-fns';

type Metric = 'weight' | 'height' | 'head';

export default function GrowthDashboardScreen() {
  const { colors } = useTheme();
  const activeChild = useActiveChild();
  const { isPremium } = usePremiumGate();
  const { seedIfEmpty, forChild } = useGrowthStore();
  const [metric, setMetric] = useState<Metric>('weight');
  const [status, setStatus] = useState<'loading' | 'loaded'>('loading');

  useEffect(() => {
    if (activeChild && !isDemoChild(activeChild.id)) seedIfEmpty(activeChild.id);
    const timer = setTimeout(() => setStatus('loaded'), 400);
    return () => clearTimeout(timer);
  }, [activeChild, seedIfEmpty]);

  if (!activeChild) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Growth" showBack />
        <EmptyState emoji="📈" title="No child profile" message="Add a child to track growth." />
      </AnimatedScreen>
    );
  }

  if (status === 'loading') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Growth" showBack />
        <LoadingSkeleton message="Loading growth data…" />
      </AnimatedScreen>
    );
  }

  const measurements = forChild(activeChild.id);
  const latest = measurements[0];
  const age = getChildAge(activeChild.birth_date);
  const totalMonths = age.years * 12 + age.months;

  const getValue = (m: (typeof measurements)[0]) => {
    if (metric === 'weight') return m.weightKg;
    if (metric === 'height') return m.heightCm;
    return m.headCm;
  };

  const chartData = [...measurements].reverse().slice(-8);
  const values = chartData.map((m) => getValue(m) ?? 0).filter((v) => v > 0);
  const labels = chartData.map((m) => format(new Date(m.date), 'MMM'));

  const unit = metric === 'weight' ? 'kg' : 'cm';
  const latestValue = latest ? getValue(latest) : undefined;
  const percentile =
    metric === 'weight' && latestValue ? estimateWeightPercentile(latestValue, totalMonths) : null;

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Growth" showBack subtitle={activeChild.name} />
      <ScrollView style={{ backgroundColor: colors.background }} contentContainerStyle={{ paddingBottom: 100 }}>
        <AnimatedScreenBody className="pt-4">
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
            {(['weight', 'height', 'head'] as Metric[]).map((m) => (
              <MetricTab
                key={m}
                label={m.charAt(0).toUpperCase() + m.slice(1)}
                active={metric === m}
                onPress={() => setMetric(m)}
              />
            ))}
          </ScrollView>

          {latestValue != null ? (
            <Card elevated style={{ marginBottom: 16 }}>
              <BodyText muted>Latest {metric}</BodyText>
              <BodyText semibold style={{ fontSize: 28, marginVertical: 4 }}>
                {latestValue} {unit}
              </BodyText>
              {percentile != null ? (
                <PercentileBand percentile={percentile} />
              ) : (
                <BodyText muted>Percentiles available for weight</BodyText>
              )}
              <BodyText muted style={{ marginTop: 4 }}>
                {latest ? format(new Date(latest.date), 'MMM d, yyyy') : ''}
              </BodyText>
            </Card>
          ) : null}

          {values.length >= 2 ? (
            <SimpleLineChart
              values={values}
              labels={labels}
              unit={unit}
              color={colors.brand}
            />
          ) : (
            <Card muted style={{ marginBottom: 16, alignItems: 'center', paddingVertical: 32 }}>
              <BodyText style={{ fontSize: 40, marginBottom: 8 }}>📏</BodyText>
              <BodyText semibold>Add first measurement</BodyText>
              <BodyText muted style={{ marginTop: 4, textAlign: 'center' }}>
                Record at least two data points to see trends.
              </BodyText>
              <Button
                title="Add measurement"
                size="sm"
                className="mt-4"
                onPress={() => router.push('/(app)/child/growth/add' as never)}
              />
            </Card>
          )}

          {isPremium ? (
            <Button
              title="Export PDF report"
              variant="outline"
              fullWidth
              className="mb-3"
              onPress={() => Alert.alert('Export', 'PDF export will be available in a future update.')}
            />
          ) : null}

          <Button
            title="View history"
            variant="outline"
            fullWidth
            onPress={() => router.push('/(app)/child/growth/history' as never)}
          />
        </AnimatedScreenBody>
      </ScrollView>
      <TrackingFab
        label="Add"
        onPress={() => router.push('/(app)/child/growth/add' as never)}
      />
    </AnimatedScreen>
  );
}
