import { Pressable, Text, View, useWindowDimensions } from 'react-native';
import { useTheme } from '@/core/hooks/useTheme';

export interface QuickActionItem {
  id: string;
  label: string;
  emoji: string;
  onPress: () => void;
}

interface QuickActionGridProps {
  actions: QuickActionItem[];
  columns?: 2 | 4;
}

export function QuickActionGrid({ actions, columns = 2 }: QuickActionGridProps) {
  const { width } = useWindowDimensions();
  const { colors, typography, radii, shadows } = useTheme();
  const horizontalPadding = 16;
  const gap = 10;
  const available = width - horizontalPadding * 2 - gap * (columns - 1);
  const tileWidth = available / columns;

  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap }}>
      {actions.map((action) => (
        <Pressable
          key={action.id}
          onPress={action.onPress}
          accessibilityRole="button"
          accessibilityLabel={action.label}
          style={({ pressed }) => [
            {
              width: tileWidth,
              minHeight: columns === 4 ? 88 : 104,
              paddingVertical: 14,
              paddingHorizontal: 10,
              borderRadius: radii.md,
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor: colors.border,
              alignItems: 'center',
              justifyContent: 'center',
              opacity: pressed ? 0.92 : 1,
            },
            shadows.card,
          ]}
        >
          <View
            style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: colors.surfaceMuted,
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 8,
            }}
          >
            <Text style={{ fontSize: 22 }}>{action.emoji}</Text>
          </View>
          <Text
            style={[typography.label, { textAlign: 'center', fontSize: 13 }]}
            numberOfLines={2}
          >
            {action.label}
          </Text>
        </Pressable>
      ))}
    </View>
  );
}

export interface FeatureHighlight {
  emoji: string;
  label: string;
  desc: string;
}

export function FeatureHighlightRow({ features }: { features: FeatureHighlight[] }) {
  const { colors, typography, radii, shadows } = useTheme();
  const { width } = useWindowDimensions();
  const gap = 10;
  const tileWidth = (width - 32 - gap * (features.length - 1)) / features.length;

  return (
    <View style={{ flexDirection: 'row', gap }}>
      {features.map((feature) => (
        <View
          key={feature.label}
          style={[
            {
              width: tileWidth,
              paddingVertical: 16,
              paddingHorizontal: 8,
              borderRadius: radii.md,
              backgroundColor: colors.surface,
              borderWidth: 1,
              borderColor: colors.border,
              alignItems: 'center',
            },
            shadows.card,
          ]}
        >
          <View
            style={{
              width: 52,
              height: 52,
              borderRadius: 26,
              backgroundColor: colors.warningSurface,
              borderWidth: 2,
              borderColor: colors.accent,
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: 10,
            }}
          >
            <Text style={{ fontSize: 26 }}>{feature.emoji}</Text>
          </View>
          <Text style={[typography.label, { textAlign: 'center', marginBottom: 4, fontSize: 12 }]}>
            {feature.label}
          </Text>
          <Text style={[typography.caption, { textAlign: 'center', fontSize: 11 }]} numberOfLines={2}>
            {feature.desc}
          </Text>
        </View>
      ))}
    </View>
  );
}
