import { useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  EmptyState,
  ErrorState,
  LoadingSkeleton,
  SectionHeader,
  BodyText,
  Button,
  Card,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { useNetworkStatus } from '@/core/hooks/useNetworkStatus';
import { ChildSwitcher, OfflineBanner } from '@/features/dashboard/components/dashboard-components';
import { ChildSwitcherModal } from '@/core/components/system-ui';
import { useDisplayChildren } from '@/features/children/hooks/useDisplayChildren';
import { useChildOverview } from '@/features/child/hooks/useChildOverview';
import { useAppStore } from '@/core/stores';
import {
  ActivityTimeline,
  ChildHeader,
  ShortcutRow,
  StageBadge,
} from '@/features/child/components/child-hub-components';
import { CHILD_SHORTCUTS } from '@/features/child/data/child-shortcuts';
import { getMilestonesForStage } from '@/features/guidance/data/milestones';

export default function ChildScreen() {
  const { colors } = useTheme();
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const displayChildren = useDisplayChildren();
  const {
    status,
    error,
    refresh,
    children,
    activeChild,
    setActiveChildId,
    activity,
    age,
    stage,
    hasChildren,
    hasMultipleChildren,
  } = useChildOverview();
  const activeChildId = useAppStore((s) => s.activeChildId);
  const { isOffline } = useNetworkStatus();

  const isRefreshing = status === 'refreshing';
  const isLoading = status === 'loading' && !hasChildren;

  if (isLoading) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Baby" subtitle="Child profile hub" large />
        <LoadingSkeleton message="Loading child profile…" />
      </AnimatedScreen>
    );
  }

  if (status === 'error' && !hasChildren) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Baby" showBack={false} />
        <ErrorState
          title="Could not load profile"
          message={error ?? 'Something went wrong.'}
          actionLabel="Try again"
          onAction={refresh}
        />
      </AnimatedScreen>
    );
  }

  if (!hasChildren || !activeChild || !age || !stage) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Baby" subtitle="Child profile hub" large />
        <EmptyState
          emoji="👶"
          title="No child profile yet"
          message="Add your baby to unlock milestones, growth tracking, and personalized tips."
          actionLabel="Add child"
          onAction={() => router.push('/(onboarding)/add-child')}
        />
      </AnimatedScreen>
    );
  }

  const upcomingMilestones = getMilestonesForStage(stage).slice(0, 2);

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader
        title={activeChild.name}
        subtitle={`${age.label} · ${stage.replace('_', ' ')}`}
        large
      />
      <ScrollView
        style={{ backgroundColor: colors.background }}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={refresh} tintColor={colors.accent} />
        }
      >
        <AnimatedScreenBody variant="tab">
          {isOffline ? (
            <OfflineBanner message="You're offline — showing saved child data." />
          ) : null}

          {error ? (
            <Card muted style={{ marginBottom: 12 }}>
              <BodyText muted>Showing saved data — pull to refresh when online.</BodyText>
            </Card>
          ) : null}

          {(hasMultipleChildren || displayChildren.length > 1) ? (
            <>
              <ChildSwitcher
                childList={displayChildren}
                activeChildId={activeChildId ?? activeChild.id}
                onSelect={setActiveChildId}
                onAddChild={() => router.push('/(onboarding)/add-child')}
              />
              <Button
                title="Switch child"
                size="sm"
                variant="outline"
                className="mb-4"
                onPress={() => setSwitcherOpen(true)}
              />
              <ChildSwitcherModal
                visible={switcherOpen}
                onClose={() => setSwitcherOpen(false)}
                children={displayChildren}
                activeChildId={activeChildId ?? activeChild.id}
                onSelect={setActiveChildId}
              />
            </>
          ) : null}

          <ChildHeader
            child={activeChild}
            ageLabel={age.label}
            onEdit={() =>
              router.push({ pathname: '/(app)/child/edit' as never, params: { id: activeChild.id } })
            }
          />

          <StageBadge stage={stage} />

          <SectionHeader title="Shortcuts" />
          <ShortcutRow
            shortcuts={CHILD_SHORTCUTS.map((item) => ({
              id: item.id,
              label: item.label,
              emoji: item.emoji,
              onPress: () => router.push(item.route as never),
            }))}
          />

          <ActivityTimeline items={activity} />

          <SectionHeader title="Up next" />
          {upcomingMilestones.length > 0 ? (
            upcomingMilestones.map((milestone) => (
              <Card key={milestone.id} className="mb-3" elevated>
                <BodyText semibold>{milestone.title}</BodyText>
                <BodyText muted className="mt-1">
                  {milestone.description}
                </BodyText>
              </Card>
            ))
          ) : (
            <BodyText muted>No milestones for this stage yet.</BodyText>
          )}

          <View style={{ marginBottom: 24 }}>
            <BodyText
              link
              onPress={() => router.push('/(app)/child/milestones' as never)}
            >
              See all milestones →
            </BodyText>
          </View>
        </AnimatedScreenBody>
      </ScrollView>
    </AnimatedScreen>
  );
}
