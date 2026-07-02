import { ScrollView } from 'react-native';
import { router } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Card,
  EmptyState,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { useHealthStore } from '@/features/health/stores/health-store';
import { format } from 'date-fns';

export default function HealthHistoryScreen() {
  const { colors } = useTheme();
  const { getHistory } = useHealthStore();
  const history = getHistory();

  if (history.length === 0) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Check-in history" showBack />
        <EmptyState
          emoji="💗"
          title="Log your first check-in"
          message="Track mood, sleep, energy, and pain over time."
          actionLabel="Log check-in"
          onAction={() => router.push('/(app)/health/check-in' as never)}
        />
      </AnimatedScreen>
    );
  }

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Check-in history" showBack />
      <ScrollView style={{ backgroundColor: colors.background }}>
        <AnimatedScreenBody className="pt-4 pb-8">
          {history.map((entry) => (
            <Card key={entry.date} elevated style={{ marginBottom: 10 }}>
              <BodyText semibold>{format(new Date(entry.date), 'MMM d, yyyy')}</BodyText>
              <BodyText muted>
                Mood {entry.mood}/5 · Sleep {entry.sleep}/5 · Energy {entry.energy}/5 · Pain {entry.pain}/5
              </BodyText>
              {entry.weightKg != null ? <BodyText muted>Weight: {entry.weightKg} kg</BodyText> : null}
              {entry.notes ? <BodyText className="mt-1">{entry.notes}</BodyText> : null}
            </Card>
          ))}
        </AnimatedScreenBody>
      </ScrollView>
    </AnimatedScreen>
  );
}
