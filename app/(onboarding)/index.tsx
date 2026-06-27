import { useCallback, useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  Button,
  Heading,
  BodyText,
  MotionView,
  Stagger,
  ProgressBar,
  StepCard,
  LoadingSkeleton,
  ErrorState,
  AppHeader,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import {
  ONBOARDING_OVERVIEW_STEPS,
  ONBOARDING_STEP_LABELS,
  ONBOARDING_TOTAL_STEPS,
} from '@/features/onboarding/data/onboarding-overview';
import { useAuthStore } from '@/core/stores';

type ScreenState = 'loading' | 'ready' | 'error';

const PREFETCH_MS = 700;

export default function OnboardingOverviewScreen() {
  const { colors, typography, radii } = useTheme();
  const { isAuthenticated, isLoading: authLoading } = useAuthStore();
  const [screenState, setScreenState] = useState<ScreenState>('loading');
  const [isContinuing, setIsContinuing] = useState(false);

  const loadOverview = useCallback(async () => {
    setScreenState('loading');
    await new Promise((resolve) => setTimeout(resolve, PREFETCH_MS));

    if (!isAuthenticated) {
      setScreenState('error');
      return;
    }

    setScreenState('ready');
  }, [isAuthenticated]);

  useEffect(() => {
    if (authLoading) return;
    void loadOverview();
  }, [authLoading, loadOverview]);

  const handleContinue = async () => {
    setIsContinuing(true);
    await new Promise((resolve) => setTimeout(resolve, 300));
    router.push('/(onboarding)/mother-profile');
    setIsContinuing(false);
  };

  if (authLoading || screenState === 'loading') {
    return (
      <AnimatedScreen>
        <LoadingSkeleton message="Preparing your setup..." />
      </AnimatedScreen>
    );
  }

  if (screenState === 'error') {
    return (
      <AnimatedScreen>
        <ErrorState
          title="Session expired"
          message="Please sign in again to continue setting up your account."
          actionLabel="Go to Sign In"
          onAction={() => router.replace('/(auth)/sign-in')}
        />
      </AnimatedScreen>
    );
  }

  return (
    <AnimatedScreen ambient={false} className="pb-4">
      <AppHeader title="Set up your account" subtitle="Step 1 of 4" />
      <AnimatedScreenBody className="flex-1 pb-8 pt-4">
        <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
          <View>
            <MotionView delay={0} variant="fadeDown">
              <ProgressBar
                currentStep={1}
                totalSteps={ONBOARDING_TOTAL_STEPS}
                label={ONBOARDING_STEP_LABELS[0]}
              />
            </MotionView>

            <MotionView delay={80} variant="fadeDown">
              <Heading size="h1" className="mb-2">Let's set things up</Heading>
            <BodyText muted className="mb-8 text-base leading-6">
              A few quick steps to personalize Mama & Me for you and your little one.
            </BodyText>
            </MotionView>

            <MotionView delay={160} variant="fadeIn">
              <BodyText semibold className="mb-4">
                What you'll get
              </BodyText>
            </MotionView>

            {ONBOARDING_OVERVIEW_STEPS.map((step, index) => (
              <Stagger key={step.id} index={index} baseDelay={220}>
                <StepCard
                  emoji={step.emoji}
                  title={step.title}
                  description={step.description}
                  stepNumber={index + 1}
                  accent={step.accent}
                />
              </Stagger>
            ))}

            <View
              style={{
                marginTop: 16,
                padding: 14,
                borderRadius: radii.md,
                backgroundColor: colors.surfaceMuted,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <MotionView delay={500} variant="fadeIn">
                <BodyText style={{ textAlign: 'center' }}>
                  Takes about 2 minutes · You can skip optional steps
                </BodyText>
              </MotionView>
            </View>
          </View>
        </ScrollView>

        <View className="pt-4">
          <Button
            title="Continue"
            fullWidth
            loading={isContinuing}
            enterDelay={560}
            onPress={handleContinue}
            accessibilityHint="Proceed to mother profile setup"
          />
        </View>
      </AnimatedScreenBody>
    </AnimatedScreen>
  );
}
