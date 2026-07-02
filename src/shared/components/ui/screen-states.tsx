import { View, Text, ActivityIndicator } from 'react-native';
import { useTheme } from '@/core/hooks/useTheme';
import { Button } from '@/shared/components/ui';
import Animated, { FadeIn } from 'react-native-reanimated';

interface LoadingSkeletonProps {
  message?: string;
}

export function LoadingSkeleton({ message = 'Loading...' }: LoadingSkeletonProps) {
  const { colors, typography } = useTheme();

  return (
    <Animated.View
      entering={FadeIn.duration(250)}
      className="flex-1 items-center justify-center px-8"
      accessibilityRole="progressbar"
      accessibilityLabel={message}
      accessibilityLiveRegion="polite"
    >
      <ActivityIndicator size="large" color={colors.accent} />
      <Text style={[typography.bodyMedium, { color: colors.textSecondary, marginTop: 16 }]}>
        {message}
      </Text>
    </Animated.View>
  );
}

interface ErrorStateProps {
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function ErrorState({ title, message, actionLabel, onAction }: ErrorStateProps) {
  const { colors, typography } = useTheme();

  return (
    <Animated.View entering={FadeIn.duration(250)} className="flex-1 items-center justify-center px-8">
      <Text style={{ fontSize: 40, marginBottom: 16 }}>⚠️</Text>
      <Text style={[typography.h2, { textAlign: 'center', marginBottom: 8 }]}>{title}</Text>
      <Text style={[typography.body, { color: colors.textSecondary, textAlign: 'center', marginBottom: 24 }]}>
        {message}
      </Text>
      {actionLabel && onAction ? <Button title={actionLabel} onPress={onAction} /> : null}
    </Animated.View>
  );
}

interface EmptyStateProps {
  emoji: string;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
}

export function EmptyState({ emoji, title, message, actionLabel, onAction }: EmptyStateProps) {
  const { colors, typography } = useTheme();

  return (
    <Animated.View entering={FadeIn.duration(250)} className="flex-1 items-center justify-center px-8">
      <Text style={{ fontSize: 48, marginBottom: 16 }}>{emoji}</Text>
      <Text style={[typography.h2, { textAlign: 'center', marginBottom: 8 }]}>{title}</Text>
      <Text style={[typography.body, { color: colors.textSecondary, textAlign: 'center', marginBottom: 24 }]}>
        {message}
      </Text>
      {actionLabel && onAction ? <Button title={actionLabel} onPress={onAction} /> : null}
    </Animated.View>
  );
}

interface ProgressBarProps {
  currentStep: number;
  totalSteps: number;
  label?: string;
}

export function ProgressBar({ currentStep, totalSteps, label }: ProgressBarProps) {
  const { colors, typography, radii } = useTheme();
  const progress = Math.min(Math.max(currentStep / totalSteps, 0), 1);

  return (
    <View className="mb-6">
      <View className="flex-row justify-between items-center mb-2">
        <Text style={[typography.label, { color: colors.accent }]}>
          Step {currentStep} of {totalSteps}
        </Text>
        {label ? (
          <Text style={[typography.caption, { color: colors.textSecondary }]}>{label}</Text>
        ) : null}
      </View>
      <View
        style={{
          height: 8,
          borderRadius: radii.pill,
          backgroundColor: colors.surfaceMuted,
          overflow: 'hidden',
        }}
        accessibilityRole="progressbar"
        accessibilityValue={{ min: 0, max: totalSteps, now: currentStep }}
      >
        <View
          style={{
            height: '100%',
            width: `${progress * 100}%`,
            backgroundColor: colors.accent,
            borderRadius: radii.pill,
          }}
        />
      </View>
    </View>
  );
}

interface StepCardProps {
  emoji: string;
  title: string;
  description: string;
  stepNumber: number;
  accent?: 'brand' | 'sage';
}

export function StepCard({ emoji, title, description, stepNumber, accent = 'brand' }: StepCardProps) {
  const { colors, typography, radii, shadows } = useTheme();
  const accentBg = accent === 'sage' ? colors.sageLight : colors.brandLight;
  const accentText = accent === 'sage' ? colors.sage : colors.brand;

  return (
    <View
      style={[
        {
          flexDirection: 'row',
          alignItems: 'center',
          gap: 14,
          padding: 14,
          borderRadius: radii.md,
          marginBottom: 10,
          backgroundColor: colors.surface,
          borderWidth: 1,
          borderColor: colors.border,
        },
        shadows.card,
      ]}
    >
      <View
        style={{
          width: 52,
          height: 52,
          borderRadius: radii.md,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: accentBg,
        }}
      >
        <Text style={{ fontSize: 24 }}>{emoji}</Text>
      </View>
      <View style={{ flex: 1 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
          <View
            style={{
              width: 22,
              height: 22,
              borderRadius: 11,
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: accentBg,
            }}
          >
            <Text style={{ fontSize: 11, fontFamily: typography.label.fontFamily, color: accentText }}>
              {stepNumber}
            </Text>
          </View>
          <Text style={[typography.bodySemibold, { flex: 1 }]}>{title}</Text>
        </View>
        <Text style={typography.caption}>{description}</Text>
      </View>
    </View>
  );
}
