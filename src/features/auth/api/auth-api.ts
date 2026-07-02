import { supabase } from '@/core/lib/supabase';
import { useSubscriptionStore } from '@/core/stores';
import { pushApi } from '@/features/notifications/api/push-api';
import type { Profile } from '@/core/types/database';
import { getAuthRedirectUrl } from '@/features/auth/utils/auth-linking';
import { buildUserPreferencesMetadata } from '@/features/onboarding/lib/user-preferences';

export const PROFILE_USER_UPDATABLE_FIELDS = [
  'full_name',
  'avatar_url',
  'due_date',
  'delivery_date',
  'timezone',
  'locale',
] as const;

export type ProfileUserUpdate = Partial<
  Pick<Profile, (typeof PROFILE_USER_UPDATABLE_FIELDS)[number]>
>;

function pickProfileUserUpdates(updates: ProfileUserUpdate): ProfileUserUpdate {
  const picked: ProfileUserUpdate = {};

  for (const key of PROFILE_USER_UPDATABLE_FIELDS) {
    if (key in updates && updates[key] !== undefined) {
      picked[key] = updates[key] as never;
    }
  }

  return picked;
}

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

export const authApi = {
  async signUp({ email, password, fullName }: SignUpInput) {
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
    const data = await signInWithPassword(input);
    if (data.user) {
      await loadProfile(data.user.id);
    }
    return data;
  },

  async signOut() {
    const userId = (await supabase.auth.getUser()).data.user?.id;
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    if (userId) {
      await pushApi.unregisterPushTokens(userId).catch(() => undefined);
    }
    useSubscriptionStore.getState().reset();
  },

  async resetPassword(email: string) {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: getAuthRedirectUrl('reset-password'),
    });
    if (error) throw error;
  },

  async resendVerificationEmail(email: string) {
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email,
    });
    if (error) throw error;
  },

  async updatePassword(password: string) {
    const { error } = await supabase.auth.updateUser({ password });
    if (error) throw error;
  },

  async refreshSession() {
    const { data, error } = await supabase.auth.refreshSession();
    if (error) throw error;
    return data.session;
  },

  async setSessionFromTokens(accessToken: string, refreshToken: string) {
    const { data, error } = await supabase.auth.setSession({
      access_token: accessToken,
      refresh_token: refreshToken,
    });
    if (error) throw error;
    return data;
  },

  async getSession() {
    const { data, error } = await supabase.auth.getSession();
    if (error) throw error;
    return data.session;
  },

  async getProfile(userId: string): Promise<Profile | null> {
    return fetchProfile(userId);
  },

  async updateProfile(userId: string, updates: ProfileUserUpdate) {
    const session = await supabase.auth.getSession();
    if (session.data.session?.user?.id !== userId) {
      throw new Error('Cannot update another user profile');
    }

    const safeUpdates = pickProfileUserUpdates(updates);
    if (Object.keys(safeUpdates).length === 0) {
      throw new Error('No valid profile fields to update');
    }

    const { data, error } = await supabase
      .from('profiles')
      .update({ ...safeUpdates, updated_at: new Date().toISOString() })
      .eq('id', userId)
      .select()
      .single();
    if (error) throw error;
    const profile = data as Profile;
    applySuperAdminSubscription(profile);
    return profile;
  },

  async saveUserPreferences(
    userId: string,
    preferences: { goals: string[]; notificationsOptIn: boolean }
  ) {
    const session = await supabase.auth.getSession();
    if (session.data.session?.user?.id !== userId) {
      throw new Error('Cannot update preferences for another user');
    }

    const { error } = await supabase.auth.updateUser({
      data: buildUserPreferencesMetadata(preferences.goals, preferences.notificationsOptIn),
    });
    if (error) throw error;
  },

  async completeOnboarding(userId: string) {
    const session = await supabase.auth.getSession();
    if (session.data.session?.user?.id !== userId) {
      throw new Error('Cannot complete onboarding for another user');
    }

    const { data, error } = await supabase.rpc('complete_user_onboarding');
    if (error) throw error;
    const profile = data as Profile;
    applySuperAdminSubscription(profile);
    return profile;
  },

  onAuthStateChange(callback: Parameters<typeof supabase.auth.onAuthStateChange>[0]) {
    return supabase.auth.onAuthStateChange(callback);
  },
};
