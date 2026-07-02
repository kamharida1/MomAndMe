import { Image, Pressable, Text, TextInput, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as ImagePicker from 'expo-image-picker';
import { formatDistanceToNow } from 'date-fns';
import { useTheme } from '@/core/hooks/useTheme';
import { Card, BodyText, Button } from '@/shared/components/ui';
import type { CommunityPost, CommunityComment } from '@/features/community/stores/community-store';

export function CategoryChip({
  label,
  emoji,
  active,
  onPress,
}: {
  label: string;
  emoji?: string;
  active: boolean;
  onPress: () => void;
}) {
  const { colors, typography, radii } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={{
        paddingHorizontal: 14,
        paddingVertical: 8,
        borderRadius: radii.pill,
        backgroundColor: active ? colors.accent : colors.surface,
        borderWidth: 1,
        borderColor: active ? colors.accent : colors.border,
        marginRight: 8,
      }}
    >
      <Text style={[typography.label, { color: active ? '#FFF' : colors.text }]}>
        {emoji ? `${emoji} ` : ''}{label}
      </Text>
    </Pressable>
  );
}

export function PostCard({
  post,
  onPress,
  onLike,
  onReport,
  onUnsave,
  showSave,
}: {
  post: CommunityPost;
  onPress: () => void;
  onLike: () => void;
  onReport?: () => void;
  onUnsave?: () => void;
  showSave?: boolean;
}) {
  const { colors, typography } = useTheme();
  return (
    <Pressable onPress={onPress}>
      <Card elevated style={{ marginBottom: 12 }}>
        <Text style={[typography.bodySemibold, { color: colors.brand, marginBottom: 6 }]}>
          {post.author}
        </Text>
        <BodyText>{post.content}</BodyText>
        {post.photoUri ? (
          <Image
            source={{ uri: post.photoUri }}
            style={{ width: '100%', height: 160, borderRadius: 8, marginTop: 10 }}
            resizeMode="cover"
          />
        ) : null}
        <View style={{ flexDirection: 'row', marginTop: 12, gap: 16, alignItems: 'center' }}>
          <Pressable onPress={onLike} hitSlop={8}>
            <Text style={typography.caption}>{post.likedByMe ? '❤️' : '🤍'} {post.likes}</Text>
          </Pressable>
          <Text style={typography.caption}>💬 {post.commentCount}</Text>
          {showSave && post.savedByMe && onUnsave ? (
            <Pressable onPress={onUnsave} hitSlop={8}>
              <Text style={[typography.caption, { color: colors.link }]}>Unsave</Text>
            </Pressable>
          ) : null}
          <Text style={[typography.caption, { color: colors.textMuted, marginLeft: 'auto' }]}>
            {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
          </Text>
          {onReport ? (
            <Pressable onPress={onReport} hitSlop={8}>
              <Text style={[typography.caption, { color: colors.textMuted }]}>⋯</Text>
            </Pressable>
          ) : null}
        </View>
      </Card>
    </Pressable>
  );
}

export function PostHeader({ post }: { post: CommunityPost }) {
  const { colors, typography } = useTheme();
  return (
    <View style={{ marginBottom: 16 }}>
      <Text style={[typography.h3, { marginBottom: 4 }]}>{post.author}</Text>
      <Text style={[typography.caption, { color: colors.textMuted, marginBottom: 12 }]}>
        {formatDistanceToNow(new Date(post.createdAt), { addSuffix: true })}
      </Text>
      <BodyText>{post.content}</BodyText>
      {post.photoUri ? (
        <Image
          source={{ uri: post.photoUri }}
          style={{ width: '100%', height: 200, borderRadius: 8, marginTop: 12 }}
          resizeMode="cover"
        />
      ) : null}
    </View>
  );
}

export function CommentRow({
  comment,
  onReply,
  replyToAuthor,
}: {
  comment: CommunityComment;
  onReply?: () => void;
  replyToAuthor?: string;
}) {
  const { colors, typography, radii } = useTheme();
  return (
    <View
      style={{
        padding: 12,
        borderRadius: radii.md,
        backgroundColor: colors.surfaceMuted,
        marginBottom: 8,
      }}
    >
      <Text style={typography.bodySemibold}>{comment.author}</Text>
      {replyToAuthor ? (
        <Text style={[typography.caption, { color: colors.link, marginTop: 2 }]}>
          Replying to {replyToAuthor}
        </Text>
      ) : null}
      <BodyText className="mt-1">{comment.content}</BodyText>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 }}>
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          {formatDistanceToNow(new Date(comment.createdAt), { addSuffix: true })}
        </Text>
        {onReply ? (
          <Pressable onPress={onReply} hitSlop={8}>
            <Text style={typography.link}>Reply</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export function CommentInput({
  value,
  onChangeText,
  onSubmit,
  posting,
  replyTo,
  onCancelReply,
}: {
  value: string;
  onChangeText: (text: string) => void;
  onSubmit: () => void;
  posting?: boolean;
  replyTo?: string | null;
  onCancelReply?: () => void;
}) {
  const { colors, typography, radii } = useTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      style={{
        borderTopWidth: 1,
        borderTopColor: colors.border,
        backgroundColor: colors.surface,
        paddingHorizontal: 16,
        paddingTop: 12,
        paddingBottom: Math.max(insets.bottom, 8),
      }}
    >
      {replyTo ? (
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
          <Text style={typography.caption}>Replying to {replyTo}</Text>
          {onCancelReply ? (
            <Pressable
              onPress={onCancelReply}
              accessibilityRole="button"
              accessibilityLabel="Cancel reply"
              hitSlop={8}
            >
              <Text style={typography.link}>Cancel</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
      <View style={{ flexDirection: 'row', gap: 8, alignItems: 'flex-end' }}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder="Share your experience…"
          placeholderTextColor={colors.textMuted}
          multiline
          accessibilityLabel="Comment"
          accessibilityHint="Write a comment on this post"
          style={{
            flex: 1,
            ...typography.body,
            backgroundColor: colors.background,
            borderColor: colors.borderStrong,
            borderRadius: radii.md,
            borderWidth: 1,
            paddingHorizontal: 14,
            paddingVertical: 10,
            color: colors.text,
            maxHeight: 100,
          }}
        />
        <Button title="Post" size="sm" loading={posting} onPress={onSubmit} disabled={!value.trim()} />
      </View>
    </View>
  );
}

export function CommunityPhotoPicker({
  uri,
  onPick,
  onRemove,
}: {
  uri: string | null;
  onPick: (uri: string) => void;
  onRemove: () => void;
}) {
  const { colors, typography, radii } = useTheme();

  const pick = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
    });
    if (!result.canceled && result.assets[0]?.uri) {
      onPick(result.assets[0].uri);
    }
  };

  return (
    <View style={{ marginBottom: 16 }}>
      {uri ? (
        <View>
          <Image source={{ uri }} style={{ width: '100%', height: 160, borderRadius: radii.md }} resizeMode="cover" />
          <Button title="Remove photo" variant="ghost" size="sm" onPress={onRemove} />
        </View>
      ) : (
        <Pressable
          onPress={() => void pick()}
          style={{
            padding: 16,
            borderRadius: radii.md,
            borderWidth: 1,
            borderColor: colors.border,
            borderStyle: 'dashed',
            alignItems: 'center',
          }}
        >
          <Text style={typography.bodySemibold}>📷 Add photo (optional)</Text>
        </Pressable>
      )}
    </View>
  );
}

export function LikeButton({
  liked,
  count,
  onPress,
}: {
  liked: boolean;
  count: number;
  onPress: () => void;
}) {
  const { typography } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      hitSlop={8}
      accessibilityRole="button"
      accessibilityLabel={liked ? `Unlike, ${count} likes` : `Like, ${count} likes`}
      accessibilityState={{ selected: liked }}
    >
      <Text style={typography.label}>{liked ? '❤️' : '🤍'} {count}</Text>
    </Pressable>
  );
}
