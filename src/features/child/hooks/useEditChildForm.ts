import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '@/core/stores';
import { childrenApi, childToForm } from '@/features/children/api/children-api';
import {
  EMPTY_ADD_CHILD_FORM,
  type AddChildForm,
} from '@/features/onboarding/types/add-child';
import {
  hasAddChildErrors,
  validateAddChildForm,
  type AddChildFieldErrors,
} from '@/features/onboarding/validation/add-child';

type ScreenState = 'loading' | 'ready' | 'uploading' | 'saving' | 'deleting';

export function useEditChildForm(childId: string | undefined) {
  const { user } = useAuthStore();
  const [form, setForm] = useState<AddChildForm>(EMPTY_ADD_CHILD_FORM);
  const [errors, setErrors] = useState<AddChildFieldErrors>({});
  const [screenState, setScreenState] = useState<ScreenState>('loading');
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    if (!childId) {
      setLoadError('Child not found.');
      setScreenState('ready');
      return;
    }

    void (async () => {
      try {
        const child = await childrenApi.get(childId);
        if (!child) {
          setLoadError('Child not found.');
        } else {
          setForm(childToForm(child));
        }
      } catch (error) {
        setLoadError((error as Error).message);
      } finally {
        setScreenState('ready');
      }
    })();
  }, [childId]);

  const updateField = <K extends keyof AddChildForm>(key: K, value: AddChildForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => {
      if (!prev[key]) return prev;
      const next = { ...prev };
      delete next[key];
      return next;
    });
  };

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

  const save = async () => {
    if (!childId || screenState === 'saving' || screenState === 'deleting') return false;
    const fieldErrors = validateAddChildForm(form);
    setErrors(fieldErrors);
    if (hasAddChildErrors(fieldErrors)) return false;

    setScreenState('saving');
    try {
      await childrenApi.update(childId, form);
      setScreenState('ready');
      router.back();
      return true;
    } catch (error) {
      setScreenState('ready');
      Alert.alert('Could not save', (error as Error).message);
      return false;
    }
  };

  const confirmDelete = () => {
    Alert.alert(
      'Delete child profile?',
      'This removes the profile and related tracking data. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => void remove(),
        },
      ]
    );
  };

  const remove = async () => {
    if (!childId || !user?.id || screenState === 'deleting') return;
    setScreenState('deleting');
    try {
      await childrenApi.remove(childId);
      router.replace('/(app)/(tabs)/child');
    } catch (error) {
      setScreenState('ready');
      Alert.alert('Could not delete', (error as Error).message);
    }
  };

  return {
    form,
    errors,
    screenState,
    loadError,
    updateField,
    pickAvatar,
    save,
    confirmDelete,
    isBusy: screenState === 'uploading' || screenState === 'saving' || screenState === 'deleting',
  };
}
