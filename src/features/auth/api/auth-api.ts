import { supabase } from '@/core/lib/supabase';
import { isSuperAdminEmail } from '@/core/config/super-admin';
import { useSubscriptionStore } from '@/core/stores';
import type { Profile } from '@/core/types/database';

export interface SignUpInput {
  email: string;
  password: string;
  fullName: string;
}

export interface SignInInput {
  email: string;
  password: string;
}

function applySuperAdminSubscription(profile: Profile | null) {
  if (!profile?.is_super_admin) return;
  useSubscriptionStore.getState().setSubscription({
    isPremium: true,
    tier: 'family',
    expirationDate: null,
  });
}

async function ensureSuperAdminAccount(email: string, password: string) {
  const { data, error } = await supabase.functions.invoke('ensure-super-admin', {
    body: { email, password },
  });

  if (error) {
    throw error;
  }

  if (data && typeof data === 'object' && 'error' in data && data.error) {
    throw new Error(String(data.error));
  }
}

async function fetchProfile(userId: string): Promise<Profile | null> {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single();
  if (error && error.code !== 'PGRST116') throw error;
  const profile = data as Profile | null;
  applySuperAdminSubscription(profile);
  return profile;
}

async function loadProfile(userId: string): Promise<Profile | null> {
  return fetchProfile(userId);
}

async function signInWithPassword({ email, password }: SignInInput) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) throw error;
  return data;
}

async function signInWithSuperAdminFallback({ email, password }: SignInInput) {
  try {
    return await signInWithPassword({ email, password });
  } catch (error) {
    if (!isSuperAdminEmail(email)) {
      throw error;
    }

    await ensureSuperAdminAccount(email, password);
    return await signInWithPassword({ email, password });
  }
}

export const authApi = {
  async signUp({ email, password, fullName }: SignUpInput) {
    if (isSuperAdminEmail(email)) {
      await ensureSuperAdminAccount(email, password);
      const data = await signInWithPassword({ email, password });
      if (data.user) {
        await loadProfile(data.user.id);
      }
      return data;
    }

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: { full_name: fullName },
      },
    });
    if (error) throw error;
    return data;
  },

  async signIn(input: SignInInput) {
    const data = await signInWithSuperAdminFallback(input);
    if (data.user) {
      await loadProfile(data.user.id);
    }
    return data;
  },

  async signOut() {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    useSubscriptionStore.getState().reset();
  },

  async resetPassword(email: string) {
    const { error } = await supabase.auth.resetPasswordForEmail(email);
    if (error) throw error;
  },

  async getSession() {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    return data.session;
  },

  async getProfile(userId: string): Promise<Profile | null> {
    return fetchProfile(userId);
  },

  async updateProfile(userId: string, updates: Partial<Profile>) {
    const { data, error } = await supabase
      .from('profiles')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', userId)
      .select()
      .single();
    if (error) throw error;
    const profile = data as Profile;
    applySuperAdminSubscription(profile);
    return profile;
  },

  onAuthStateChange(callback: Parameters<typeof supabase.auth.onAuthStateChange>[0]) {
    return supabase.auth.onAuthStateChange(callback);
  },
};
