import {
  Pressable,
  Text,
  ActivityIndicator,
  View,
  Platform,
  type PressableProps,
  type TextProps,
  type ViewStyle,
  type StyleProp,
} from 'react-native';
import Animated, { FadeInUp, useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useTheme } from '@/core/hooks/useTheme';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

interface ButtonProps extends PressableProps {
  title: string;
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline' | 'link';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  fullWidth?: boolean;
  enterDelay?: number;
}

export function Button({
  title,
  variant = 'primary',
  size = 'md',
  loading,
  fullWidth,
  disabled,
  className,
  enterDelay,
  ...props
}: ButtonProps & { className?: string }) {
  const { colors, typography, radii, shadows } = useTheme();
  const scale = useSharedValue(1);

  const sizeStyles = {
    sm: { paddingVertical: 8, paddingHorizontal: 14, minHeight: 40 },
    md: { paddingVertical: 12, paddingHorizontal: 18, minHeight: 44 },
    lg: { paddingVertical: 14, paddingHorizontal: 22, minHeight: 48 },
  };

  const variantStyles: Record<string, ViewStyle> = {
    primary: {
      backgroundColor: colors.cta,
      borderWidth: 1,
      borderColor: colors.accentDark,
      ...shadows.card,
    },
    secondary: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.borderStrong,
    },
    ghost: {
      backgroundColor: 'transparent',
    },
    outline: {
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.borderStrong,
    },
    link: {
      backgroundColor: 'transparent',
    },
  };

  const textStyles = {
    primary: { ...typography.button, color: colors.ctaText },
    secondary: { ...typography.button, color: colors.text },
    ghost: { ...typography.button, color: colors.link },
    outline: { ...typography.button, color: colors.text },
    link: { ...typography.link, fontFamily: typography.bodyMedium.fontFamily },
  };

  const textSizeAdjust = {
    sm: typography.buttonSm,
    md: typography.button,
    lg: { ...typography.button, fontSize: 17 },
  };

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const button = (
    <AnimatedPressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: !!disabled || !!loading }}
      disabled={disabled || loading}
      className={`items-center justify-center ${fullWidth ? 'w-full' : ''} ${className ?? ''}`}
      style={[
        sizeStyles[size],
        variantStyles[variant],
        { borderRadius: radii.md, opacity: disabled ? 0.55 : 1 },
        animatedStyle,
      ]}
      onPressIn={() => {
        scale.value = withSpring(0.98, { damping: 20, stiffness: 500 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 16, stiffness: 380 });
      }}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={variant === 'primary' ? colors.ctaText : colors.text} />
      ) : (
        <Text style={[textStyles[variant], textSizeAdjust[size]]}>{title}</Text>
      )}
    </AnimatedPressable>
  );

  if (enterDelay === undefined) return button;

  return (
    <Animated.View entering={FadeInUp.delay(enterDelay).duration(280)}>
      {button}
    </Animated.View>
  );
}

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  enterDelay?: number;
  elevated?: boolean;
  muted?: boolean;
}

export function Card({
  children,
  className,
  onPress,
  accessibilityLabel,
  style,
  enterDelay,
  elevated = false,
  muted = false,
}: CardProps) {
  const { colors, radii, shadows } = useTheme();
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const cardStyle: ViewStyle = {
    backgroundColor: muted ? colors.surfaceMuted : colors.surface,
    borderRadius: radii.md,
    borderWidth: Platform.OS === 'android' ? 1 : 0,
    borderColor: colors.border,
    ...(elevated ? shadows.raised : shadows.card),
  };

  const card = (
    <AnimatedPressable
      onPress={onPress}
      disabled={!onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      accessibilityLabel={onPress ? accessibilityLabel ?? 'Open' : undefined}
      className={`p-4 ${className ?? ''}`}
      style={[
        cardStyle,
        onPress ? animatedStyle : undefined,
        style,
      ]}
      onPressIn={
        onPress
          ? () => {
              scale.value = withSpring(0.99, { damping: 20, stiffness: 450 });
            }
          : undefined
      }
      onPressOut={
        onPress
          ? () => {
              scale.value = withSpring(1, { damping: 16, stiffness: 350 });
            }
          : undefined
      }
    >
      {children}
    </AnimatedPressable>
  );

  if (enterDelay === undefined) return card;

  return (
    <Animated.View entering={FadeInUp.delay(enterDelay).duration(280)}>
      {card}
    </Animated.View>
  );
}

export function Heading({
  children,
  className,
  size = 'h2',
  ...props
}: TextProps & { className?: string; size?: 'h1' | 'h2' | 'h3' | 'display' }) {
  const { typography } = useTheme();
  const style = typography[size];
  return (
    <Text
      accessibilityRole="header"
      className={className}
      style={style}
      {...props}
    >
      {children}
    </Text>
  );
}

export function BodyText({
  children,
  className,
  muted,
  semibold,
  link,
  ...props
}: TextProps & { className?: string; muted?: boolean; semibold?: boolean; link?: boolean }) {
  const { typography } = useTheme();
  const style = link
    ? typography.link
    : muted
      ? typography.caption
      : semibold
        ? typography.bodySemibold
        : typography.body;
  return (
    <Text className={className} style={style} {...props}>
      {children}
    </Text>
  );
}

export function LabelText({ children, className, ...props }: TextProps & { className?: string }) {
  const { typography } = useTheme();
  return (
    <Text className={className} style={typography.label} {...props}>
      {children}
    </Text>
  );
}

export function ScreenContainer({ children, className }: { children: React.ReactNode; className?: string }) {
  return <View className={`flex-1 px-4 pt-2 ${className ?? ''}`}>{children}</View>;
}

export { AppHeader, SectionHeader } from '@/shared/components/ui/AppHeader';
export { TextField } from '@/shared/components/ui/TextField';
export { SwipeActions } from '@/shared/components/ui/SwipeActions';
export {
  FormLabel,
  SegmentedControl,
  SelectChips,
  NumericInput,
  DateField,
  FieldError,
} from '@/shared/components/ui/form';
export {
  AvatarPicker,
  GenderSelector,
  SelectableCard,
  ToggleRow,
  PermissionCard,
} from '@/shared/components/ui/onboarding';
export { QuickActionGrid, FeatureHighlightRow } from '@/shared/components/ui/QuickActionGrid';
export type { QuickActionItem, FeatureHighlight } from '@/shared/components/ui/QuickActionGrid';
export { MotionView, Stagger, AnimatedScreen, AnimatedScreenBody, ScreenScroll, AmbientBackground, STAGGER_MS } from '@/shared/components/motion';
export {
  ProgressBar,
  StepCard,
  LoadingSkeleton,
  ErrorState,
  EmptyState,
} from '@/shared/components/ui/screen-states';
export {
  PasswordStrengthMeter,
  Checkbox,
  CountdownTimer,
  SuccessIllustration,
  DevBanner,
  AuthErrorBanner,
} from '@/shared/components/ui/auth';
