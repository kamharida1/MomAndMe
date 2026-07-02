import { View, Text, Pressable, type ViewProps } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useTheme } from '@/core/hooks/useTheme';

interface AppHeaderProps extends ViewProps {
  title?: string;
  subtitle?: string;
  large?: boolean;
  showBack?: boolean;
}

/** Amazon-style dark top bar */
export function AppHeader({ title, subtitle, large, showBack, style, ...props }: AppHeaderProps) {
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
      {showBack ? (
        <Pressable
          onPress={() => router.back()}
          accessibilityRole="button"
          accessibilityLabel="Go back"
          hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
          style={{ marginBottom: 8, alignSelf: 'flex-start', minHeight: 44, justifyContent: 'center' }}
        >
          <Text style={[typography.link, { color: colors.textInverse }]}>← Back</Text>
        </Pressable>
      ) : null}
      {title ? (
        <Text
          style={[
            large ? typography.h1 : typography.h3,
            { color: colors.textInverse },
          ]}
          numberOfLines={2}
          accessibilityRole="header"
        >
          {title}
        </Text>
      ) : null}
      {subtitle ? (
        <Text
          style={[typography.caption, { color: colors.headerSubtitle, marginTop: 4 }]}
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
        <Pressable
          onPress={onAction}
          accessibilityRole="button"
          accessibilityLabel={action}
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          style={{ minHeight: 44, justifyContent: 'center' }}
        >
          <Text style={[typography.link, { fontSize: 14 }]}>{action}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
