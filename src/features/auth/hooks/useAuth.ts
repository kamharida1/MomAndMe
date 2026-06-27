import { useEffect } from 'react';
import { useAuthStore, useSubscriptionStore } from '@/core/stores';
import { authApi } from '@/features/auth/api/auth-api';
import { shouldGrantPremiumAccess } from '@/core/config/super-admin';

function syncSuperAdminEntitlements(profile: Awaited<ReturnType<typeof authApi.getProfile>>) {
  if (shouldGrantPremiumAccess(profile)) {
    useSubscriptionStore.getState().setSubscription({
      isPremium: true,
      tier: profile?.subscription_tier === 'family' ? 'family' : 'premium',
      expirationDate: null,
    });
  }
}

export function useAuthListener() {
  const { setSession, setProfile, setLoading, reset } = useAuthStore();

  useEffect(() => {
    authApi.getSession().then(async (session) => {
      setSession(session);
      if (session?.user) {
        const profile = await authApi.getProfile(session.user.id);
        setProfile(profile);
        syncSuperAdminEntitlements(profile);
      }
      setLoading(false);
    });

    const { data: subscription } = authApi.onAuthStateChange(async (_event, session) => {
      setSession(session);
      if (session?.user) {
        const profile = await authApi.getProfile(session.user.id);
        setProfile(profile);
        syncSuperAdminEntitlements(profile);
      } else {
        setProfile(null);
        reset();
      }
      setLoading(false);
    });

    return () => subscription.subscription.unsubscribe();
  }, [setSession, setProfile, setLoading, reset]);
}

export function useAuth() {
  const state = useAuthStore();
  return {
    ...state,
    signIn: authApi.signIn,
    signUp: authApi.signUp,
    signOut: authApi.signOut,
    resetPassword: authApi.resetPassword,
  };
}
