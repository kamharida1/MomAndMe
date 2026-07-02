import { Pressable, Text, View } from 'react-native';
import { formatDistanceToNow } from 'date-fns';
import { useTheme } from '@/core/hooks/useTheme';
import { Card, BodyText, Button } from '@/shared/components/ui';
import { SwipeActions } from '@/shared/components/ui/SwipeActions';
import type { CoachSession } from '@/features/coach/stores/coach-store';
import { COACH_FEATURES } from '@/features/coach/data/coach-mock';

export function CoachFeatureList() {
  const { colors, typography, radii } = useTheme();
  return (
    <View style={{ gap: 10, marginBottom: 24 }}>
      {COACH_FEATURES.map((feature) => (
        <View
          key={feature.title}
          style={{
            flexDirection: 'row',
            gap: 12,
            padding: 14,
            borderRadius: radii.md,
            backgroundColor: colors.surface,
            borderWidth: 1,
            borderColor: colors.border,
          }}
        >
          <Text style={{ fontSize: 24 }}>{feature.emoji}</Text>
          <View style={{ flex: 1 }}>
            <Text style={typography.bodySemibold}>{feature.title}</Text>
            <Text style={typography.caption}>{feature.body}</Text>
          </View>
        </View>
      ))}
    </View>
  );
}

export function SampleQuestionChips({
  questions,
  onSelect,
}: {
  questions: readonly string[];
  onSelect: (q: string) => void;
}) {
  const { colors, typography, radii } = useTheme();
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 20 }}>
      {questions.map((q) => (
        <Pressable
          key={q}
          onPress={() => onSelect(q)}
          style={{
            paddingHorizontal: 12,
            paddingVertical: 8,
            borderRadius: radii.pill,
            backgroundColor: colors.surfaceMuted,
            borderWidth: 1,
            borderColor: colors.border,
          }}
        >
          <Text style={typography.caption}>{q}</Text>
        </Pressable>
      ))}
    </View>
  );
}

export function ConversationRow({
  session,
  onPress,
  onArchive,
}: {
  session: CoachSession;
  onPress: () => void;
  onArchive?: () => void;
}) {
  const { colors, typography } = useTheme();
  const row = (
    <Pressable onPress={onPress}>
      <Card elevated style={{ marginBottom: 0 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', gap: 8 }}>
          <View style={{ flex: 1 }}>
            <Text style={typography.bodySemibold}>{session.title}</Text>
            <Text style={typography.caption} numberOfLines={1}>
              {session.preview}
            </Text>
            <Text style={[typography.caption, { marginTop: 4, color: colors.textMuted }]}>
              {formatDistanceToNow(new Date(session.updatedAt), { addSuffix: true })}
            </Text>
          </View>
        </View>
      </Card>
    </Pressable>
  );

  if (!onArchive) return <View style={{ marginBottom: 10 }}>{row}</View>;

  return (
    <SwipeActions
      actions={[
        {
          label: 'Archive',
          color: '#FFFFFF',
          backgroundColor: colors.textMuted,
          onPress: onArchive,
        },
      ]}
    >
      {row}
    </SwipeActions>
  );
}

export function MessageBubble({
  role,
  content,
  streaming,
}: {
  role: 'user' | 'assistant';
  content: string;
  streaming?: boolean;
}) {
  const { colors, typography, radii } = useTheme();
  const isUser = role === 'user';
  return (
    <View style={{ alignSelf: isUser ? 'flex-end' : 'flex-start', maxWidth: '85%', marginBottom: 10 }}>
      <View
        style={{
          padding: 14,
          borderRadius: radii.md,
          backgroundColor: isUser ? colors.cta : colors.surface,
          borderWidth: 1,
          borderColor: isUser ? colors.accentDark : colors.border,
        }}
      >
        <Text style={[typography.body, { color: isUser ? colors.ctaText : colors.text }]}>
          {content || (streaming ? '…' : '')}
        </Text>
      </View>
    </View>
  );
}

export function TypingIndicator() {
  const { colors, typography, radii } = useTheme();
  return (
    <View
      style={{
        alignSelf: 'flex-start',
        padding: 14,
        borderRadius: radii.md,
        backgroundColor: colors.surfaceMuted,
        marginBottom: 10,
      }}
    >
      <Text style={typography.caption}>Coach is typing…</Text>
    </View>
  );
}

export function ChildContextChip({ childName }: { childName: string }) {
  const { colors, typography, radii } = useTheme();
  return (
    <View
      style={{
        alignSelf: 'center',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: radii.pill,
        backgroundColor: colors.warningSurface,
        borderWidth: 1,
        borderColor: colors.warning,
        marginBottom: 12,
      }}
    >
      <Text style={[typography.caption, { color: colors.warning }]}>👶 Context: {childName}</Text>
    </View>
  );
}

export function SuggestedReplies({
  replies,
  onSelect,
}: {
  replies: readonly string[];
  onSelect: (reply: string) => void;
}) {
  if (replies.length === 0) return null;
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 }}>
      {replies.map((reply) => (
        <Button key={reply} title={reply} size="sm" variant="outline" onPress={() => onSelect(reply)} />
      ))}
    </View>
  );
}

export function DailyBriefingCard({
  tip,
  encouragement,
  loading,
  onRefresh,
}: {
  tip?: string;
  encouragement?: string;
  loading?: boolean;
  onRefresh?: () => void;
}) {
  const { colors, typography, radii } = useTheme();
  if (loading && !tip) {
    return (
      <Card elevated style={{ marginBottom: 16 }}>
        <BodyText muted>Loading today&apos;s coach focus…</BodyText>
      </Card>
    );
  }
  if (!tip) return null;

  return (
    <Card elevated style={{ marginBottom: 16, borderColor: colors.accent, borderWidth: 1 }}>
      <BodyText semibold style={{ marginBottom: 6 }}>Today&apos;s focus</BodyText>
      <Text style={[typography.body, { marginBottom: 8 }]}>{tip}</Text>
      {encouragement ? (
        <Text style={[typography.caption, { color: colors.textMuted, marginBottom: 8 }]}>
          {encouragement}
        </Text>
      ) : null}
      {onRefresh ? (
        <Button title="Refresh briefing" size="sm" variant="ghost" onPress={onRefresh} />
      ) : null}
    </Card>
  );
}

export function SafetyNotice({ type }: { type: string }) {
  const { colors, typography, radii } = useTheme();
  const label =
    type === 'crisis' || type === 'self_harm'
      ? 'Crisis support shown'
      : type === 'medical_refusal'
        ? 'Medical boundary applied'
        : 'Response adjusted for safety';

  return (
    <View
      style={{
        padding: 10,
        borderRadius: radii.sm,
        backgroundColor: colors.warningSurface,
        borderWidth: 1,
        borderColor: colors.warning,
        marginBottom: 10,
      }}
    >
      <Text style={[typography.caption, { color: colors.warning }]}>{label}</Text>
    </View>
  );
}

export function SessionModeBadge({ mode }: { mode: string }) {
  const { colors, typography, radii } = useTheme();
  if (mode === 'default') return null;
  const label = mode === 'teen_roleplay' ? 'Teen role-play' : 'Milestone deep-dive';
  return (
    <View
      style={{
        alignSelf: 'center',
        paddingHorizontal: 10,
        paddingVertical: 4,
        borderRadius: radii.pill,
        backgroundColor: colors.surfaceMuted,
        marginBottom: 8,
      }}
    >
      <Text style={typography.caption}>{label} mode</Text>
    </View>
  );
}
