import { useCallback, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '@/core/stores';
import { motherProfileApi } from '@/features/onboarding/api/mother-profile-api';
import {
  EMPTY_MOTHER_PROFILE_FORM,
  type MotherProfileForm,
} from '@/features/onboarding/types/mother-profile';
import {
  calculateWeeksPostpartum,
  hasValidationErrors,
  validateMotherProfileForm,
  type MotherProfileFieldErrors,
} from '@/features/onboarding/validation/mother-profile';

type ScreenState = 'loading' | 'ready' | 'submitting';

export function useMotherProfileForm() {
  const { user } = useAuthStore();
  const [form, setForm] = useState<MotherProfileForm>(EMPTY_MOTHER_PROFILE_FORM);
  const [errors, setErrors] = useState<MotherProfileFieldErrors>({});
  const [screenState, setScreenState] = useState<ScreenState>('loading');

  const load = useCallback(async () => {
    if (!user?.id) {
      setScreenState('ready');
      return;
    }

    setScreenState('loading');

    try {
      const existing = await motherProfileApi.load(user.id);
      setForm(existing);
    } catch (error) {
      console.warn('[MotherProfile] load failed, using empty form:', error);
      setForm(EMPTY_MOTHER_PROFILE_FORM);
    } finally {
      setScreenState('ready');
    }
  }, [user?.id]);

  useEffect(() => {
    void load();
  }, [load]);

  const updateField = <K extends keyof MotherProfileForm>(key: K, value: MotherProfileForm[K]) => {
    setForm((prev) => {
      const next = { ...prev, [key]: value };

      if (key === 'deliveryDate' && typeof value === 'string' && value.trim()) {
        const weeks = calculateWeeksPostpartum(value.trim());
        if (weeks != null && !prev.weeksPostpartum.trim()) {
          next.weeksPostpartum = String(weeks);
        }
      }

      return next;
    });

    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

  const submit = async (options?: { skipValidation?: boolean }) => {
    const fieldErrors = options?.skipValidation
      ? {}
      : validateMotherProfileForm(form, { requireDeliveryDate: false });

    setErrors(fieldErrors);
    if (hasValidationErrors(fieldErrors)) return false;

    if (!user?.id) {
      router.push('/(onboarding)/add-child');
      return true;
    }

    setScreenState('submitting');

    try {
      await motherProfileApi.save(user.id, form);
      setScreenState('ready');
      router.push('/(onboarding)/add-child');
      return true;
    } catch (error) {
      setScreenState('ready');
      Alert.alert(
        'Could not save profile',
        (error as Error).message,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Retry', onPress: () => void submit(options) },
        ]
      );
      return false;
    }
  };

  const skip = () => {
    router.push('/(onboarding)/add-child');
  };

  return {
    form,
    errors,
    screenState,
    updateField,
    submit,
    skip,
  };
}
