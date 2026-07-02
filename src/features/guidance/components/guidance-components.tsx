import { Pressable, Text, View } from 'react-native';
import { router } from 'expo-router';
import { resolveNotificationRoute } from '@/shared/utils/safe-route';
import { useTheme } from '@/core/hooks/useTheme';
import { Card, BodyText, Button } from '@/shared/components/ui';
import type { DailyGuidanceItem } from '@/features/guidance/types';
import {
  CHILD_CATEGORY_EMOJI,
  CHILD_CATEGORY_LABELS,
  MOTHER_CATEGORY_EMOJI,
  MOTHER_CATEGORY_LABELS,
} from '@/features/guidance/types';

export function DailyGuidanceSummaryCard({
  completedCount,
  totalCount,
  motherHighlight,
  childHighlight,
  loading,
  onPress,
}: {
  completedCount: number;
  totalCount: number;
  motherHighlight?: string;
  childHighlight?: string;
  loading?: boolean;
  onPress: () => void;
}) {
  const { colors, typography } = useTheme();

  if (loading && totalCount === 0) {
    return (
      <Card elevated style={{ marginBottom: 16 }}>
        <BodyText muted>Loading today&apos;s guidance…</BodyText>
      </Card>
    );
  }

  if (totalCount === 0) return null;

  return (
    <Card elevated onPress={onPress} style={{ marginBottom: 16 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
        <BodyText semibold>Daily guidance</BodyText>
        <Text style={[typography.caption, { color: colors.accent }]}>
          {completedCount}/{totalCount} done
        </Text>
      </View>
      {motherHighlight ? (
        <Text style={[typography.caption, { marginBottom: 4 }]} numberOfLines={1}>
          💚 Mom: {motherHighlight}
        </Text>
      ) : null}
      {childHighlight ? (
        <Text style={[typography.caption, { marginBottom: 8 }]} numberOfLines={1}>
          💛 Baby: {childHighlight}
        </Text>
      ) : null}
      <Button title="View full plan" size="sm" variant="outline" onPress={onPress} />
    </Card>
  );
}

function categoryLabel(item: DailyGuidanceItem): string {
  if (item.audience === 'mother' && item.mother_category) {
    return MOTHER_CATEGORY_LABELS[item.mother_category];
  }
  if (item.child_category) return CHILD_CATEGORY_LABELS[item.child_category];
  return 'Guidance';
}

function categoryEmoji(item: DailyGuidanceItem): string {
  if (item.audience === 'mother' && item.mother_category) {
    return MOTHER_CATEGORY_EMOJI[item.mother_category];
  }
  if (item.child_category) return CHILD_CATEGORY_EMOJI[item.child_category];
  return '✨';
}

export function GuidanceItemCard({
  item,
  onToggle,
}: {
  item: DailyGuidanceItem;
  onToggle: (completed: boolean) => void;
}) {
  const { colors, typography, radii } = useTheme();

  return (
    <Pressable
      onPress={() => onToggle(!item.is_completed)}
      style={{
        marginBottom: 12,
        padding: 14,
        borderRadius: radii.md,
        borderWidth: 1,
        borderColor: item.is_completed ? colors.accent : colors.border,
        backgroundColor: item.is_completed ? colors.warningSurface : colors.surface,
        opacity: item.is_completed ? 0.85 : 1,
      }}
    >
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
        <Text style={typography.caption}>
          {categoryEmoji(item)} {categoryLabel(item)}
        </Text>
        <Text style={[typography.caption, { color: colors.textMuted }]}>
          {item.is_completed ? 'Done' : 'Tap to complete'}
        </Text>
      </View>
      <Text style={[typography.bodySemibold, { marginBottom: 4 }]}>{item.title}</Text>
      <Text style={typography.body}>{item.body}</Text>
      {item.action_url ? (
        <Button
          title="Open"
          size="sm"
          variant="ghost"
          onPress={() => {
            const route = resolveNotificationRoute(item.action_url);
            if (route) router.push(route as never);
          }}
        />
      ) : null}
    </Pressable>
  );
}

export function GuidanceSection({
  title,
  items,
  onToggle,
}: {
  title: string;
  items: DailyGuidanceItem[];
  onToggle: (id: string, completed: boolean) => void;
}) {
  return (
    <View style={{ marginBottom: 20 }}>
      <BodyText semibold style={{ marginBottom: 10 }}>{title}</BodyText>
      {items.map((item) => (
        <GuidanceItemCard key={item.id} item={item} onToggle={(c) => onToggle(item.id, c)} />
      ))}
    </View>
  );
}
