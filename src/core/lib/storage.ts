import { MMKV } from 'react-native-mmkv';
import { STORAGE_KEYS } from '@/core/config';

export const storage = new MMKV({ id: 'mama-me-storage' });

export const mmkvStorage = {
  getString: (key: string) => storage.getString(key),
  set: (key: string, value: string | number | boolean) => storage.set(key, value),
  delete: (key: string) => storage.delete(key),
  getBoolean: (key: string) => storage.getBoolean(key),
  getNumber: (key: string) => storage.getNumber(key),
};

export function getActiveChildId(): string | null {
  return mmkvStorage.getString(STORAGE_KEYS.activeChildId) ?? null;
}

export function setActiveChildId(childId: string) {
  mmkvStorage.set(STORAGE_KEYS.activeChildId, childId);
}

export function isOnboardingComplete(): boolean {
  return mmkvStorage.getBoolean(STORAGE_KEYS.onboardingComplete) ?? false;
}

export function setOnboardingComplete(complete: boolean) {
  mmkvStorage.set(STORAGE_KEYS.onboardingComplete, complete);
}
