import { useEffect, useState } from 'react';
import { Alert } from 'react-native';
import { router } from 'expo-router';
import { useAuthStore } from '@/core/stores';
import { authApi, type ProfileUserUpdate } from '@/features/auth/api/auth-api';

export interface EditProfileForm {
  fullName: string;
  deliveryDate: string;
  avatarUri: string | null;
}

const EMPTY_FORM: EditProfileForm = {
  fullName: '',
  deliveryDate: '',
  avatarUri: null,
};

type ScreenState = 'loading' | 'ready' | 'uploading' | 'saving';

export function useEditProfileForm() {
  const { user, profile, setProfile } = useAuthStore();
  const [form, setForm] = useState<EditProfileForm>(EMPTY_FORM);
  const [screenState, setScreenState] = useState<ScreenState>('loading');
  const [loadError, setLoadError] = useState<string | null>(null);

  const loadProfile = async () => {
    if (!user?.id) {
      setScreenState('ready');
      return;
    }
    setLoadError(null);
    setScreenState('loading');
    try {
      const loaded = profile ?? (await authApi.getProfile(user.id));
      if (loaded) {
        setForm({
          fullName: loaded.full_name ?? '',
          deliveryDate: loaded.delivery_date ?? '',
          avatarUri: loaded.avatar_url,
        });
        if (!profile) setProfile(loaded);
      }
    } catch (error) {
      setLoadError((error as Error).message);
    } finally {
      setScreenState('ready');
    }
  };

  useEffect(() => {
    void loadProfile();
  }, [user?.id]);

  const updateField = <K extends keyof EditProfileForm>(key: K, value: EditProfileForm[K]) => {
    setForm((prev) => ({ ...prev, [key]: value }));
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
    if (!user?.id) return false;
    if (!form.fullName.trim()) {
      Alert.alert('Name required', 'Please enter your full name.');
      return false;
    }

    setScreenState('saving');
    try {
      const updates: ProfileUserUpdate = {
        full_name: form.fullName.trim(),
        delivery_date: form.deliveryDate.trim() || null,
        avatar_url: form.avatarUri,
      };
      const updated = await authApi.updateProfile(user.id, updates);
      setProfile(updated);
      setScreenState('ready');
      router.back();
      return true;
    } catch (error) {
      setScreenState('ready');
      Alert.alert('Could not save profile', (error as Error).message);
      return false;
    }
  };

  return {
    form,
    email: user?.email ?? profile?.email ?? '',
    screenState,
    loadError,
    updateField,
    pickAvatar,
    save,
    reload: loadProfile,
    isBusy: screenState === 'uploading' || screenState === 'saving',
  };
}
