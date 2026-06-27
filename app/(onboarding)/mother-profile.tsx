import { Alert, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useTheme } from '@/core/hooks/useTheme';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  Button,
  BodyText,
  Heading,
  LoadingSkeleton,
  MotionView,
  ProgressBar,
  STAGGER_MS,
} from '@/shared/components/ui';
import {
  DateField,
  NumericInput,
  SegmentedControl,
  SelectChips,
} from '@/shared/components/ui/form';
import {
  ONBOARDING_STEP_LABELS,
  ONBOARDING_TOTAL_STEPS,
} from '@/features/onboarding/data/onboarding-overview';
import {
  BREASTFEEDING_OPTIONS,
  DELIVERY_TYPE_OPTIONS,
} from '@/features/onboarding/data/mother-profile-options';
import { useMotherProfileForm } from '@/features/onboarding/hooks/useMotherProfileForm';

export default function MotherProfileScreen() {
  const { colors } = useTheme();
  const { form, errors, screenState, updateField, submit, skip } = useMotherProfileForm();

  const isSubmitting = screenState === 'submitting';

  if (screenState === 'loading') {
    return (
      <AnimatedScreen ambient={false}>
        <LoadingSkeleton message="Loading your profile..." />
      </AnimatedScreen>
    );
  }

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Your profile" subtitle="Step 2 — postpartum details" />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <AnimatedScreenBody className="pt-4 pb-4">
            <ProgressBar
              currentStep={2}
              totalSteps={ONBOARDING_TOTAL_STEPS}
              label={ONBOARDING_STEP_LABELS[1]}
            />

            <MotionView delay={0} variant="fadeDown">
              <Heading size="h2" className="mb-2">
                Tell us about your journey
              </Heading>
              <BodyText muted className="mb-6">
                This helps us personalize recovery tips, nutrition guidance, and coach
                responses. All fields are optional, but delivery date is recommended.
              </BodyText>
            </MotionView>

            <View className="gap-5">
              <MotionView delay={80} variant="fadeUp">
                <SegmentedControl
                  label="Delivery type"
                  hint="How did you deliver?"
                  options={DELIVERY_TYPE_OPTIONS}
                  value={form.deliveryType}
                  onChange={(value) => updateField('deliveryType', value)}
                />
              </MotionView>

              <MotionView delay={120} variant="fadeUp">
                <DateField
                  label="Delivery date"
                  hint="We use this to calculate weeks postpartum."
                  recommended
                  value={form.deliveryDate}
                  onChangeText={(value) => updateField('deliveryDate', value)}
                  error={errors.deliveryDate}
                />
              </MotionView>

              <MotionView delay={160} variant="fadeUp">
                <SelectChips
                  label="Breastfeeding status"
                  hint="Current feeding approach"
                  options={BREASTFEEDING_OPTIONS}
                  value={form.breastfeedingStatus}
                  onChange={(value) => updateField('breastfeedingStatus', value)}
                />
              </MotionView>

              <MotionView delay={200} variant="fadeUp">
                <NumericInput
                  label="Weeks postpartum"
                  hint="Auto-filled from delivery date when possible"
                  unit="weeks"
                  tooltip="?"
                  onTooltipPress={() =>
                    Alert.alert(
                      'Weeks postpartum',
                      'Estimated from your delivery date. Edit if your care team gave you a different number.'
                    )
                  }
                  value={form.weeksPostpartum}
                  onChangeText={(value) => updateField('weeksPostpartum', value)}
                  error={errors.weeksPostpartum}
                />
              </MotionView>

              <MotionView delay={240} variant="fadeUp">
                <NumericInput
                  label="Height"
                  hint="Optional — helps with health insights"
                  unit="cm"
                  value={form.heightCm}
                  onChangeText={(value) => updateField('heightCm', value)}
                  error={errors.heightCm}
                />
              </MotionView>

              <MotionView delay={280} variant="fadeUp">
                <NumericInput
                  label="Pre-pregnancy weight"
                  hint="Optional"
                  unit="kg"
                  value={form.prePregnancyWeightKg}
                  onChangeText={(value) => updateField('prePregnancyWeightKg', value)}
                  error={errors.prePregnancyWeightKg}
                />
              </MotionView>
            </View>
          </AnimatedScreenBody>
        </ScrollView>

        <View
          style={{
            paddingHorizontal: 16,
            paddingTop: 12,
            paddingBottom: 24,
            gap: 10,
            borderTopWidth: 1,
            borderTopColor: colors.border,
            backgroundColor: colors.surface,
          }}
        >
          <Button
            title="Continue"
            fullWidth
            loading={isSubmitting}
            onPress={() => void submit()}
          />
          <Button
            title="Skip for now"
            variant="ghost"
            fullWidth
            disabled={isSubmitting}
            enterDelay={STAGGER_MS}
            onPress={skip}
          />
        </View>
      </KeyboardAvoidingView>
    </AnimatedScreen>
  );
}
