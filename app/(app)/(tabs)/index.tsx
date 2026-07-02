import { useState } from 'react';
import { RefreshControl, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  SectionHeader,
  QuickActionGrid,
  AppHeader,
  EmptyState,
  ErrorState,
  LoadingSkeleton,
  BodyText,
  Card,
  Button,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { usePremiumGate } from '@/features/subscription/api/subscription-api';
import { useHomeDashboard } from '@/features/dashboard/hooks/useHomeDashboard';
import { useNotifications } from '@/features/dashboard/hooks/useNotifications';
import { HOME_QUICK_ACTIONS } from '@/features/dashboard/data/home-quick-actions';
import {
  ChildSwitcher,
  TipCard,
  StatCard,
  PremiumBanner,
  OfflineBanner,
  HeaderActions,
  HomeDashboardSkeleton,
} from '@/features/dashboard/components/dashboard-components';
import { ChildSwitcherModal } from '@/core/components/system-ui';
import { useAppGate } from '@/core/hooks/useAppGate';
import { useDisplayChildren } from '@/features/children/hooks/useDisplayChildren';
import { useOfflineStore } from '@/core/stores';
import { useDailyTasks } from '@/features/dashboard/hooks/useDailyTasks';
import { DailyBriefingCard } from '@/features/coach/components/coach-components';
import { useCoachDailyBriefing } from '@/features/coach/hooks/useCoachReply';
import { DailyGuidanceSummaryCard } from '@/features/guidance/components/guidance-components';
import { useDailyGuidance } from '@/features/guidance/hooks/useDailyGuidance';
import { GamificationSummaryCard } from '@/features/gamification/components/gamification-components';
import { useGamificationHub } from '@/features/gamification/hooks/useGamificationHub';
import { env } from '@/core/config';

export default function HomeScreen() {
  const { colors } = useTheme();
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [optionalUpdateDismissed, setOptionalUpdateDismissed] = useState(false);
  const { needsOptionalUpdate } = useAppGate();
  const { isPremium } = usePremiumGate();
  const { unreadCount } = useNotifications();
  const offlineQueue = useOfflineStore((s) => s.queue.length);
  const { pending, progress, tasks } = useDailyTasks();
  const {
    status,
    error,
    refresh,
    children,
    activeChild,
    setActiveChildId,
    dailyTip,
    age,
    stage,
    firstName,
    isStale,
    hasChildren,
  } = useHomeDashboard();
  const { briefing, loading: briefingLoading } = useCoachDailyBriefing(activeChild?.id);
  const {
    motherItems,
    childItems,
    completedCount,
    totalCount,
    loading: guidanceLoading,
  } = useDailyGuidance(activeChild?.id, activeChild?.birth_date);
  const {
    dashboard: gamification,
    loading: gamificationLoading,
  } = useGamificationHub();
  const displayChildren = useDisplayChildren();
  const hasMultipleDisplayChildren = displayChildren.length > 1;

  const isRefreshing = status === 'refreshing';
  const isLoading = status === 'loading' && !hasChildren;

  if (isLoading) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader
          title={firstName ? `Hello, ${firstName}` : 'Hello'}
          subtitle="How are you today?"
          large
        />
        <LoadingSkeleton message="Loading your dashboard…" />
      </AnimatedScreen>
    );
  }

  if (status === 'error' && !hasChildren) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Home" subtitle="Daily command center" />
        <ErrorState
          title="Could not load dashboard"
          message={error ?? 'Something went wrong.'}
          actionLabel="Try again"
          onAction={refresh}
        />
      </AnimatedScreen>
    );
  }

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader
        title={firstName ? `Hello, ${firstName}` : 'Hello'}
        subtitle={activeChild ? `Today with ${activeChild.name}` : 'How are you today?'}
        large
      />
      <ScrollView
        showsVerticalScrollIndicator={false}
        style={{ backgroundColor: colors.background }}
        refreshControl={
          <RefreshControl refreshing={isRefreshing} onRefresh={refresh} tintColor={colors.accent} />
        }
      >
        <AnimatedScreenBody variant="tab">
          <HeaderActions
            unreadCount={unreadCount}
            onNotifications={() => router.push('/(app)/notifications' as never)}
            onSettings={() => router.push('/(app)/settings')}
          />

          {needsOptionalUpdate && !optionalUpdateDismissed ? (
            <Card muted elevated style={{ marginBottom: 16 }}>
              <BodyText semibold>Update available</BodyText>
              <BodyText muted className="mt-1 mb-3">
                A newer version of Mama & Me is available with improvements and fixes.
              </BodyText>
              <View style={{ flexDirection: 'row', gap: 8 }}>
                <Button title="Update" size="sm" onPress={() => router.push('/(system)/force-update' as never)} />
                <Button title="Dismiss" size="sm" variant="ghost" onPress={() => setOptionalUpdateDismissed(true)} />
              </View>
            </Card>
          ) : null}

          {isStale ? (
            <OfflineBanner message="Showing saved data — connect to refresh your feed." />
          ) : null}

          {offlineQueue > 0 ? (
            <OfflineBanner message={`${offlineQueue} change(s) waiting to sync when you're back online.`} />
          ) : null}

          {error && hasChildren ? (
            <OfflineBanner message="Could not refresh. Showing your last saved data." />
          ) : null}

          {!hasChildren ? (
            <EmptyState
              emoji="👶"
              title="Add your first child"
              message="Set up a child profile to unlock personalized tips, tasks, and tracking."
              actionLabel="Add child"
              onAction={() => router.push('/(onboarding)/add-child')}
            />
          ) : (
            <>
              <ChildSwitcher
                childList={displayChildren}
                activeChildId={activeChild?.id ?? null}
                onSelect={setActiveChildId}
                onAddChild={() => router.push('/(onboarding)/add-child')}
              />
              {hasMultipleDisplayChildren ? (
                <Button
                  title="Switch child"
                  size="sm"
                  variant="outline"
                  className="mb-4"
                  onPress={() => setSwitcherOpen(true)}
                />
              ) : null}

              <ChildSwitcherModal
                visible={switcherOpen}
                onClose={() => setSwitcherOpen(false)}
                children={displayChildren}
                activeChildId={activeChild?.id ?? null}
                onSelect={setActiveChildId}
              />

              {status === 'loading' ? (
                <HomeDashboardSkeleton />
              ) : (
                <>
                  <TipCard
                    tip={dailyTip}
                    isPremium={isPremium}
                    isGated={!!dailyTip.isPremium}
                    onUpgrade={() => router.push('/(app)/paywall')}
                  />

                  {isPremium && env.aiCoachEnabled ? (
                    <DailyBriefingCard
                      tip={briefing?.tip}
                      encouragement={briefing?.encouragement}
                      loading={briefingLoading}
                    />
                  ) : null}

                  <DailyGuidanceSummaryCard
                    completedCount={completedCount}
                    totalCount={totalCount}
                    motherHighlight={motherItems[0]?.title}
                    childHighlight={childItems[0]?.title}
                    loading={guidanceLoading}
                    onPress={() => router.push('/(app)/daily-guidance' as never)}
                  />

                  {env.gamificationEnabled ? (
                    <GamificationSummaryCard
                      profile={gamification?.profile}
                      dailyCompleted={
                        gamification?.daily_challenges.filter((c) => c.is_completed).length ?? 0
                      }
                      dailyTotal={gamification?.daily_challenges.length ?? 0}
                      loading={gamificationLoading}
                      onPress={() => router.push('/(app)/gamification' as never)}
                    />
                  ) : null}

                  <View style={{ flexDirection: 'row', gap: 10, marginBottom: 20 }}>
                    <StatCard emoji="👶" label="Baby age" value={age?.label ?? '—'} />
                    <StatCard
                      emoji="🌱"
                      label="Stage"
                      value={stage?.replace('_', ' ') ?? '—'}
                    />
                  </View>

                  <SectionHeader title="Quick actions" />
                  <View style={{ marginBottom: 24 }}>
                    <QuickActionGrid
                      columns={4}
                      actions={HOME_QUICK_ACTIONS.map((action) => ({
                        id: action.id,
                        label: action.label,
                        emoji: action.emoji,
                        onPress: () => router.push(action.route as never),
                      }))}
                    />
                  </View>

                  {tasks.length > 0 ? (
                    <>
                      <SectionHeader
                        title="Today's tasks"
                        action={pending.length > 0 ? `${pending.length} left` : 'Done'}
                        onAction={() => router.push('/(app)/daily-tasks' as never)}
                      />
                      <Card
                        elevated
                        onPress={() => router.push('/(app)/daily-tasks' as never)}
                        style={{ marginBottom: 24 }}
                      >
                        <BodyText semibold>
                          {pending.length === 0
                            ? 'All tasks complete for today'
                            : `${pending.length} task${pending.length === 1 ? '' : 's'} remaining`}
                        </BodyText>
                        <BodyText muted className="mt-1">
                          {Math.round(progress * 100)}% complete · Tap to view checklist
                        </BodyText>
                        {pending.length > 0 ? (
                          <Button
                            title="Open daily tasks"
                            size="sm"
                            variant="outline"
                            className="mt-3"
                            onPress={() => router.push('/(app)/daily-tasks' as never)}
                          />
                        ) : null}
                      </Card>
                    </>
                  ) : null}

                  {!isPremium ? (
                    <PremiumBanner onUpgrade={() => router.push('/(app)/paywall')} />
                  ) : null}
                </>
              )}
            </>
          )}
        </AnimatedScreenBody>
      </ScrollView>
    </AnimatedScreen>
  );
}
