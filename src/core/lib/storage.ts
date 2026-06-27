import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '@/core/config';

export const appStorage = AsyncStorage;

export async function getActiveChildId(): Promise<string | null> {
  return appStorage.getItem(STORAGE_KEYS.activeChildId);
}

export async function setActiveChildId(childId: string) {
  await appStorage.setItem(STORAGE_KEYS.activeChildId, childId);
}

export async function isOnboardingComplete(): Promise<boolean> {
  const value = await appStorage.getItem(STORAGE_KEYS.onboardingComplete);
  return value === 'true';
}

export async function setOnboardingComplete(complete: boolean) {
  await appStorage.setItem(STORAGE_KEYS.onboardingComplete, String(complete));
}
