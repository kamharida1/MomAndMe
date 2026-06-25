import { Pressable, Text, ActivityIndicator, type PressableProps, type TextProps } from 'react-native';
import { useTheme } from '@/core/hooks/useTheme';

interface ButtonProps extends PressableProps {
  title: string;
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  fullWidth?: boolean;
}

export function Button({
  title,
  variant = 'primary',
  size = 'md',
  loading,
  fullWidth,
  disabled,
  className,
  ...props
}: ButtonProps & { className?: string }) {
  const { colors } = useTheme();

  const sizeClasses = {
    sm: 'px-4 py-2',
    md: 'px-6 py-3.5',
    lg: 'px-8 py-4',
  };

  const variantStyles = {
    primary: { backgroundColor: colors.brand },
    secondary: { backgroundColor: colors.sage },
    ghost: { backgroundColor: 'transparent' },
    outline: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.brand },
  };

  const textColors = {
    primary: '#FFFFFF',
    secondary: '#FFFFFF',
    ghost: colors.brand,
    outline: colors.brand,
  };

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: !!disabled || !!loading }}
      disabled={disabled || loading}
      className={`rounded-2xl items-center justify-center ${sizeClasses[size]} ${fullWidth ? 'w-full' : ''} ${className ?? ''}`}
      style={({ pressed }) => [
        variantStyles[variant],
        { opacity: pressed ? 0.85 : disabled ? 0.5 : 1 },
      ]}
      {...props}
    >
      {loading ? (
        <ActivityIndicator color={textColors[variant]} />
      ) : (
        <Text
          className="font-semibold"
          style={{ color: textColors[variant], fontSize: size === 'sm' ? 14 : size === 'lg' ? 18 : 16 }}
        >
          {title}
        </Text>
      )}
    </Pressable>
  );
}

interface CardProps {
  children: React.ReactNode;
  className?: string;
  onPress?: () => void;
}

export function Card({ children, className, onPress }: CardProps) {
  const { colors } = useTheme();
  const Wrapper = onPress ? Pressable : Pressable;

  return (
    <Wrapper
      onPress={onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      className={`rounded-2xl p-4 ${className ?? ''}`}
      style={{ backgroundColor: colors.surface, borderWidth: 1, borderColor: colors.border }}
    >
      {children}
    </Wrapper>
  );
}

export function Heading({ children, className, ...props }: TextProps & { className?: string }) {
  const { colors } = useTheme();
  return (
    <Text
      accessibilityRole="header"
      className={`text-2xl font-bold ${className ?? ''}`}
      style={{ color: colors.text }}
      {...props}
    >
      {children}
    </Text>
  );
}

export function BodyText({ children, className, muted, ...props }: TextProps & { className?: string; muted?: boolean }) {
  const { colors } = useTheme();
  return (
    <Text
      className={`text-base leading-6 ${className ?? ''}`}
      style={{ color: muted ? colors.textMuted : colors.textSecondary }}
      {...props}
    >
      {children}
    </Text>
  );
}

export function ScreenContainer({ children, className }: { children: React.ReactNode; className?: string }) {
  const { colors } = useTheme();
  return (
    <Pressable
      className={`flex-1 px-5 pt-2 ${className ?? ''}`}
      style={{ backgroundColor: colors.background }}
      accessible={false}
    >
      {children}
    </Pressable>
  );
}
