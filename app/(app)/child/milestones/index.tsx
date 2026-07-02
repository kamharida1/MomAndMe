import { useEffect, useMemo, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  EmptyState,
  LoadingSkeleton,
  ProgressBar,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { useActiveChild } from '@/features/child/hooks/useActiveChild';
import { getMilestonesForStage, MILESTONES } from '@/features/guidance/data/milestones';
import { getChildAge, getLifeStage } from '@/shared/utils/age';
import { useMilestoneStore } from '@/features/milestones/stores/milestone-store';
import {
  CelebrateModal,
  MilestoneCard,
  MilestoneFilterTabs,
  type MilestoneFilter,
} from '@/features/tracking/components/tracking-components';

export default function MilestonesScreen() {
  const { colors } = useTheme();
  const activeChild = useActiveChild();
  const [filter, setFilter] = useState<MilestoneFilter>('all');
  const [status, setStatus] = useState<'loading' | 'loaded'>('loading');
  const [celebrate, setCelebrate] = useState<{ title: string; message: string } | null>(null);
  const { getStatus, markAchieved } = useMilestoneStore();

  useEffect(() => {
    const timer = setTimeout(() => setStatus('loaded'), 350);
    return () => clearTimeout(timer);
  }, []);

  const stage = activeChild ? getLifeStage(activeChild.birth_date) : 'infant';
  const age = activeChild ? getChildAge(activeChild.birth_date) : null;
  const milestones = activeChild ? getMilestonesForStage(stage) : [];

  const withStatus = milestones.map((m) => ({
    milestone: m,
    status: activeChild ? getStatus(activeChild.id, m.id) : ('pending' as const),
  }));

  const achievedCount = withStatus.filter((m) => m.status === 'achieved').length;
  const filtered = withStatus.filter(({ status: s }) => {
    if (filter === 'all') return s !== 'skipped';
    if (filter === 'pending') return s === 'pending';
    return s === 'achieved';
  });

  const preview = useMemo(
    () => MILESTONES.filter((m) => m.lifeStage !== stage).slice(0, 2),
    [stage]
  );

  if (!activeChild) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Milestones" showBack />
        <EmptyState
          emoji="👶"
          title="No child profile"
          message="Add a child to track developmental milestones."
          actionLabel="Add child"
          onAction={() => router.push('/(onboarding)/add-child')}
        />
      </AnimatedScreen>
    );
  }

  if (status === 'loading') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Milestones" showBack />
        <LoadingSkeleton message="Loading milestones…" />
      </AnimatedScreen>
    );
  }

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Milestones" showBack subtitle={`${activeChild.name} · ${age?.label}`} />
      <ScrollView style={{ backgroundColor: colors.background }}>
        <AnimatedScreenBody className="pt-4 pb-8">
          {milestones.length > 0 ? (
            <ProgressBar
              currentStep={achievedCount}
              totalSteps={milestones.length}
              label={`${achievedCount} achieved`}
            />
          ) : null}

          <MilestoneFilterTabs value={filter} onChange={setFilter} />

          {filtered.length > 0 ? (
            filtered.map(({ milestone, status: s }) => (
              <MilestoneCard
                key={milestone.id}
                milestone={milestone}
                status={s}
                onPress={() =>
                  router.push({
                    pathname: '/(app)/child/milestones/[id]' as never,
                    params: { id: milestone.id },
                  })
                }
                onMarkAchieved={() => {
                  markAchieved(activeChild.id, milestone.id);
                  setCelebrate({
                    title: 'Milestone achieved!',
                    message: `${milestone.title} — what a wonderful moment to celebrate.`,
                  });
                }}
              />
            ))
          ) : (
            <BodyText muted>
              {filter === 'achieved'
                ? 'No achieved milestones yet — keep watching for new skills!'
                : 'No pending milestones for this filter.'}
            </BodyText>
          )}

          {milestones.length === 0 && preview.length > 0 ? (
            <View style={{ marginTop: 24 }}>
              <BodyText semibold style={{ marginBottom: 8 }}>
                Coming up next
              </BodyText>
              {preview.map((m) => (
                <BodyText key={m.id} muted style={{ marginBottom: 4 }}>
                  • {m.title}
                </BodyText>
              ))}
            </View>
          ) : null}
        </AnimatedScreenBody>
      </ScrollView>

      <CelebrateModal
        visible={celebrate !== null}
        title={celebrate?.title ?? ''}
        message={celebrate?.message ?? ''}
        onClose={() => setCelebrate(null)}
      />
    </AnimatedScreen>
  );
}
