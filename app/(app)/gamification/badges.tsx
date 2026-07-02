import { ScrollView } from 'react-native';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  EmptyState,
  ErrorState,
  LoadingSkeleton,
  SectionHeader,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { BadgeGrid } from '@/features/gamification/components/gamification-components';
import { useGamificationHub } from '@/features/gamification/hooks/useGamificationHub';

export default function BadgesScreen() {
  const { colors } = useTheme();
  const { dashboard, loading, error, refresh } = useGamificationHub();
  const earned = dashboard?.badges.filter((b) => b.earned) ?? [];
  const locked = dashboard?.badges.filter((b) => !b.earned) ?? [];

  if (loading && !dashboard) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Achievement badges" showBack />
        <LoadingSkeleton message="Loading badges…" />
      </AnimatedScreen>
    );
  }

  if (error && !dashboard) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Achievement badges" showBack />
        <ErrorState
          title="Could not load badges"
          message={error}
          actionLabel="Retry"
          onAction={() => void refresh()}
        />
      </AnimatedScreen>
    );
  }

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Achievement badges" showBack subtitle={`${earned.length} earned`} />
      <ScrollView style={{ backgroundColor: colors.background }}>
        <AnimatedScreenBody>
          {earned.length === 0 && locked.length === 0 ? (
            <EmptyState
              emoji="🏅"
              title="No badges yet"
              message="Complete activities and challenges to earn your first badge."
            />
          ) : (
            <>
              <SectionHeader title="Earned" />
              <BadgeGrid badges={earned} />
              <SectionHeader title="Locked" />
              <BadgeGrid badges={locked} />
            </>
          )}
        </AnimatedScreenBody>
      </ScrollView>
    </AnimatedScreen>
  );
}
