import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTheme } from '@/core/hooks/useTheme';
import type { PasswordStrength } from '@/features/auth/validation/password-strength';

interface PasswordStrengthMeterProps {
  password: string;
  strength: PasswordStrength;
}

const BAR_COLORS: Record<PasswordStrength['level'], string> = {
  weak: '#B12704',
  fair: '#C45500',
  good: '#E47911',
  strong: '#067D62',
};

export function PasswordStrengthMeter({ password, strength }: PasswordStrengthMeterProps) {
  const { typography } = useTheme();

  if (!password) return null;

  return (
    <View style={{ marginTop: 8 }}>
      <View
        style={{
          height: 6,
          borderRadius: 3,
          backgroundColor: '#EAEDED',
          overflow: 'hidden',
          marginBottom: 6,
        }}
      >
        <View
          style={{
            height: '100%',
            width: `${strength.percent}%`,
            backgroundColor: BAR_COLORS[strength.level],
          }}
        />
      </View>
      <Text style={[typography.caption, { color: BAR_COLORS[strength.level] }]}>
        Password strength: {strength.label}
      </Text>
    </View>
  );
}

interface CheckboxProps {
  label: string;
  checked: boolean;
  onToggle: () => void;
  error?: string;
}

export function Checkbox({ label, checked, onToggle, error }: CheckboxProps) {
  const { colors, typography, radii } = useTheme();

  return (
    <View>
      <Pressable
        onPress={onToggle}
        accessibilityRole="checkbox"
        accessibilityState={{ checked }}
        style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 12 }}
      >
        <View
          style={{
            width: 22,
            height: 22,
            borderRadius: radii.sm,
            borderWidth: 2,
            borderColor: error ? colors.error : checked ? colors.accent : colors.borderStrong,
            backgroundColor: checked ? colors.accent : colors.surface,
            alignItems: 'center',
            justifyContent: 'center',
            marginTop: 2,
          }}
        >
          {checked ? <Text style={{ color: '#FFF', fontSize: 12, fontWeight: '700' }}>✓</Text> : null}
        </View>
        <Text style={[typography.caption, { flex: 1, color: colors.text }]}>{label}</Text>
      </Pressable>
      {error ? (
        <Text style={[typography.caption, { color: colors.error, marginTop: 6 }]}>{error}</Text>
      ) : null}
    </View>
  );
}

interface CountdownTimerProps {
  seconds: number;
}

export function CountdownTimer({ seconds }: CountdownTimerProps) {
  const { typography, colors } = useTheme();
  const [remaining, setRemaining] = useState(seconds);

  useEffect(() => {
    setRemaining(seconds);
  }, [seconds]);

  useEffect(() => {
    if (remaining <= 0) return;
    const timer = setTimeout(() => setRemaining((s) => s - 1), 1000);
    return () => clearTimeout(timer);
  }, [remaining]);

  if (remaining <= 0) return null;

  return (
    <Text style={[typography.caption, { color: colors.textMuted }]}>
      Resend available in {remaining}s
    </Text>
  );
}

interface SuccessIllustrationProps {
  emoji: string;
  title: string;
  message: string;
}

export function SuccessIllustration({ emoji, title, message }: SuccessIllustrationProps) {
  const { typography } = useTheme();

  return (
    <View style={{ alignItems: 'center', paddingVertical: 24 }}>
      <Text style={{ fontSize: 56, marginBottom: 16 }}>{emoji}</Text>
      <Text style={[typography.h2, { textAlign: 'center', marginBottom: 8 }]}>{title}</Text>
      <Text style={[typography.body, { textAlign: 'center', color: '#565959' }]}>{message}</Text>
    </View>
  );
}

interface DevBannerProps {
  message: string;
}

export function DevBanner({ message }: DevBannerProps) {
  const { colors, typography, radii } = useTheme();

  return (
    <View
      style={{
        padding: 12,
        borderRadius: radii.md,
        backgroundColor: colors.warningSurface,
        borderWidth: 1,
        borderColor: colors.warning,
        marginBottom: 16,
      }}
    >
      <Text style={[typography.label, { color: colors.warning, marginBottom: 4 }]}>Dev mode</Text>
      <Text style={typography.caption}>{message}</Text>
    </View>
  );
}

interface AuthErrorBannerProps {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function AuthErrorBanner({ title, message, actionLabel, onAction }: AuthErrorBannerProps) {
  const { colors, typography, radii } = useTheme();

  return (
    <View
      style={{
        padding: 12,
        borderRadius: radii.md,
        backgroundColor: colors.errorSurface,
        borderWidth: 1,
        borderColor: colors.error,
        marginBottom: 16,
      }}
    >
      <Text style={[typography.label, { color: colors.error, marginBottom: 4 }]}>{title}</Text>
      <Text style={typography.caption}>{message}</Text>
      {actionLabel && onAction ? (
        <Pressable onPress={onAction} style={{ marginTop: 8 }}>
          <Text style={typography.link}>{actionLabel}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
