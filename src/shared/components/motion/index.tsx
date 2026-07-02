import { useEffect, type ReactNode } from 'react';
import { View, ScrollView, RefreshControl, Dimensions } from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';
import Animated, {
  Easing,
  FadeIn,
  FadeInDown,
  FadeInUp,
  ZoomIn,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withRepeat,
  withSequence,
  withTiming,
} from 'react-native-reanimated';
import { useTheme } from '@/core/hooks/useTheme';
import { TAB_SCREEN_BOTTOM_CLASS } from '@/core/layout/screen-layout';

const { width: SCREEN_WIDTH, height: SCREEN_HEIGHT } = Dimensions.get('window');

type ScreenBodyVariant = 'default' | 'tab' | 'flush' | 'centered';

const BODY_PADDING: Record<ScreenBodyVariant, string> = {
  default: 'pt-4 pb-8',
  tab: `pt-4 ${TAB_SCREEN_BOTTOM_CLASS}`,
  flush: '',
  centered: 'justify-center py-12',
};

export const STAGGER_MS = 70;

type MotionVariant = 'fadeUp' | 'fadeDown' | 'fadeIn' | 'zoomIn';

function getEntering(variant: MotionVariant, delay: number) {
  switch (variant) {
    case 'fadeDown':
      return FadeInDown.delay(delay).springify().damping(16);
    case 'fadeIn':
      return FadeIn.delay(delay).duration(450);
    case 'zoomIn':
      return ZoomIn.delay(delay).springify().damping(14);
    case 'fadeUp':
    default:
      return FadeInUp.delay(delay).springify().damping(16);
  }
}

export function MotionView({
  children,
  delay = 0,
  variant = 'fadeUp',
  className,
}: {
  children: ReactNode;
  delay?: number;
  variant?: MotionVariant;
  className?: string;
}) {
  return (
    <Animated.View entering={getEntering(variant, delay)} className={className}>
      {children}
    </Animated.View>
  );
}

export function Stagger({
  children,
  index,
  baseDelay = 0,
  variant = 'fadeUp',
  className,
}: {
  children: ReactNode;
  index: number;
  baseDelay?: number;
  variant?: MotionVariant;
  className?: string;
}) {
  return (
    <MotionView delay={baseDelay + index * STAGGER_MS} variant={variant} className={className}>
      {children}
    </MotionView>
  );
}

function FloatingOrb({
  size,
  color,
  top,
  left,
  delay = 0,
  duration = 3200,
}: {
  size: number;
  color: string;
  top: number;
  left: number;
  delay?: number;
  duration?: number;
}) {
  const drift = useSharedValue(0);
  const scale = useSharedValue(1);

  useEffect(() => {
    drift.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(1, { duration, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration, easing: Easing.inOut(Easing.sin) })
        ),
        -1,
        false
      )
    );
    scale.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(1.06, { duration: duration * 1.2, easing: Easing.inOut(Easing.ease) }),
          withTiming(0.94, { duration: duration * 1.2, easing: Easing.inOut(Easing.ease) })
        ),
        -1,
        true
      )
    );
  }, [delay, drift, duration, scale]);

  const style = useAnimatedStyle(() => ({
    transform: [
      { translateY: drift.value * 14 - 7 },
      { translateX: drift.value * 8 - 4 },
      { scale: scale.value },
    ],
  }));

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        {
          position: 'absolute',
          top,
          left,
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
        },
        style,
      ]}
    />
  );
}

export function AmbientBackground({ variant = 'subtle' }: { variant?: 'hero' | 'subtle' }) {
  const { isDark } = useTheme();

  if (variant === 'hero') {
    return (
      <>
        <FloatingOrb
          size={SCREEN_WIDTH * 0.72}
          color={isDark ? 'rgba(232, 107, 138, 0.12)' : 'rgba(255, 209, 220, 0.55)'}
          top={-SCREEN_HEIGHT * 0.06}
          left={-SCREEN_WIDTH * 0.22}
        />
        <FloatingOrb
          size={SCREEN_WIDTH * 0.5}
          color={isDark ? 'rgba(92, 138, 92, 0.1)' : 'rgba(209, 224, 209, 0.65)'}
          top={SCREEN_HEIGHT * 0.18}
          left={SCREEN_WIDTH * 0.52}
          delay={400}
          duration={3800}
        />
        <FloatingOrb
          size={SCREEN_WIDTH * 0.36}
          color={isDark ? 'rgba(232, 107, 138, 0.08)' : 'rgba(255, 143, 168, 0.25)'}
          top={SCREEN_HEIGHT * 0.42}
          left={-SCREEN_WIDTH * 0.08}
          delay={800}
          duration={3400}
        />
      </>
    );
  }

  return (
    <>
      <FloatingOrb
        size={SCREEN_WIDTH * 0.55}
        color={isDark ? 'rgba(232, 107, 138, 0.08)' : 'rgba(255, 209, 220, 0.4)'}
        top={-SCREEN_HEIGHT * 0.04}
        left={-SCREEN_WIDTH * 0.18}
      />
      <FloatingOrb
        size={SCREEN_WIDTH * 0.38}
        color={isDark ? 'rgba(92, 138, 92, 0.08)' : 'rgba(209, 224, 209, 0.5)'}
        top={SCREEN_HEIGHT * 0.55}
        left={SCREEN_WIDTH * 0.62}
        delay={500}
        duration={3600}
      />
    </>
  );
}

export function AnimatedScreen({
  children,
  className,
  ambient = false,
  ambientVariant = 'subtle',
  edges,
}: {
  children: ReactNode;
  className?: string;
  ambient?: boolean;
  ambientVariant?: 'hero' | 'subtle';
  edges?: Edge[];
}) {
  const { colors } = useTheme();

  return (
    <SafeAreaView
      className={`flex-1 ${className ?? ''}`}
      style={{ backgroundColor: colors.background }}
      edges={edges}
    >
      {ambient && <AmbientBackground variant={ambientVariant} />}
      <Animated.View entering={FadeIn.duration(320)} className="flex-1">
        {children}
      </Animated.View>
    </SafeAreaView>
  );
}

export function AnimatedScreenBody({
  children,
  className,
  variant = 'default',
}: {
  children: ReactNode;
  className?: string;
  variant?: ScreenBodyVariant;
}) {
  const padding = BODY_PADDING[variant];
  return <View className={`flex-1 px-4 ${padding} ${className ?? ''}`}>{children}</View>;
}

export function ScreenScroll({
  children,
  refreshing,
  onRefresh,
}: {
  children: ReactNode;
  refreshing?: boolean;
  onRefresh?: () => void;
}) {
  const { colors } = useTheme();

  return (
    <ScrollView
      style={{ backgroundColor: colors.background }}
      keyboardShouldPersistTaps="handled"
      showsVerticalScrollIndicator={false}
      contentContainerStyle={{ flexGrow: 1 }}
      refreshControl={
        onRefresh ? (
          <RefreshControl
            refreshing={!!refreshing}
            onRefresh={onRefresh}
            tintColor={colors.accent}
          />
        ) : undefined
      }
    >
      {children}
    </ScrollView>
  );
}
