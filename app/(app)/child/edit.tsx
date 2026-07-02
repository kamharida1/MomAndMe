import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { useLocalSearchParams } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  Button,
  BodyText,
  Heading,
  LoadingSkeleton,
  MotionView,
  TextField,
  ErrorState,
} from '@/shared/components/ui';
import { DateField, NumericInput } from '@/shared/components/ui/form';
import { AvatarPicker, GenderSelector } from '@/shared/components/ui/onboarding';
import { GENDER_OPTIONS } from '@/features/onboarding/data/add-child-options';
import { useEditChildForm } from '@/features/child/hooks/useEditChildForm';

export default function EditChildScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const childId = typeof id === 'string' ? id : undefined;
  const { form, errors, screenState, loadError, updateField, pickAvatar, save, confirmDelete, isBusy } =
    useEditChildForm(childId);

  if (screenState === 'loading') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Edit child" showBack />
        <LoadingSkeleton message="Loading profile…" />
      </AnimatedScreen>
    );
  }

  if (loadError || !childId) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Edit child" showBack />
        <ErrorState title="Child not found" message={loadError ?? 'This profile could not be loaded.'} />
      </AnimatedScreen>
    );
  }

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Edit child" showBack subtitle={form.name || 'Update details'} />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <AnimatedScreenBody className="pt-4 pb-8">
            <MotionView delay={0} variant="fadeDown">
              <Heading size="h2" className="mb-2">
                Child profile
              </Heading>
              <BodyText muted className="mb-4">
                Update your baby&apos;s details and photo.
              </BodyText>
            </MotionView>

            <AvatarPicker
              name={form.name}
              uri={form.avatarUri}
              onChange={(uri) => void pickAvatar(uri)}
              loading={screenState === 'uploading'}
            />

            <View className="gap-5">
              <TextField
                label="Baby's name"
                value={form.name}
                onChangeText={(value) => updateField('name', value)}
                error={errors.name}
                autoCapitalize="words"
              />
              <DateField
                label="Birth date"
                value={form.birthDate}
                onChangeText={(value) => updateField('birthDate', value)}
                error={errors.birthDate}
              />
              <GenderSelector
                label="Gender"
                hint="Optional"
                options={GENDER_OPTIONS}
                value={form.gender}
                onChange={(value) => updateField('gender', value)}
              />
              <NumericInput
                label="Birth weight"
                unit="kg"
                value={form.birthWeightKg}
                onChangeText={(value) => updateField('birthWeightKg', value)}
                error={errors.birthWeightKg}
              />
              <NumericInput
                label="Birth length"
                unit="cm"
                value={form.birthHeightCm}
                onChangeText={(value) => updateField('birthHeightCm', value)}
                error={errors.birthHeightCm}
              />
            </View>

            <View className="mt-8 gap-3">
              <Button title="Save changes" onPress={() => void save()} loading={isBusy} fullWidth />
              <Button title="Delete profile" variant="ghost" onPress={confirmDelete} fullWidth />
            </View>
          </AnimatedScreenBody>
        </ScrollView>
      </KeyboardAvoidingView>
    </AnimatedScreen>
  );
}
