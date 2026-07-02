import { Image, Pressable, Text, View } from 'react-native';
import { useTheme } from '@/core/hooks/useTheme';
import { Card } from '@/shared/components/ui';

interface SettingsSectionProps {
  title: string;
  children: React.ReactNode;
}

export function SettingsSection({ title, children }: SettingsSectionProps) {
  const { typography } = useTheme();

  return (
    <View style={{ marginBottom: 24 }}>
      <Text style={[typography.label, { marginBottom: 8, textTransform: 'uppercase', letterSpacing: 0.5 }]}>
        {title}
      </Text>
      <Card elevated style={{ padding: 0, overflow: 'hidden' }}>
        {children}
      </Card>
    </View>
  );
}

interface SettingsRowProps {
  label: string;
  value?: string;
  emoji?: string;
  destructive?: boolean;
  showChevron?: boolean;
  onPress?: () => void;
  isLast?: boolean;
}

export function SettingsRow({
  label,
  value,
  emoji,
  destructive,
  showChevron = true,
  onPress,
  isLast,
}: SettingsRowProps) {
  const { colors, typography } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 16,
        paddingVertical: 14,
        borderBottomWidth: isLast ? 0 : 1,
        borderBottomColor: colors.border,
        opacity: pressed && onPress ? 0.9 : 1,
      })}
    >
      {emoji ? <Text style={{ fontSize: 20, marginRight: 12 }}>{emoji}</Text> : null}
      <View style={{ flex: 1 }}>
        <Text
          style={[
            typography.body,
            destructive ? { color: colors.error } : null,
          ]}
        >
          {label}
        </Text>
        {value ? <Text style={[typography.caption, { marginTop: 2 }]}>{value}</Text> : null}
      </View>
      {showChevron && onPress ? (
        <Text style={{ color: colors.textMuted, fontSize: 18 }}>›</Text>
      ) : null}
    </Pressable>
  );
}

interface ProfileAvatarProps {
  name: string;
  uri: string | null;
  size?: number;
}

export function ProfileAvatar({ name, uri, size = 56 }: ProfileAvatarProps) {
  const { colors } = useTheme();
  const initial = name.trim().charAt(0).toUpperCase() || '?';

  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: colors.brandLight,
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'hidden',
        borderWidth: 2,
        borderColor: colors.accent,
      }}
    >
      {uri ? (
        <Image source={{ uri }} style={{ width: size, height: size }} />
      ) : (
        <Text style={{ fontSize: size * 0.4, fontWeight: '700', color: colors.brand }}>{initial}</Text>
      )}
    </View>
  );
}

export function ThemePreviewCard({ theme }: { theme: 'light' | 'dark' | 'system' }) {
  const { colors, typography, radii } = useTheme();
  return (
    <View
      style={{
        padding: 12,
        borderRadius: radii.md,
        backgroundColor: colors.surfaceMuted,
        borderWidth: 1,
        borderColor: colors.border,
      }}
    >
      <Text style={typography.caption}>
        Preview: {theme === 'system' ? 'Follows device setting' : `${theme} mode`}
      </Text>
    </View>
  );
}
