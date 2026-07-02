import { useEffect } from 'react';
import { router } from 'expo-router';
import { useAuthStore, useSubscriptionStore } from '@/core/stores';
import { authApi } from '@/features/auth/api/auth-api';
import { shouldGrantPremiumAccess } from '@/core/config/super-admin';
import { setErrorMonitoringUser } from '@/core/lib/error-monitoring';
import { hydrateUserPreferences } from '@/features/onboarding/lib/user-preferences';

function syncSuperAdminEntitlements(profile: Awaited<ReturnType<typeof authApi.getProfile>>) {
  if (shouldGrantPremiumAccess(profile)) {
    useSubscriptionStore.getState().setSubscription({
      isPremium: true,
      tier: profile?.subscription_tier === 'family' ? 'family' : 'premium',
      expirationDate: null,
    });
  }
}

function syncObservabilityUser(profile: Awaited<ReturnType<typeof authApi.getProfile>> | null) {
  if (profile?.id) {
    setErrorMonitoringUser({ id: profile.id, email: profile.email });
  } else {
    setErrorMonitoringUser(null);
  }
}

export function useAuthListener() {
  const { setSession, setProfile, setLoading, reset } = useAuthStore();

  useEffect(() => {
    authApi.getSession().then(async (session) => {
      setSession(session);
      if (session?.user) {
        hydrateUserPreferences(session.user);
        const profile = await authApi.getProfile(session.user.id);
        setProfile(profile);
        syncSuperAdminEntitlements(profile);
        syncObservabilityUser(profile);
      }
      setLoading(false);
    });

    const { data: subscription } = authApi.onAuthStateChange(async (event, session) => {
      setSession(session);
      if (event === 'PASSWORD_RECOVERY') {
        router.push('/(auth)/reset-password' as never);
      }
      if (session?.user) {
        hydrateUserPreferences(session.user);
        const profile = await authApi.getProfile(session.user.id);
        setProfile(profile);
        syncSuperAdminEntitlements(profile);
        syncObservabilityUser(profile);
      } else if (event === 'SIGNED_OUT') {
        setProfile(null);
        syncObservabilityUser(null);
        useSubscriptionStore.getState().reset();
        reset();
        router.replace('/(auth)/welcome');
      }
      setLoading(false);
    });

    return () => {
      subscription.subscription.unsubscribe();
    };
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
    resendVerificationEmail: authApi.resendVerificationEmail,
    updatePassword: authApi.updatePassword,
    refreshSession: authApi.refreshSession,
  };
}
