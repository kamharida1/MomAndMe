import { Platform } from 'react-native';
import { env, SUBSCRIPTION_ENTITLEMENTS } from '@/core/config';
import { shouldGrantPremiumAccess } from '@/core/config/super-admin';
import { devWarn } from '@/core/lib/dev-log';
import { isExpoGo } from '@/core/lib/runtime';
import { useAuthStore, useSubscriptionStore } from '@/core/stores';
import {
  canAccessPremiumContent,
  isPremiumContentLocked,
} from '@/features/subscription/lib/premium-access';

type CustomerInfo = import('react-native-purchases').CustomerInfo;

let revenueCatConfigured = false;

export async function initializeRevenueCat(userId?: string) {
  if (isExpoGo) {
    devWarn('[RevenueCat] Subscriptions are unavailable in Expo Go');
    useSubscriptionStore.getState().setLoading(false);
    return;
  }

  const Purchases = (await import('react-native-purchases')).default;
  const { LOG_LEVEL } = await import('react-native-purchases');

  if (__DEV__) {
    Purchases.setLogLevel(LOG_LEVEL.DEBUG);
  }

  const apiKey =
    Platform.OS === 'ios' ? env.revenueCatIosKey : env.revenueCatAndroidKey;

  if (!apiKey) {
    devWarn('[RevenueCat] API key not configured');
    useSubscriptionStore.getState().setLoading(false);
    return;
  }

  if (!revenueCatConfigured) {
    Purchases.configure({ apiKey, appUserID: userId });
    revenueCatConfigured = true;
  } else if (userId) {
    await Purchases.logIn(userId);
  }
}

export async function logoutRevenueCat() {
  if (isExpoGo || !revenueCatConfigured) return;

  try {
    const Purchases = (await import('react-native-purchases')).default;
    await Purchases.logOut();
    revenueCatConfigured = false;
  } catch (error) {
    devWarn('[RevenueCat] Logout failed', error);
  }
}

export async function addRevenueCatCustomerInfoListener(): Promise<() => void> {
  if (isExpoGo) return () => undefined;

  const Purchases = (await import('react-native-purchases')).default;
  const listener = (info: CustomerInfo) => {
    syncSubscriptionFromCustomerInfo(info);
  };

  Purchases.addCustomerInfoUpdateListener(listener);

  return () => {
    const purchases = Purchases as typeof Purchases & {
      removeCustomerInfoUpdateListener?: (listener: (info: CustomerInfo) => void) => void;
    };
    purchases.removeCustomerInfoUpdateListener?.(listener);
  };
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

  const profile = useAuthStore.getState().profile;
  if (shouldGrantPremiumAccess(profile)) {
    useSubscriptionStore.getState().setSubscription({
      isPremium: true,
      tier: profile?.subscription_tier === 'family' ? 'family' : 'premium',
      expirationDate: null,
    });
  }

  const resolved = useSubscriptionStore.getState();
  return {
    isPremium: resolved.isPremium,
    tier: resolved.tier,
    expirationDate: resolved.expirationDate,
  };
}

const expoGoSubscriptionApi = {
  async getCustomerInfo() {
    const profile = useAuthStore.getState().profile;
    if (shouldGrantPremiumAccess(profile)) {
      const tier = profile?.subscription_tier === 'family' ? ('family' as const) : ('premium' as const);
      useSubscriptionStore.getState().setSubscription({
        isPremium: true,
        tier,
        expirationDate: null,
      });
      return {
        isPremium: true,
        tier,
        expirationDate: null,
      };
    }

    useSubscriptionStore.getState().setLoading(false);
    return { isPremium: false, tier: 'free' as const, expirationDate: null };
  },
  async getOfferings() {
    return null;
  },
  async purchasePackage(_packageIdentifier: string) {
    throw new Error('Subscriptions are unavailable in Expo Go. Use a development build.');
  },
  async restorePurchases() {
    return { isPremium: false, tier: 'free' as const, expirationDate: null };
  },
};

async function getNativeSubscriptionApi() {
  const Purchases = (await import('react-native-purchases')).default;

  return {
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
}

export const subscriptionApi = {
  async getCustomerInfo() {
    if (isExpoGo) return expoGoSubscriptionApi.getCustomerInfo();
    return (await getNativeSubscriptionApi()).getCustomerInfo();
  },

  async getOfferings() {
    if (isExpoGo) return expoGoSubscriptionApi.getOfferings();
    return (await getNativeSubscriptionApi()).getOfferings();
  },

  async purchasePackage(packageIdentifier: string) {
    if (isExpoGo) return expoGoSubscriptionApi.purchasePackage(packageIdentifier);
    return (await getNativeSubscriptionApi()).purchasePackage(packageIdentifier);
  },

  async restorePurchases() {
    if (isExpoGo) return expoGoSubscriptionApi.restorePurchases();
    return (await getNativeSubscriptionApi()).restorePurchases();
  },
};

export function usePremiumGate() {
  const { isPremium, tier, isLoading } = useSubscriptionStore();
  return {
    isPremium,
    tier,
    isLoading,
    canAccess: (requiresPremium: boolean) =>
      canAccessPremiumContent(requiresPremium, isLoading, isPremium),
    isLocked: (requiresPremium: boolean) =>
      isPremiumContentLocked(requiresPremium, isLoading, isPremium),
  };
}
