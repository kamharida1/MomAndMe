import { KeyboardAvoidingView, Platform, ScrollView, View } from 'react-native';
import { Link, router } from 'expo-router';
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
import { DateField } from '@/shared/components/ui/form';
import { AvatarPicker } from '@/shared/components/ui/onboarding';
import { useEditProfileForm } from '@/features/settings/hooks/useEditProfileForm';

export default function EditProfileScreen() {
  const { form, email, screenState, loadError, reload, updateField, pickAvatar, save, isBusy } =
    useEditProfileForm();

  if (screenState === 'loading') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Edit profile" showBack />
        <LoadingSkeleton message="Loading profile…" />
      </AnimatedScreen>
    );
  }

  if (loadError) {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Edit profile" showBack />
        <ErrorState
          title="Could not load profile"
          message={loadError}
          actionLabel="Retry"
          onAction={() => void reload()}
        />
      </AnimatedScreen>
    );
  }

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Edit profile" showBack />
      <KeyboardAvoidingView
        className="flex-1"
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
          <AnimatedScreenBody className="pt-4 pb-8">
            <MotionView delay={0} variant="fadeDown">
              <Heading size="h2" className="mb-2">
                Your profile
              </Heading>
              <BodyText muted className="mb-4">
                Update how you appear in the app.
              </BodyText>
            </MotionView>

            <AvatarPicker
              name={form.fullName || 'You'}
              uri={form.avatarUri}
              onChange={(uri) => void pickAvatar(uri)}
              loading={screenState === 'uploading'}
            />

            <View className="gap-5">
              <TextField
                label="Full name"
                value={form.fullName}
                onChangeText={(value) => updateField('fullName', value)}
                autoCapitalize="words"
                autoComplete="name"
              />
              <TextField
                label="Email"
                value={email}
                editable={false}
                hint="Contact support to change your email."
              />
              <DateField
                label="Delivery date"
                hint="Optional — used for postpartum guidance"
                value={form.deliveryDate}
                onChangeText={(value) => updateField('deliveryDate', value)}
              />
            </View>

            <View className="mt-6 mb-8">
              <Link href="/(auth)/forgot-password" asChild>
                <Button title="Change password" variant="outline" fullWidth />
              </Link>
            </View>

            <Button title="Save changes" onPress={() => void save()} loading={isBusy} fullWidth />
          </AnimatedScreenBody>
        </ScrollView>
      </KeyboardAvoidingView>
    </AnimatedScreen>
  );
}
