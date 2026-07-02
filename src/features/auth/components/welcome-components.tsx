import { useEffect, useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useTheme } from '@/core/hooks/useTheme';
import { useReducedMotion } from '@/core/hooks/useReducedMotion';
import { WELCOME_TAGLINES } from '@/features/auth/data/welcome';

export function LogoBadge({ emoji = '🤱' }: { emoji?: string }) {
  const { colors } = useTheme();
  const reducedMotion = useReducedMotion();
  const [pulse, setPulse] = useState(false);

  useEffect(() => {
    if (reducedMotion) return;
    const interval = setInterval(() => setPulse((p) => !p), 2000);
    return () => clearInterval(interval);
  }, [reducedMotion]);

  return (
    <View
      style={{
        alignSelf: 'center',
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: colors.cta,
        borderWidth: 2,
        borderColor: colors.accentDark,
        alignItems: 'center',
        justifyContent: 'center',
        marginBottom: 20,
        transform: [{ scale: pulse && !reducedMotion ? 1.04 : 1 }],
      }}
    >
      <Text style={{ fontSize: 40 }}>{emoji}</Text>
    </View>
  );
}

export function RotatingTagline({ taglines = WELCOME_TAGLINES }: { taglines?: readonly string[] }) {
  const { typography, colors } = useTheme();
  const reducedMotion = useReducedMotion();
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (reducedMotion || taglines.length <= 1) return;
    const interval = setInterval(() => {
      setIndex((i) => (i + 1) % taglines.length);
    }, 3200);
    return () => clearInterval(interval);
  }, [reducedMotion, taglines]);

  return (
    <Text style={[typography.body, { textAlign: 'center', color: colors.textMuted, marginBottom: 28 }]}>
      {taglines[index]}
    </Text>
  );
}

export function FeaturePill({
  emoji,
  label,
  onPress,
}: {
  emoji: string;
  label: string;
  onPress?: () => void;
}) {
  const { colors, typography, radii } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      style={{
        flex: 1,
        minWidth: 100,
        paddingVertical: 12,
        paddingHorizontal: 10,
        borderRadius: radii.md,
        backgroundColor: colors.surface,
        borderWidth: 1,
        borderColor: colors.border,
        alignItems: 'center',
      }}
    >
      <Text style={{ fontSize: 22, marginBottom: 4 }}>{emoji}</Text>
      <Text style={[typography.caption, { textAlign: 'center' }]}>{label}</Text>
    </Pressable>
  );
}
