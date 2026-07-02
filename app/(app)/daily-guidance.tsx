import { RefreshControl, ScrollView } from 'react-native';
import { useActiveChild } from '@/features/child/hooks/useActiveChild';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  ErrorState,
  LoadingSkeleton,
} from '@/shared/components/ui';
import { GuidanceSection } from '@/features/guidance/components/guidance-components';
import { ActivityCelebration } from '@/features/gamification/components/gamification-components';
import { useDailyGuidance } from '@/features/guidance/hooks/useDailyGuidance';

export default function DailyGuidanceScreen() {
  const activeChild = useActiveChild();
  const {
    motherItems,
    childItems,
    completedCount,
    totalCount,
    loading,
    error,
    refresh,
    toggleItem,
    lastReward,
    clearLastReward,
  } = useDailyGuidance(activeChild?.id, activeChild?.birth_date);

  if (loading && totalCount === 0) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Daily guidance" showBack />
        <LoadingSkeleton message="Building your plan…" />
      </AnimatedScreen>
    );
  }

  if (error && totalCount === 0) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Daily guidance" showBack />
        <ErrorState title="Could not load guidance" message={error} actionLabel="Retry" onAction={refresh} />
      </AnimatedScreen>
    );
  }

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader
        title="Daily guidance"
        showBack
        subtitle={activeChild ? `For you & ${activeChild.name}` : 'For you & baby'}
      />
      <ScrollView
        refreshControl={<RefreshControl refreshing={loading} onRefresh={refresh} />}
      >
        <AnimatedScreenBody className="pt-4 pb-8">
          <BodyText muted style={{ marginBottom: 16 }}>
            {completedCount} of {totalCount} activities completed today. Personalized from your
            profile, child&apos;s age, and recent check-ins.
          </BodyText>

          <GuidanceSection
            title="For you"
            items={motherItems}
            onToggle={toggleItem}
          />

          <GuidanceSection
            title={activeChild ? `For ${activeChild.name}` : 'For your child'}
            items={childItems}
            onToggle={toggleItem}
          />
        </AnimatedScreenBody>
      </ScrollView>
      <ActivityCelebration result={lastReward} onClose={clearLastReward} />
    </AnimatedScreen>
  );
}
