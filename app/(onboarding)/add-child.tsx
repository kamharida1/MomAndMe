import { Alert, KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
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
  STAGGER_MS,
  TextField,
} from '@/shared/components/ui';
import { DateField, NumericInput } from '@/shared/components/ui/form';
import { AvatarPicker, GenderSelector } from '@/shared/components/ui/onboarding';
import {
  ONBOARDING_STEP_LABELS,
  ONBOARDING_TOTAL_STEPS,
} from '@/features/onboarding/data/onboarding-overview';
import { GENDER_OPTIONS } from '@/features/onboarding/data/add-child-options';
import { useAddChildForm } from '@/features/onboarding/hooks/useAddChildForm';

export default function AddChildScreen() {
  const { colors } = useTheme();
  const { form, errors, updateField, pickAvatar, fillDemo, submit, skip, isBusy } =
    useAddChildForm();

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Your baby" subtitle="Step 3 — child profile" />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <AnimatedScreenBody className="pt-4 pb-4">
            <ProgressBar
              currentStep={3}
              totalSteps={ONBOARDING_TOTAL_STEPS}
              label={ONBOARDING_STEP_LABELS[2]}
            />

            <MotionView delay={0} variant="fadeDown">
              <Heading size="h2" className="mb-2">
                Tell us about your little one
              </Heading>
              <BodyText muted className="mb-4">
                We'll personalize milestones, tips, and coach guidance to their age.
              </BodyText>
            </MotionView>

            <AvatarPicker
              name={form.name}
              uri={form.avatarUri}
              onChange={(uri) => void pickAvatar(uri)}
              loading={isBusy && !form.avatarUri}
            />

            <View className="gap-5">
              <MotionView delay={80} variant="fadeUp">
                <TextField
                  label="Baby's name"
                  placeholder="e.g. Aria"
                  value={form.name}
                  onChangeText={(value) => updateField('name', value)}
                  error={errors.name}
                  autoCapitalize="words"
                />
              </MotionView>

              <MotionView delay={120} variant="fadeUp">
                <DateField
                  label="Birth date"
                  hint="Used for age-based guidance"
                  value={form.birthDate}
                  onChangeText={(value) => updateField('birthDate', value)}
                  error={errors.birthDate}
                />
              </MotionView>

              <MotionView delay={160} variant="fadeUp">
                <GenderSelector
                  label="Gender"
                  hint="Optional"
                  options={GENDER_OPTIONS}
                  value={form.gender}
                  onChange={(value) => updateField('gender', value)}
                />
              </MotionView>

              <MotionView delay={200} variant="fadeUp">
                <NumericInput
                  label="Birth weight"
                  unit="kg"
                  placeholder="3.2"
                  value={form.birthWeightKg}
                  onChangeText={(value) => updateField('birthWeightKg', value)}
                  error={errors.birthWeightKg}
                />
              </MotionView>

              <MotionView delay={240} variant="fadeUp">
                <NumericInput
                  label="Birth length"
                  unit="cm"
                  placeholder="49"
                  value={form.birthHeightCm}
                  onChangeText={(value) => updateField('birthHeightCm', value)}
                  error={errors.birthHeightCm}
                />
              </MotionView>

              <Button
                title="Fill demo data (Aria)"
                variant="ghost"
                size="sm"
                onPress={fillDemo}
              />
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
          <Button title="Continue" fullWidth loading={isBusy} onPress={() => void submit()} />
          <Button
            title="Skip for now"
            variant="ghost"
            fullWidth
            disabled={isBusy}
            enterDelay={STAGGER_MS}
            onPress={skip}
          />
        </View>
      </KeyboardAvoidingView>
    </AnimatedScreen>
  );
}
