import { useEffect, useState } from 'react';
import { Alert, ScrollView, View, KeyboardAvoidingView } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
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
import { getKeyboardAvoidingProps } from '@/core/layout/screen-layout';
import { useTheme } from '@/core/hooks/useTheme';
import { useCommunityStore } from '@/features/community/stores/community-store';
import {
  CommentInput,
  CommentRow,
  LikeButton,
  PostHeader,
} from '@/features/community/components/community-components';
import { OfflineBanner } from '@/features/dashboard/components/dashboard-components';
import { useNetworkStatus } from '@/core/hooks/useNetworkStatus';

export default function PostDetailScreen() {
  const { postId } = useLocalSearchParams<{ postId?: string }>();
  const { colors } = useTheme();
  const { isOffline } = useNetworkStatus();
  const { getPost, getComments, toggleLike, addComment } = useCommunityStore();
  const [comment, setComment] = useState('');
  const [posting, setPosting] = useState(false);
  const [status, setStatus] = useState<'loading' | 'loaded'>('loading');
  const [replyTo, setReplyTo] = useState<{ id: string; author: string } | null>(null);

  const post = postId ? getPost(postId) : null;
  const comments = postId ? getComments(postId) : [];

  useEffect(() => {
    const timer = setTimeout(() => setStatus('loaded'), 300);
    return () => clearTimeout(timer);
  }, [postId]);

  if (status === 'loading') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Post" showBack />
        <LoadingSkeleton message="Loading post…" />
      </AnimatedScreen>
    );
  }

  if (!post) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Post" showBack />
        <ErrorState
          title="Post not found"
          message="This post may have been removed."
          actionLabel="Back to feed"
          onAction={() => router.back()}
        />
      </AnimatedScreen>
    );
  }

  const submitComment = () => {
    if (!comment.trim() || !postId) return;
    setPosting(true);
    try {
      addComment(postId, comment.trim(), 'You', replyTo?.id);
      setComment('');
      setReplyTo(null);
    } catch {
      Alert.alert('Comment failed', 'Please try again.');
    } finally {
      setPosting(false);
    }
  };

  return (
    <AnimatedScreen ambient={false} className="flex-1">
      <AppHeader title="Discussion" showBack />
      <KeyboardAvoidingView style={{ flex: 1 }} {...getKeyboardAvoidingProps()}>
        <View style={{ flex: 1, backgroundColor: colors.background }}>
          {isOffline ? <OfflineBanner message="Offline — comments save locally." /> : null}

          <ScrollView
            style={{ flex: 1 }}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ flexGrow: 1 }}
          >
            <AnimatedScreenBody variant="flush" className="pt-4 pb-8">
              <PostHeader post={post} />
              <View style={{ flexDirection: 'row', gap: 16, marginBottom: 20 }}>
                <LikeButton liked={post.likedByMe} count={post.likes} onPress={() => toggleLike(post.id)} />
                <Button
                  title="Report"
                  size="sm"
                  variant="ghost"
                  onPress={() => Alert.alert('Report', 'Thanks — our team will review this post.')}
                />
              </View>

              <BodyText semibold style={{ marginBottom: 10 }}>
                Comments ({comments.length})
              </BodyText>
              {comments.length === 0 ? (
                <EmptyState
                  emoji="💬"
                  title="No comments yet"
                  message="Be the first to reply and support this mom."
                />
              ) : (
                comments.map((c) => {
                  const parent = c.replyToId ? comments.find((x) => x.id === c.replyToId) : null;
                  return (
                    <CommentRow
                      key={c.id}
                      comment={c}
                      replyToAuthor={parent?.author}
                      onReply={() => setReplyTo({ id: c.id, author: c.author })}
                    />
                  );
                })
              )}
            </AnimatedScreenBody>
          </ScrollView>

          <CommentInput
            value={comment}
            onChangeText={setComment}
            onSubmit={submitComment}
            posting={posting}
            replyTo={replyTo?.author ?? null}
            onCancelReply={() => setReplyTo(null)}
          />
        </View>
      </KeyboardAvoidingView>
    </AnimatedScreen>
  );
}
