import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import Constants from 'expo-constants';
import { useTheme } from '@/core/hooks/useTheme';
import { APP_NAME } from '@/core/config';

export function SegmentedControl<T extends string>({
  options,
  value,
  onChange,
}: {
  options: { value: T; label: string }[];
  value: T;
  onChange: (value: T) => void;
}) {
  const { colors, typography, radii } = useTheme();
  return (
    <View
      style={{
        flexDirection: 'row',
        backgroundColor: colors.surfaceMuted,
        borderRadius: radii.md,
        padding: 4,
        marginBottom: 16,
      }}
    >
      {options.map((opt) => {
        const active = opt.value === value;
        return (
          <Pressable
            key={opt.value}
            onPress={() => onChange(opt.value)}
            style={{
              flex: 1,
              paddingVertical: 10,
              borderRadius: radii.sm,
              backgroundColor: active ? colors.surface : 'transparent',
              alignItems: 'center',
            }}
          >
            <Text style={[typography.label, { color: active ? colors.text : colors.textMuted }]}>
              {opt.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function AccordionItem({
  question,
  answer,
  expanded,
  onToggle,
}: {
  question: string;
  answer: string;
  expanded: boolean;
  onToggle: () => void;
}) {
  const { colors, typography, radii } = useTheme();
  return (
    <View
      style={{
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
      }}
    >
      <Pressable
        onPress={onToggle}
        style={{ paddingVertical: 14, paddingHorizontal: 16, flexDirection: 'row', justifyContent: 'space-between' }}
      >
        <Text style={[typography.bodySemibold, { flex: 1, paddingRight: 12 }]}>{question}</Text>
        <Text style={{ color: colors.textMuted }}>{expanded ? '−' : '+'}</Text>
      </Pressable>
      {expanded ? (
        <Text style={[typography.caption, { paddingHorizontal: 16, paddingBottom: 14, color: colors.textMuted }]}>
          {answer}
        </Text>
      ) : null}
    </View>
  );
}

export function VersionLabel() {
  const { typography, colors } = useTheme();
  const version = Constants.expoConfig?.version ?? '1.0.0';
  const build = Constants.expoConfig?.ios?.buildNumber ?? Constants.expoConfig?.android?.versionCode ?? '1';
  return (
    <Text style={[typography.caption, { color: colors.textMuted, textAlign: 'center', marginTop: 24 }]}>
      {APP_NAME} v{version} ({build})
    </Text>
  );
}

export const QUIET_HOUR_PRESETS = [
  { label: '10 PM – 7 AM', start: '22:00', end: '07:00' },
  { label: '9 PM – 7 AM', start: '21:00', end: '07:00' },
  { label: '11 PM – 8 AM', start: '23:00', end: '08:00' },
] as const;
