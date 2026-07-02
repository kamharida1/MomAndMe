import { useEffect, useState } from 'react';
import { Alert, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  EmptyState,
  ErrorState,
  LoadingSkeleton,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { useCommunityStore } from '@/features/community/stores/community-store';
import { CommentRow, PostCard } from '@/features/community/components/community-components';
import { FilterChip } from '@/features/tracking/components/tracking-components';

type Tab = 'posts' | 'comments' | 'saved';

export default function MyCommunityActivityScreen() {
  const { colors } = useTheme();
  const { seedIfEmpty, getMyPosts, getMyComments, getSavedPosts, deletePost, toggleSave, toggleLike } = useCommunityStore();
  const [tab, setTab] = useState<Tab>('posts');
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');

  useEffect(() => {
    try {
      seedIfEmpty();
      const timer = setTimeout(() => setStatus('loaded'), 300);
      return () => clearTimeout(timer);
    } catch {
      setStatus('error');
    }
  }, [seedIfEmpty]);

  const myPosts = getMyPosts();
  const myComments = getMyComments();
  const saved = getSavedPosts();

  if (status === 'loading') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="My activity" showBack />
        <LoadingSkeleton message="Loading activity…" />
      </AnimatedScreen>
    );
  }

  if (status === 'error') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="My activity" showBack />
        <ErrorState title="Could not load activity" message="Try again." actionLabel="Retry" onAction={() => setStatus('loading')} />
      </AnimatedScreen>
    );
  }

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="My activity" showBack subtitle="Posts, comments & saved" />
      <ScrollView style={{ backgroundColor: colors.background }}>
        <AnimatedScreenBody className="pt-4 pb-8">
          <View style={{ flexDirection: 'row', marginBottom: 16 }}>
            <FilterChip label="Posts" active={tab === 'posts'} onPress={() => setTab('posts')} />
            <FilterChip label="Comments" active={tab === 'comments'} onPress={() => setTab('comments')} />
            <FilterChip label="Saved" active={tab === 'saved'} onPress={() => setTab('saved')} />
          </View>

          {tab === 'posts' ? (
            myPosts.length === 0 ? (
              <EmptyState
                emoji="✍️"
                title="You haven't posted yet"
                message="Share a question or win with the community."
                actionLabel="Create post"
                onAction={() => router.push('/(app)/community/create' as never)}
              />
            ) : (
              myPosts.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  onPress={() =>
                    router.push({ pathname: '/(app)/community/[postId]' as never, params: { postId: post.id } })
                  }
                  onLike={() => toggleLike(post.id)}
                  onReport={() =>
                    Alert.alert('Delete post?', undefined, [
                      { text: 'Cancel', style: 'cancel' },
                      { text: 'Delete', style: 'destructive', onPress: () => deletePost(post.id) },
                    ])
                  }
                />
              ))
            )
          ) : null}

          {tab === 'comments' ? (
            myComments.length === 0 ? (
              <EmptyState emoji="💬" title="No comments yet" message="Join a discussion from the community feed." />
            ) : (
              myComments.map((comment) => <CommentRow key={comment.id} comment={comment} />)
            )
          ) : null}

          {tab === 'saved' ? (
            saved.length === 0 ? (
              <EmptyState emoji="🔖" title="No saved posts" message="Save posts you want to revisit later." />
            ) : (
              saved.map((post) => (
                <PostCard
                  key={post.id}
                  post={post}
                  showSave
                  onPress={() =>
                    router.push({ pathname: '/(app)/community/[postId]' as never, params: { postId: post.id } })
                  }
                  onLike={() => toggleLike(post.id)}
                  onUnsave={() => toggleSave(post.id)}
                />
              ))
            )
          ) : null}
        </AnimatedScreenBody>
      </ScrollView>
    </AnimatedScreen>
  );
}
