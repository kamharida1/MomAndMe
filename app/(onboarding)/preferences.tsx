import { ScrollView, View } from 'react-native';
import { useTheme } from '@/core/hooks/useTheme';
import { useNetworkStatus } from '@/core/hooks/useNetworkStatus';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  Button,
  BodyText,
  Heading,
  MotionView,
  ProgressBar,
  STAGGER_MS,
} from '@/shared/components/ui';
import { SelectableCard, ToggleRow } from '@/shared/components/ui/onboarding';
import {
  ONBOARDING_STEP_LABELS,
  ONBOARDING_TOTAL_STEPS,
} from '@/features/onboarding/data/onboarding-overview';
import { usePreferencesForm } from '@/features/onboarding/hooks/usePreferencesForm';
import { OfflineBanner } from '@/features/dashboard/components/dashboard-components';

export default function PreferencesScreen() {
  const { colors } = useTheme();
  const { isOffline } = useNetworkStatus();
  const {
    goals,
    selected,
    notificationsOptIn,
    setNotificationsOptIn,
    toggleGoal,
    finish,
    showEmptyHint,
    isSubmitting,
  } = usePreferencesForm();

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Your priorities" subtitle="Step 4 — personalize your feed" />
      <ScrollView showsVerticalScrollIndicator={false}>
        <AnimatedScreenBody className="pt-4 pb-4">
          {isOffline ? (
            <OfflineBanner message="Offline — preferences will be saved locally and sync later." />
          ) : null}

          <ProgressBar
            currentStep={4}
            totalSteps={ONBOARDING_TOTAL_STEPS}
            label={ONBOARDING_STEP_LABELS[3]}
          />

          <MotionView delay={0} variant="fadeDown">
            <Heading size="h2" className="mb-2">
              What matters most?
            </Heading>
            <BodyText muted className="mb-4">
              Select your priorities — we'll tailor tips, challenges, and home content.
            </BodyText>
            {showEmptyHint ? (
              <BodyText style={{ color: colors.warning, marginBottom: 12 }}>
                Select at least one priority to personalize your feed.
              </BodyText>
            ) : null}
          </MotionView>

          <View style={{ gap: 10, marginBottom: 16 }}>
            {goals.map((goal, index) => (
              <MotionView key={goal.id} delay={80 + index * 50} variant="fadeUp">
                <SelectableCard
                  emoji={goal.emoji}
                  label={goal.label}
                  selected={selected.includes(goal.id)}
                  onPress={() => toggleGoal(goal.id)}
                />
              </MotionView>
            ))}
          </View>

          <MotionView delay={400} variant="fadeIn">
            <ToggleRow
              label="Enable notifications"
              description="Daily tips, milestone reminders, and vaccine alerts"
              value={notificationsOptIn}
              onValueChange={setNotificationsOptIn}
            />
          </MotionView>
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
          title="Start My Journey"
          fullWidth
          loading={isSubmitting}
          onPress={() => void finish()}
        />
      </View>
    </AnimatedScreen>
  );
}
