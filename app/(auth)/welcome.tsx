import { View, Text } from 'react-native';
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
  FeatureHighlightRow,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { APP_NAME } from '@/core/config';

const FEATURES = [
  { emoji: '👶', label: 'Milestones', desc: 'Track every first' },
  { emoji: '💗', label: 'Postpartum', desc: 'Recover & thrive' },
  { emoji: '✨', label: 'AI coach', desc: 'Help on demand' },
] as const;

export default function WelcomeScreen() {
  const insets = useSafeAreaInsets();
  const { colors, typography } = useTheme();

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <AppHeader title={APP_NAME} subtitle="Your parenting companion" />

      <View style={{ flex: 1, paddingHorizontal: 16, paddingTop: 24 }}>
        <MotionView delay={0} variant="fadeDown">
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
            }}
          >
            <Text style={{ fontSize: 40 }}>🤱</Text>
          </View>
          <Heading size="h1" style={{ textAlign: 'center', marginBottom: 10 }}>
            Everything for you & baby
          </Heading>
          <BodyText muted style={{ textAlign: 'center', marginBottom: 28, paddingHorizontal: 8 }}>
            Growth tracking, postpartum care, and an AI coach — all in one place.
          </BodyText>
        </MotionView>

        <MotionView delay={120} variant="fadeUp">
          <Text style={[typography.label, { marginBottom: 12 }]}>What you get</Text>
          <FeatureHighlightRow features={[...FEATURES]} />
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
          <Button title="Create your account" fullWidth enterDelay={280} />
        </Link>
        <View style={{ height: 10 }} />
        <Link href="/(auth)/sign-in" asChild>
          <Button
            title="Sign in"
            variant="secondary"
            fullWidth
            enterDelay={280 + STAGGER_MS}
          />
        </Link>
      </View>
    </View>
  );
}
