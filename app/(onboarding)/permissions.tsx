import { ScrollView, View } from 'react-native';
import { useTheme } from '@/core/hooks/useTheme';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  Button,
  BodyText,
  Heading,
  MotionView,
  ProgressBar,
} from '@/shared/components/ui';
import { PermissionCard } from '@/shared/components/ui/onboarding';
import {
  ONBOARDING_STEP_LABELS,
  ONBOARDING_TOTAL_STEPS,
} from '@/features/onboarding/data/onboarding-overview';
import { usePermissionsOnboarding } from '@/features/onboarding/hooks/usePermissionsOnboarding';

export default function PermissionsScreen() {
  const { colors } = useTheme();
  const {
    permissions,
    statuses,
    requestPermission,
    skipPermission,
    completeOnboarding,
    isSubmitting,
  } = usePermissionsOnboarding();

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Permissions" subtitle="Step 5 — you're almost done" />
      <ScrollView showsVerticalScrollIndicator={false}>
        <AnimatedScreenBody className="pt-4 pb-4">
          <ProgressBar
            currentStep={5}
            totalSteps={ONBOARDING_TOTAL_STEPS}
            label={ONBOARDING_STEP_LABELS[4]}
          />

          <MotionView delay={0} variant="fadeDown">
            <Heading size="h2" className="mb-2">
              Stay connected
            </Heading>
            <BodyText muted className="mb-6">
              Enable permissions for the best experience. You can change these anytime in
              Settings.
            </BodyText>
          </MotionView>

          {permissions.map((item, index) => (
            <MotionView key={item.id} delay={80 + index * 60} variant="fadeUp">
              <PermissionCard
                emoji={item.emoji}
                title={item.title}
                description={item.description}
                status={statuses[item.id]}
                onAllow={() => void requestPermission(item.id)}
                onSkip={() => skipPermission(item.id)}
              />
            </MotionView>
          ))}
        </AnimatedScreenBody>
      </ScrollView>

      <View
        style={{
          paddingHorizontal: 16,
          paddingTop: 12,
          paddingBottom: 24,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          backgroundColor: colors.surface,
        }}
      >
        <Button
          title="Continue to app"
          fullWidth
          loading={isSubmitting}
          onPress={() => void completeOnboarding()}
        />
      </View>
    </AnimatedScreen>
  );
}
