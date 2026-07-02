import { Image, Pressable, Text, View } from 'react-native';
import { useTheme } from '@/core/hooks/useTheme';
import { Card, BodyText } from '@/shared/components/ui';
import type { Child } from '@/core/types/database';
import type { ActivityItem } from '@/features/child/data/mock-activity';
import { formatActivityTime } from '@/features/child/data/mock-activity';
import { STAGE_LABELS } from '@/features/child/data/child-shortcuts';

interface ChildHeaderProps {
  child: Child;
  ageLabel: string;
  onEdit: () => void;
}

export function ChildHeader({ child, ageLabel, onEdit }: ChildHeaderProps) {
  const { colors, typography, radii, shadows } = useTheme();
  const initial = child.name.trim().charAt(0).toUpperCase() || '?';

  return (
    <Card elevated style={{ marginBottom: 16 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 16 }}>
        <View
          style={{
            width: 72,
            height: 72,
            borderRadius: 36,
            backgroundColor: colors.brandLight,
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            borderWidth: 2,
            borderColor: colors.accent,
          }}
        >
          {child.avatar_url ? (
            <Image source={{ uri: child.avatar_url }} style={{ width: 72, height: 72 }} />
          ) : (
            <Text style={{ fontSize: 28, fontWeight: '700', color: colors.brand }}>{initial}</Text>
          )}
        </View>
        <View style={{ flex: 1 }}>
          <Text style={typography.h2}>{child.name}</Text>
          <Text style={[typography.caption, { marginTop: 4 }]}>{ageLabel}</Text>
          <Pressable onPress={onEdit} style={{ marginTop: 10 }} accessibilityRole="button">
            <Text style={typography.link}>Edit profile</Text>
          </Pressable>
        </View>
      </View>
    </Card>
  );
}

interface StageBadgeProps {
  stage: string;
}

export function StageBadge({ stage }: StageBadgeProps) {
  const { colors, typography, radii } = useTheme();
  const label = STAGE_LABELS[stage] ?? stage.replace('_', ' ');

  return (
    <View
      style={{
        alignSelf: 'flex-start',
        paddingHorizontal: 12,
        paddingVertical: 6,
        borderRadius: radii.pill,
        backgroundColor: colors.successSurface,
        borderWidth: 1,
        borderColor: colors.success,
        marginBottom: 16,
      }}
    >
      <Text style={[typography.label, { color: colors.success, textTransform: 'capitalize' }]}>
        🌱 {label} stage
      </Text>
    </View>
  );
}

interface ActivityTimelineProps {
  items: ActivityItem[];
  error?: string | null;
  onRetry?: () => void;
}

export function ActivityTimeline({ items, error, onRetry }: ActivityTimelineProps) {
  const { colors, typography, radii } = useTheme();

  if (error) {
    return (
      <Card muted style={{ marginBottom: 20 }}>
        <BodyText semibold style={{ marginBottom: 4 }}>
          Recent activity
        </BodyText>
        <BodyText muted>{error}</BodyText>
        {onRetry ? (
          <Pressable onPress={onRetry} style={{ marginTop: 8 }}>
            <Text style={typography.link}>Retry</Text>
          </Pressable>
        ) : null}
      </Card>
    );
  }

  if (items.length === 0) {
    return (
      <Card muted style={{ marginBottom: 20 }}>
        <BodyText semibold style={{ marginBottom: 4 }}>
          Recent activity
        </BodyText>
        <BodyText muted>Log a feed or nap to see activity here.</BodyText>
      </Card>
    );
  }

  return (
    <View style={{ marginBottom: 20 }}>
      <Text style={[typography.h3, { marginBottom: 12 }]}>Recent activity</Text>
      {items.map((item, index) => (
        <View
          key={item.id}
          style={{
            flexDirection: 'row',
            gap: 12,
            paddingVertical: 12,
            borderBottomWidth: index < items.length - 1 ? 1 : 0,
            borderBottomColor: colors.border,
          }}
        >
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: radii.md,
              backgroundColor: colors.surfaceMuted,
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <Text style={{ fontSize: 20 }}>{item.emoji}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={typography.bodySemibold}>{item.title}</Text>
            <Text style={typography.caption}>{item.subtitle}</Text>
          </View>
          <Text style={typography.caption}>{formatActivityTime(item.occurredAt)}</Text>
        </View>
      ))}
    </View>
  );
}

export interface ShortcutItem {
  id: string;
  label: string;
  emoji: string;
  onPress: () => void;
}

export function ShortcutRow({ shortcuts }: { shortcuts: ShortcutItem[] }) {
  const { colors, typography, radii, shadows } = useTheme();

  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginBottom: 20 }}>
      {shortcuts.map((item) => (
        <Pressable
          key={item.id}
          onPress={item.onPress}
          accessibilityRole="button"
          style={({ pressed }) => [
            {
              width: '47%',
              paddingVertical: 16,
              paddingHorizontal: 12,
              borderRadius: radii.md,
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor: colors.border,
              opacity: pressed ? 0.92 : 1,
            },
            shadows.card,
          ]}
        >
          <Text style={{ fontSize: 24, marginBottom: 8 }}>{item.emoji}</Text>
          <Text style={typography.label}>{item.label}</Text>
        </Pressable>
      ))}
    </View>
  );
}
