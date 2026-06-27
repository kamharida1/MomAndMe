import { useState } from 'react';
import { Alert } from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '@/core/stores';
import { childOnboardingApi } from '@/features/onboarding/api/child-api';
import {
  DEMO_CHILD_FORM,
  EMPTY_ADD_CHILD_FORM,
  type AddChildForm,
} from '@/features/onboarding/types/add-child';
import {
  hasAddChildErrors,
  validateAddChildForm,
  type AddChildFieldErrors,
} from '@/features/onboarding/validation/add-child';

type ScreenState = 'ready' | 'uploading' | 'submitting';

export function useAddChildForm() {
  const { user } = useAuthStore();
  const [form, setForm] = useState<AddChildForm>(EMPTY_ADD_CHILD_FORM);
  const [errors, setErrors] = useState<AddChildFieldErrors>({});
  const [screenState, setScreenState] = useState<ScreenState>('ready');

  const updateField = <K extends keyof AddChildForm>(key: K, value: AddChildForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const fillDemo = () => setForm(DEMO_CHILD_FORM);

  const pickAvatar = async (uri: string | null) => {
    if (!uri) {
      updateField('avatarUri', null);
      return;
    }
    setScreenState('uploading');
    await new Promise((resolve) => setTimeout(resolve, 400));
    updateField('avatarUri', uri);
    setScreenState('ready');
  };

  const submit = async () => {
    const fieldErrors = validateAddChildForm(form);
    setErrors(fieldErrors);
    if (hasAddChildErrors(fieldErrors)) return false;

    if (!user?.id) {
      router.push('/(onboarding)/preferences');
      return true;
    }

    setScreenState('submitting');
    try {
      await childOnboardingApi.save(user.id, form);
      setScreenState('ready');
      router.push('/(onboarding)/preferences');
      return true;
    } catch (error) {
      setScreenState('ready');
      Alert.alert('Could not save child profile', (error as Error).message, [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Retry', onPress: () => void submit() },
      ]);
      return false;
    }
  };

  const skip = () => router.push('/(onboarding)/preferences');

  return {
    form,
    errors,
    screenState,
    updateField,
    pickAvatar,
    fillDemo,
    submit,
    skip,
    isBusy: screenState !== 'ready',
  };
}
