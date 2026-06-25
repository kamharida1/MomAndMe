import { useEffect } from 'react';
import { useAuthStore } from '@/core/stores';
import { authApi } from '@/features/auth/api/auth-api';

export function useAuthListener() {
  const { setSession, setProfile, setLoading, reset } = useAuthStore();

  useEffect(() => {
    authApi.getSession().then(async (session) => {
      setSession(session);
      if (session?.user) {
        const profile = await authApi.getProfile(session.user.id);
        setProfile(profile);
      }
      setLoading(false);
    });

    const { data: subscription } = authApi.onAuthStateChange(async (_event, session) => {
      setSession(session);
      if (session?.user) {
        const profile = await authApi.getProfile(session.user.id);
        setProfile(profile);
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
