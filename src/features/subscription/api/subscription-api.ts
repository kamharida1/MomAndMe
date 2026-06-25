import { Platform } from 'react-native';
import Purchases, { LOG_LEVEL, type CustomerInfo } from 'react-native-purchases';
import { env, SUBSCRIPTION_ENTITLEMENTS } from '@/core/config';
import { useSubscriptionStore } from '@/core/stores';

export async function initializeRevenueCat(userId?: string) {
  if (__DEV__) {
    Purchases.setLogLevel(LOG_LEVEL.DEBUG);
  }

  const apiKey =
    Platform.OS === 'ios' ? env.revenueCatIosKey : env.revenueCatAndroidKey;

  if (!apiKey) {
    console.warn('[RevenueCat] API key not configured');
    return;
  }

  Purchases.configure({ apiKey, appUserID: userId });

  if (userId) {
    await Purchases.logIn(userId);
  }
}

export function syncSubscriptionFromCustomerInfo(info: CustomerInfo) {
  const premium = info.entitlements.active[SUBSCRIPTION_ENTITLEMENTS.PREMIUM];
  const family = info.entitlements.active[SUBSCRIPTION_ENTITLEMENTS.FAMILY];

  const isPremium = !!(premium || family);
  const tier = family ? 'family' : premium ? 'premium' : 'free';
  const expirationDate =
    family?.expirationDate ?? premium?.expirationDate ?? null;

  useSubscriptionStore.getState().setSubscription({
    isPremium,
    tier,
    expirationDate,
  });

  return { isPremium, tier, expirationDate };
}

export const subscriptionApi = {
  async getCustomerInfo() {
    const info = await Purchases.getCustomerInfo();
    return syncSubscriptionFromCustomerInfo(info);
  },

  async getOfferings() {
    const offerings = await Purchases.getOfferings();
    return offerings.current;
  },

  async purchasePackage(packageIdentifier: string) {
    const offerings = await Purchases.getOfferings();
    const pkg = offerings.current?.availablePackages.find(
      (p) => p.identifier === packageIdentifier
    );
    if (!pkg) throw new Error('Package not found');
    const { customerInfo } = await Purchases.purchasePackage(pkg);
    return syncSubscriptionFromCustomerInfo(customerInfo);
  },

  async restorePurchases() {
    const info = await Purchases.restorePurchases();
    return syncSubscriptionFromCustomerInfo(info);
  },
};

export function usePremiumGate() {
  const { isPremium, tier, isLoading } = useSubscriptionStore();
  return {
    isPremium,
    tier,
    isLoading,
    canAccess: (requiresPremium: boolean) => !requiresPremium || isPremium,
  };
}
