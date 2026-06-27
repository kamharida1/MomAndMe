import { useState } from 'react';
import { ActivityIndicator, Image, Pressable, Text, View, Alert } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { useTheme } from '@/core/hooks/useTheme';

interface AvatarPickerProps {
  name: string;
  uri: string | null;
  onChange: (uri: string | null) => void;
  loading?: boolean;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

export function AvatarPicker({ name, uri, onChange, loading }: AvatarPickerProps) {
  const { colors, typography, radii, shadows } = useTheme();
  const [picking, setPicking] = useState(false);
  const busy = loading || picking;

  const pickImage = async () => {
    setPicking(true);
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]?.uri) {
        onChange(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Photo error', (error as Error).message);
    } finally {
      setPicking(false);
    }
  };

  return (
    <View style={{ alignItems: 'center', marginBottom: 20 }}>
      <Pressable
        onPress={pickImage}
        disabled={busy}
        accessibilityRole="button"
        accessibilityLabel="Add baby photo"
        style={({ pressed }) => [
          {
            width: 96,
            height: 96,
            borderRadius: 48,
            backgroundColor: colors.surfaceMuted,
            borderWidth: 2,
            borderColor: colors.borderStrong,
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            opacity: pressed ? 0.9 : 1,
          },
          shadows.card,
        ]}
      >
        {busy ? (
          <ActivityIndicator color={colors.accent} />
        ) : uri ? (
          <Image source={{ uri }} style={{ width: 96, height: 96 }} />
        ) : (
          <Text style={[typography.h2, { color: colors.accent }]}>
            {getInitials(name || 'Baby')}
          </Text>
        )}
      </Pressable>
      <Pressable onPress={pickImage} disabled={busy} style={{ marginTop: 10 }}>
        <Text style={[typography.link, { fontSize: 14 }]}>
          {uri ? 'Change photo' : 'Add photo (optional)'}
        </Text>
      </Pressable>
      {uri ? (
        <Pressable onPress={() => onChange(null)} style={{ marginTop: 6 }}>
          <Text style={[typography.caption, { color: colors.error }]}>Remove photo</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

interface GenderSelectorProps<T extends string> {
  label: string;
  hint?: string;
  options: { value: T; label: string }[];
  value: T | null;
  onChange: (value: T) => void;
  error?: string;
}

export function GenderSelector<T extends string>({
  label,
  hint,
  options,
  value,
  onChange,
  error,
}: GenderSelectorProps<T>) {
  const { colors, typography, radii } = useTheme();

  return (
    <View>
      <Text style={[typography.label, { marginBottom: hint ? 4 : 8 }]}>{label}</Text>
      {hint ? <Text style={[typography.caption, { marginBottom: 8 }]}>{hint}</Text> : null}
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {options.map((option) => {
          const selected = value === option.value;
          return (
            <Pressable
              key={option.value}
              onPress={() => onChange(option.value)}
              accessibilityRole="button"
              accessibilityState={{ selected }}
              style={{
                paddingVertical: 10,
                paddingHorizontal: 14,
                borderRadius: radii.pill,
                borderWidth: 1,
                borderColor: selected ? colors.accent : colors.borderStrong,
                backgroundColor: selected ? colors.warningSurface : colors.surface,
              }}
            >
              <Text
                style={[
                  typography.label,
                  { fontSize: 13, color: selected ? colors.accentDark : colors.text },
                ]}
              >
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
      {error ? (
        <Text style={[typography.caption, { color: colors.error, marginTop: 6 }]}>{error}</Text>
      ) : null}
    </View>
  );
}

interface SelectableCardProps {
  emoji: string;
  label: string;
  selected: boolean;
  onPress: () => void;
}

export function SelectableCard({ emoji, label, selected, onPress }: SelectableCardProps) {
  const { colors, typography, radii, shadows } = useTheme();

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected }}
      style={({ pressed }) => [
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 12,
          padding: 14,
          borderRadius: radii.md,
          borderWidth: 2,
          borderColor: selected ? colors.accent : colors.border,
          backgroundColor: selected ? colors.warningSurface : colors.surface,
          opacity: pressed ? 0.92 : 1,
        },
        shadows.card,
      ]}
    >
      <Text style={{ fontSize: 22 }}>{emoji}</Text>
      <Text style={[typography.bodySemibold, { flex: 1, color: colors.text }]}>{label}</Text>
      <View
        style={{
          width: 22,
          height: 22,
          borderRadius: 11,
          borderWidth: 2,
          borderColor: selected ? colors.accent : colors.borderStrong,
          backgroundColor: selected ? colors.accent : colors.surface,
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {selected ? <Text style={{ color: '#FFF', fontSize: 12, fontWeight: '700' }}>✓</Text> : null}
      </View>
    </Pressable>
  );
}

interface ToggleRowProps {
  label: string;
  description: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
}

export function ToggleRow({ label, description, value, onValueChange }: ToggleRowProps) {
  const { colors, typography, radii, shadows } = useTheme();

  return (
    <Pressable
      onPress={() => onValueChange(!value)}
      accessibilityRole="switch"
      accessibilityState={{ checked: value }}
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 12,
          padding: 14,
          borderRadius: radii.md,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.surface,
        },
        shadows.card,
      ]}
    >
      <View style={{ flex: 1 }}>
        <Text style={typography.bodySemibold}>{label}</Text>
        <Text style={[typography.caption, { marginTop: 4 }]}>{description}</Text>
      </View>
      <View
        style={{
          width: 48,
          height: 28,
          borderRadius: 14,
          backgroundColor: value ? colors.accent : colors.surfaceMuted,
          borderWidth: 1,
          borderColor: value ? colors.accentDark : colors.borderStrong,
          justifyContent: 'center',
          paddingHorizontal: 3,
        }}
      >
        <View
          style={{
            width: 22,
            height: 22,
            borderRadius: 11,
            backgroundColor: colors.surface,
            alignSelf: value ? 'flex-end' : 'flex-start',
          }}
        />
      </View>
    </Pressable>
  );
}

interface PermissionCardProps {
  emoji: string;
  title: string;
  description: string;
  status: 'undetermined' | 'granted' | 'denied';
  onAllow: () => void;
  onSkip: () => void;
}

export function PermissionCard({
  emoji,
  title,
  description,
  status,
  onAllow,
  onSkip,
}: PermissionCardProps) {
  const { colors, typography, radii, shadows } = useTheme();

  const statusLabel =
    status === 'granted' ? 'Allowed' : status === 'denied' ? 'Skipped' : 'Not set';

  const statusColor =
    status === 'granted' ? colors.success : status === 'denied' ? colors.textMuted : colors.accent;

  return (
    <View
      style={[
        {
          padding: 14,
          borderRadius: radii.md,
          borderWidth: 1,
          borderColor: colors.border,
          backgroundColor: colors.surface,
          marginBottom: 12,
        },
        shadows.card,
      ]}
    >
      <View style={{ flexDirection: 'row', gap: 12, marginBottom: 12 }}>
        <Text style={{ fontSize: 28 }}>{emoji}</Text>
        <View style={{ flex: 1 }}>
          <Text style={typography.bodySemibold}>{title}</Text>
          <Text style={[typography.caption, { marginTop: 4 }]}>{description}</Text>
        </View>
        <Text style={[typography.label, { fontSize: 11, color: statusColor }]}>{statusLabel}</Text>
      </View>
      {status === 'undetermined' ? (
        <View style={{ flexDirection: 'row', gap: 8 }}>
          <Pressable
            onPress={onAllow}
            style={{
              flex: 1,
              paddingVertical: 10,
              borderRadius: radii.md,
              backgroundColor: colors.cta,
              borderWidth: 1,
              borderColor: colors.accentDark,
              alignItems: 'center',
            }}
          >
            <Text style={[typography.buttonSm, { color: colors.ctaText }]}>Allow</Text>
          </Pressable>
          <Pressable
            onPress={onSkip}
            style={{
              flex: 1,
              paddingVertical: 10,
              borderRadius: radii.md,
              borderWidth: 1,
              borderColor: colors.borderStrong,
              backgroundColor: colors.surface,
              alignItems: 'center',
            }}
          >
            <Text style={typography.buttonSm}>Not now</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}
