import { useCallback, useEffect, useState } from 'react';
import { Alert, NativeScrollEvent, NativeSyntheticEvent, RefreshControl, ScrollView, View } from 'react-native';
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
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { useCommunityStore } from '@/features/community/stores/community-store';
import { COMMUNITY_CATEGORIES, type CommunityCategory } from '@/features/community/data/community-data';
import { CategoryChip, PostCard } from '@/features/community/components/community-components';
import { TrackingFab } from '@/features/tracking/components/tracking-components';
import { OfflineBanner } from '@/features/dashboard/components/dashboard-components';
import { useNetworkStatus } from '@/core/hooks/useNetworkStatus';

const PAGE_SIZE = 5;
const MODERATION_BLOCKED_CATEGORIES: CommunityCategory[] = ['health'];

export default function CommunityScreen() {
  const { colors } = useTheme();
  const { isOffline } = useNetworkStatus();
  const { seedIfEmpty, getPosts, toggleLike } = useCommunityStore();
  const [category, setCategory] = useState<CommunityCategory>('all');
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error' | 'refreshing' | 'moderation'>('loading');
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [endReached, setEndReached] = useState(false);

  const load = useCallback(() => {
    try {
      seedIfEmpty();
      if (MODERATION_BLOCKED_CATEGORIES.includes(category)) {
        setStatus('moderation');
        return;
      }
      setStatus('loaded');
    } catch {
      setStatus('error');
    }
  }, [seedIfEmpty, category]);

  useEffect(() => {
    setVisibleCount(PAGE_SIZE);
    setEndReached(false);
    const timer = setTimeout(load, 350);
    return () => clearTimeout(timer);
  }, [load]);

  const onRefresh = () => {
    setStatus('refreshing');
    setVisibleCount(PAGE_SIZE);
    setEndReached(false);
    load();
  };

  const posts = getPosts(category);
  const visiblePosts = posts.slice(0, visibleCount);

  const onScroll = (e: NativeSyntheticEvent<NativeScrollEvent>) => {
    const { layoutMeasurement, contentOffset, contentSize } = e.nativeEvent;
    const nearEnd = layoutMeasurement.height + contentOffset.y >= contentSize.height - 80;
    if (nearEnd && visibleCount < posts.length) {
      setVisibleCount((c) => Math.min(c + PAGE_SIZE, posts.length));
    }
    if (nearEnd && visibleCount >= posts.length && posts.length > 0) {
      setEndReached(true);
    }
  };

  if (status === 'loading') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Community" subtitle="Connect with moms on the same journey" large />
        <LoadingSkeleton message="Loading feed…" />
      </AnimatedScreen>
    );
  }

  if (status === 'error') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Community" showBack={false} large />
        <ErrorState
          title="Feed failed to load"
          message="Check your connection and try again."
          actionLabel="Retry"
          onAction={() => {
            setStatus('loading');
            setTimeout(load, 350);
          }}
        />
      </AnimatedScreen>
    );
  }

  if (status === 'moderation') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Community" large />
        <AnimatedScreenBody variant="tab" className="pt-8">
          <ErrorState
            title="Content unavailable"
            message="This category is temporarily restricted while we review community guidelines."
            actionLabel="Back to all posts"
            onAction={() => setCategory('all')}
          />
        </AnimatedScreenBody>
      </AnimatedScreen>
    );
  }

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Community" subtitle="Connect with moms on the same journey" large />
      <ScrollView
        style={{ backgroundColor: colors.background }}
        refreshControl={
          <RefreshControl
            refreshing={status === 'refreshing'}
            onRefresh={onRefresh}
            tintColor={colors.accent}
          />
        }
        onScroll={onScroll}
        scrollEventThrottle={200}
      >
        <AnimatedScreenBody variant="tab">
          {isOffline ? <OfflineBanner message="Offline — showing saved posts." /> : null}

          <View style={{ flexDirection: 'row', justifyContent: 'flex-end', marginBottom: 8 }}>
            <BodyText link onPress={() => router.push('/(app)/community/me' as never)}>
              My activity →
            </BodyText>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 16 }}>
            {COMMUNITY_CATEGORIES.map((cat) => (
              <CategoryChip
                key={cat.id}
                label={cat.label}
                emoji={cat.emoji}
                active={category === cat.id}
                onPress={() => setCategory(cat.id)}
              />
            ))}
          </ScrollView>

          {posts.length === 0 ? (
            <EmptyState
              emoji="💬"
              title="No posts yet"
              message={`Be the first in ${category === 'all' ? 'this feed' : category.replace('_', ' ')} — share your story.`}
              actionLabel="Create post"
              onAction={() => router.push('/(app)/community/create' as never)}
            />
          ) : (
            visiblePosts.map((post) => (
              <PostCard
                key={post.id}
                post={post}
                onPress={() =>
                  router.push({ pathname: '/(app)/community/[postId]' as never, params: { postId: post.id } })
                }
                onLike={() => toggleLike(post.id)}
                onReport={() =>
                  Alert.alert('Report post', 'Report this content for review?', [
                    { text: 'Cancel', style: 'cancel' },
                    { text: 'Report', onPress: () => Alert.alert('Reported', "Thanks — we'll review this post.") },
                  ])
                }
              />
            ))
          )}

          {visibleCount < posts.length ? (
            <Button
              title="Load more"
              variant="outline"
              fullWidth
              onPress={() => setVisibleCount((c) => Math.min(c + PAGE_SIZE, posts.length))}
            />
          ) : null}

          {endReached && posts.length > 0 ? (
            <BodyText muted style={{ textAlign: 'center', marginTop: 16 }}>
              You're all caught up
            </BodyText>
          ) : null}
        </AnimatedScreenBody>
      </ScrollView>

      <TrackingFab
        label="Create post"
        onPress={() => router.push('/(app)/community/create' as never)}
      />
    </AnimatedScreen>
  );
}
