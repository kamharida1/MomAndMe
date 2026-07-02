import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Button,
  EmptyState,
  ErrorState,
  LoadingSkeleton,
  SectionHeader,
} from '@/shared/components/ui';
import { SwipeActions } from '@/shared/components/ui/SwipeActions';
import { useTheme } from '@/core/hooks/useTheme';
import { useNotifications } from '@/features/dashboard/hooks/useNotifications';
import { NotificationRow } from '@/features/dashboard/components/dashboard-components';
import { resolveNotificationRoute } from '@/shared/utils/safe-route';

export default function NotificationsScreen() {
  const { colors } = useTheme();
  const { grouped, unreadCount, markReadOptimistic, markAllRead, remove, allRead, items, status, refresh } =
    useNotifications();

  const handleMarkRead = (id: string) => {
    markReadOptimistic(id);
  };

  if (status === 'loading' || status === 'idle') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Notifications" showBack />
        <LoadingSkeleton message="Loading notifications…" />
      </AnimatedScreen>
    );
  }

  if (status === 'error') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Notifications" showBack />
        <ErrorState
          title="Could not load notifications"
          message="Pull to refresh or try again."
          actionLabel="Retry"
          onAction={() => void refresh()}
        />
      </AnimatedScreen>
    );
  }

  if (items.length === 0) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Notifications" showBack />
        <EmptyState
          emoji="✨"
          title="You're all caught up"
          message="New reminders about milestones, vaccines, and community replies will show up here."
          actionLabel="Back to Home"
          onAction={() => router.back()}
        />
      </AnimatedScreen>
    );
  }

  const renderRow = (notification: (typeof items)[0]) => (
    <SwipeActions
      key={notification.id}
      actions={[
        ...(!notification.read
          ? [
              {
                label: 'Read',
                color: colors.textInverse,
                backgroundColor: colors.link,
                onPress: () => handleMarkRead(notification.id),
              },
            ]
          : []),
        {
          label: 'Delete',
          color: colors.textInverse,
          backgroundColor: colors.error,
          onPress: () => remove(notification.id),
        },
      ]}
    >
      <NotificationRow
        notification={notification}
        onPress={() => {
          handleMarkRead(notification.id);
          const route = resolveNotificationRoute(notification.route);
          if (route) {
            router.push(route as never);
          }
        }}
      />
    </SwipeActions>
  );

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Notifications" showBack subtitle={unreadCount > 0 ? `${unreadCount} unread` : undefined} />
      <ScrollView style={{ backgroundColor: colors.background }}>
        <AnimatedScreenBody className="pt-4">
          {unreadCount > 0 ? (
            <View style={{ marginBottom: 16 }}>
              <Button title="Mark all as read" variant="outline" size="sm" onPress={markAllRead} />
            </View>
          ) : allRead ? (
            <BodyText muted style={{ marginBottom: 16 }}>
              All caught up — no unread notifications.
            </BodyText>
          ) : null}

          {grouped.today.length > 0 ? (
            <>
              <SectionHeader title="Today" />
              {grouped.today.map(renderRow)}
            </>
          ) : null}

          {grouped.earlier.length > 0 ? (
            <>
              <SectionHeader title="Earlier" />
              {grouped.earlier.map(renderRow)}
            </>
          ) : null}
        </AnimatedScreenBody>
      </ScrollView>
    </AnimatedScreen>
  );
}
