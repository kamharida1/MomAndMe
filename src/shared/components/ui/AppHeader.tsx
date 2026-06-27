import { View, Text, type ViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '@/core/hooks/useTheme';

interface AppHeaderProps extends ViewProps {
  title?: string;
  subtitle?: string;
  large?: boolean;
}

/** Amazon-style dark top bar */
export function AppHeader({ title, subtitle, large, style, ...props }: AppHeaderProps) {
  const insets = useSafeAreaInsets();
  const { colors, typography } = useTheme();

  return (
    <View
      style={[
        {
          backgroundColor: colors.header,
          paddingTop: insets.top + 8,
          paddingBottom: large ? 16 : 12,
          paddingHorizontal: 16,
        },
        style,
      ]}
      {...props}
    >
      {title ? (
        <Text
          style={[
            large ? typography.h1 : typography.h3,
            { color: colors.textInverse },
          ]}
          numberOfLines={2}
        >
          {title}
        </Text>
      ) : null}
      {subtitle ? (
        <Text
          style={[typography.caption, { color: '#CCCCCC', marginTop: 4 }]}
          numberOfLines={1}
        >
          {subtitle}
        </Text>
      ) : null}
    </View>
  );
}

interface SectionHeaderProps {
  title: string;
  action?: string;
  onAction?: () => void;
}

export function SectionHeader({ title, action, onAction }: SectionHeaderProps) {
  const { colors, typography } = useTheme();

  return (
    <View className="flex-row items-center justify-between mb-3">
      <Text style={[typography.h3, { color: colors.text }]}>{title}</Text>
      {action && onAction ? (
        <Text
          onPress={onAction}
          style={[typography.link, { fontSize: 14 }]}
          accessibilityRole="button"
        >
          {action}
        </Text>
      ) : null}
    </View>
  );
}
