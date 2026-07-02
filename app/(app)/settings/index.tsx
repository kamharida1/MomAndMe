import { useEffect, useState } from 'react';
import { ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  ErrorState,
  LoadingSkeleton,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { useAppStore, useAuthStore } from '@/core/stores';
import { useAuth } from '@/features/auth/hooks/useAuth';
import { authApi } from '@/features/auth/api/auth-api';
import { usePremiumGate } from '@/features/subscription/api/subscription-api';
import {
  ProfileAvatar,
  SettingsRow,
  SettingsSection,
} from '@/features/settings/components/settings-components';

export default function SettingsHubScreen() {
  const { colors } = useTheme();
  const { signOut, profile, user } = useAuth();
  const setProfile = useAuthStore((s) => s.setProfile);
  const theme = useAppStore((s) => s.theme);
  const { isPremium } = usePremiumGate();
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>('loading');

  useEffect(() => {
    const load = async () => {
      if (!user?.id) {
        setStatus('loaded');
        return;
      }
      try {
        if (user?.id && !profile) {
          const loaded = await authApi.getProfile(user.id);
          if (loaded) setProfile(loaded);
        }
        setStatus('loaded');
      } catch {
        setStatus('error');
      }
    };
    void load();
  }, [user?.id, profile, setProfile]);

  if (status === 'loading') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Settings" showBack />
        <LoadingSkeleton message="Loading settings…" />
      </AnimatedScreen>
    );
  }

  if (status === 'error') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Settings" showBack />
        <ErrorState
          title="Could not load profile"
          message="Check your connection and try again."
          actionLabel="Retry"
          onAction={() => {
            setStatus('loading');
            if (!user?.id) {
              setStatus('loaded');
              return;
            }
            void authApi
              .getProfile(user.id)
              .then((loaded) => {
                if (loaded) setProfile(loaded);
                setStatus('loaded');
              })
              .catch(() => setStatus('error'));
          }}
        />
      </AnimatedScreen>
    );
  }

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Settings" showBack subtitle="Account & preferences" />
      <ScrollView style={{ backgroundColor: colors.background }}>
        <AnimatedScreenBody className="pt-4 pb-8">
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 24 }}>
            <ProfileAvatar name={profile?.full_name ?? 'You'} uri={profile?.avatar_url ?? null} />
            <View style={{ flex: 1 }}>
              <BodyText semibold>{profile?.full_name ?? 'Your profile'}</BodyText>
              <BodyText muted>{profile?.email ?? user?.email}</BodyText>
              {isPremium ? <BodyText muted>Premium member</BodyText> : null}
            </View>
          </View>

          <SettingsSection title="Account">
            <SettingsRow
              emoji="👤"
              label="Edit profile"
              value="Name, delivery date, photo"
              onPress={() => router.push('/(app)/settings/profile' as never)}
            />
            <SettingsRow
              emoji="⭐"
              label="Manage subscription"
              value={isPremium ? 'Premium active' : 'Free plan'}
              onPress={() => router.push('/(app)/subscription' as never)}
              isLast
            />
          </SettingsSection>

          <SettingsSection title="Preferences">
            <SettingsRow
              emoji="🎨"
              label="Appearance"
              value={theme.charAt(0).toUpperCase() + theme.slice(1)}
              onPress={() => router.push('/(app)/settings/appearance' as never)}
            />
            <SettingsRow
              emoji="🔔"
              label="Notifications"
              value="Reminders & quiet hours"
              onPress={() => router.push('/(app)/settings/notifications' as never)}
            />
            <SettingsRow
              emoji="🔒"
              label="Privacy & data"
              value="Export, analytics, delete"
              onPress={() => router.push('/(app)/settings/privacy' as never)}
              isLast={!isPremium}
            />
            {isPremium ? (
              <SettingsRow
                emoji="🧠"
                label="Coach memory"
                value="Review saved facts"
                onPress={() => router.push('/(app)/settings/coach-memory' as never)}
                isLast
              />
            ) : null}
          </SettingsSection>

          <SettingsSection title="Support">
            <SettingsRow
              emoji="❓"
              label="Help & FAQ"
              value="Search articles, send feedback"
              onPress={() => router.push('/(app)/settings/help' as never)}
              isLast
            />
          </SettingsSection>

          <SettingsSection title="Session">
            <SettingsRow
              emoji="🚪"
              label="Sign out"
              destructive
              showChevron={false}
              onPress={async () => {
                await signOut();
                router.replace('/(auth)/welcome');
              }}
              isLast
            />
          </SettingsSection>
        </AnimatedScreenBody>
      </ScrollView>
    </AnimatedScreen>
  );
}
