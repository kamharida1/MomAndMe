import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type { Session, User } from '@supabase/supabase-js';
import type { Profile, Child } from '@/core/types/database';
import { RESOURCE_LIMITS } from '@/core/limits';
import { trimOldest } from '@/shared/utils/bounded-collection';

const zustandStorage = createJSONStorage(() => AsyncStorage);

interface AuthState {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  setSession: (session: Session | null) => void;
  setProfile: (profile: Profile | null) => void;
  setLoading: (loading: boolean) => void;
  reset: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      session: null,
      user: null,
      profile: null,
      isLoading: true,
      isAuthenticated: false,
      setSession: (session) =>
        set({
          session,
          user: session?.user ?? null,
          isAuthenticated: !!session,
        }),
      setProfile: (profile) => set({ profile }),
      setLoading: (isLoading) => set({ isLoading }),
      reset: () =>
        set({
          session: null,
          user: null,
          profile: null,
          isAuthenticated: false,
          isLoading: false,
        }),
    }),
    {
      name: 'mama-me-auth',
      storage: zustandStorage,
      partialize: () => ({}),
    }
  )
);

interface AppState {
  activeChildId: string | null;
  children: Child[];
  theme: 'light' | 'dark' | 'system';
  hasCompletedOnboarding: boolean;
  onboardingGoals: string[];
  notificationsOptIn: boolean;
  setActiveChildId: (id: string | null) => void;
  setChildren: (children: Child[]) => void;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  setOnboardingComplete: (complete: boolean) => void;
  setOnboardingGoals: (goals: string[]) => void;
  setNotificationsOptIn: (optIn: boolean) => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      activeChildId: null,
      children: [],
      theme: 'system',
      hasCompletedOnboarding: false,
      onboardingGoals: [],
      notificationsOptIn: true,
      setActiveChildId: (activeChildId) => set({ activeChildId }),
      setChildren: (children) => set({ children }),
      setTheme: (theme) => set({ theme }),
      setOnboardingComplete: (hasCompletedOnboarding) => set({ hasCompletedOnboarding }),
      setOnboardingGoals: (onboardingGoals) => set({ onboardingGoals }),
      setNotificationsOptIn: (notificationsOptIn) => set({ notificationsOptIn }),
    }),
    {
      name: 'mama-me-app',
      storage: zustandStorage,
    }
  )
);

interface SubscriptionState {
  isPremium: boolean;
  tier: 'free' | 'premium' | 'family';
  expirationDate: string | null;
  isLoading: boolean;
  setSubscription: (data: {
    isPremium: boolean;
    tier: 'free' | 'premium' | 'family';
    expirationDate: string | null;
  }) => void;
  setLoading: (loading: boolean) => void;
  reset: () => void;
}

export const useSubscriptionStore = create<SubscriptionState>()((set) => ({
  isPremium: false,
  tier: 'free',
  expirationDate: null,
  isLoading: true,
  setSubscription: ({ isPremium, tier, expirationDate }) =>
    set({ isPremium, tier, expirationDate, isLoading: false }),
  setLoading: (isLoading) => set({ isLoading }),
  reset: () =>
    set({
      isPremium: false,
      tier: 'free',
      expirationDate: null,
      isLoading: false,
    }),
}));

interface OfflineQueueItem {
  id: string;
  type: string;
  payload: Record<string, unknown>;
  createdAt: string;
  retries: number;
}

interface OfflineState {
  queue: OfflineQueueItem[];
  lastSyncAt: string | null;
  enqueue: (item: Omit<OfflineQueueItem, 'id' | 'createdAt' | 'retries'>) => void;
  dequeue: (id: string) => void;
  incrementRetries: (id: string) => void;
  setLastSync: (date: string) => void;
  clearQueue: () => void;
}

export const useOfflineStore = create<OfflineState>()(
  persist(
    (set, get) => ({
      queue: [],
      lastSyncAt: null,
      enqueue: (item) => {
        const next = [
          ...get().queue,
          {
            ...item,
            id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
            createdAt: new Date().toISOString(),
            retries: 0,
          },
        ];
        set({ queue: trimOldest(next, RESOURCE_LIMITS.OFFLINE_QUEUE_MAX) });
      },
      dequeue: (id) => set({ queue: get().queue.filter((q) => q.id !== id) }),
      incrementRetries: (id) =>
        set({
          queue: get().queue.map((q) => (q.id === id ? { ...q, retries: q.retries + 1 } : q)),
        }),
      setLastSync: (lastSyncAt) => set({ lastSyncAt }),
      clearQueue: () => set({ queue: [] }),
    }),
    {
      name: 'mama-me-offline',
      storage: zustandStorage,
    }
  )
);
