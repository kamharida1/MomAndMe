import { View } from 'react-native';
import { Link } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  AnimatedScreen,
  Button,
  Heading,
  BodyText,
  MotionView,
  STAGGER_MS,
  AppHeader,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { useNetworkStatus } from '@/core/hooks/useNetworkStatus';
import { APP_NAME } from '@/core/config';
import { WELCOME_FEATURES } from '@/features/auth/data/welcome';
import {
  FeaturePill,
  LogoBadge,
  RotatingTagline,
} from '@/features/auth/components/welcome-components';
import { OfflineBanner } from '@/features/dashboard/components/dashboard-components';

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const { colors } = useTheme();
  const { isOffline } = useNetworkStatus();

  return (
    <AnimatedScreen ambient ambientVariant="hero" className="flex-1">
      <AppHeader title={APP_NAME} subtitle="Your parenting companion" />

      <View style={{ flex: 1, paddingHorizontal: 16, paddingTop: 24 }}>
        {isOffline ? (
          <OfflineBanner message="You're offline — you can still browse and sign in when connected." />
        ) : null}

        <MotionView delay={0} variant="fadeDown">
          <LogoBadge />
          <Heading size="h1" style={{ textAlign: 'center', marginBottom: 10 }}>
            Everything for you & baby
          </Heading>
          <RotatingTagline />
        </MotionView>

        <MotionView delay={120} variant="fadeUp">
          <BodyText semibold style={{ marginBottom: 12 }}>
            What you get
          </BodyText>
          <View style={{ flexDirection: 'row', gap: 8 }}>
            {WELCOME_FEATURES.map((feature) => (
              <FeaturePill key={feature.label} emoji={feature.emoji} label={feature.label} />
            ))}
          </View>
        </MotionView>
      </View>

      <View
        style={{
          paddingHorizontal: 16,
          paddingTop: 16,
          paddingBottom: Math.max(insets.bottom, 16),
          backgroundColor: colors.surface,
          borderTopWidth: 1,
          borderTopColor: colors.border,
        }}
      >
        <Link href="/(auth)/sign-up" asChild>
          <Button title="Get Started" fullWidth enterDelay={280} />
        </Link>
        <View style={{ height: 10 }} />
        <Link href="/(auth)/sign-in" asChild>
          <Button
            title="I already have an account"
            variant="secondary"
            fullWidth
            enterDelay={280 + STAGGER_MS}
          />
        </Link>
      </View>
    </AnimatedScreen>
  );
}
