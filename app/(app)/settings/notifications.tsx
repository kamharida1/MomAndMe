import { useEffect, useState } from 'react';
import { Alert, Linking, Platform, ScrollView, View } from 'react-native';
import * as Notifications from 'expo-notifications';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Button,
  ErrorState,
  LoadingSkeleton,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { useAppStore } from '@/core/stores';
import { ToggleRow } from '@/shared/components/ui/onboarding';
import { SettingsSection } from '@/features/settings/components/settings-components';
import {
  NOTIFICATION_TYPE_LABELS,
  useNotificationPrefsStore,
  type NotificationType,
} from '@/features/settings/stores/notification-prefs-store';
import { QUIET_HOUR_PRESETS } from '@/features/settings/components/settings-extra-components';

export default function NotificationPreferencesScreen() {
  const { colors } = useTheme();
  const notificationsOptIn = useAppStore((s) => s.notificationsOptIn);
  const setNotificationsOptIn = useAppStore((s) => s.setNotificationsOptIn);
  const {
    enabled,
    quietHoursEnabled,
    quietHoursStart,
    quietHoursEnd,
    syncStatus,
    setTypeEnabled,
    setQuietHours,
  } = useNotificationPrefsStore();
  const [permStatus, setPermStatus] = useState<'loading' | 'granted' | 'denied'>('loading');

  useEffect(() => {
    void Notifications.getPermissionsAsync().then(({ status }) => {
      setPermStatus(status === 'granted' ? 'granted' : 'denied');
    });
  }, []);

  const openSystemSettings = () => {
    void Linking.openSettings();
  };

  if (permStatus === 'loading') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Notifications" showBack />
        <LoadingSkeleton message="Checking notification access…" />
      </AnimatedScreen>
    );
  }

  if (permStatus === 'denied') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Notifications" showBack />
        <ErrorState
          title="Notifications disabled"
          message="Enable notifications in your device settings to receive reminders and tips."
          actionLabel="Open Settings"
          onAction={openSystemSettings}
        />
      </AnimatedScreen>
    );
  }

  const types = Object.keys(NOTIFICATION_TYPE_LABELS) as NotificationType[];

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader
        title="Notifications"
        showBack
        subtitle={syncStatus === 'saving' ? 'Saving…' : 'Synced'}
      />
      <ScrollView style={{ backgroundColor: colors.background }}>
        <AnimatedScreenBody className="pt-4 pb-8">
          <SettingsSection title="Push notifications">
            <View style={{ padding: 16 }}>
              <ToggleRow
                label="Allow push notifications"
                description="Matches your onboarding choice. Turn off to stop all push delivery."
                value={notificationsOptIn}
                onValueChange={setNotificationsOptIn}
              />
            </View>
          </SettingsSection>

          <SettingsSection title="Notification types">
            {types.map((type, index) => (
              <View
                key={type}
                style={{
                  paddingHorizontal: 16,
                  paddingVertical: 12,
                  borderBottomWidth: index === types.length - 1 ? 0 : 1,
                  borderBottomColor: colors.border,
                }}
              >
                <ToggleRow
                  label={NOTIFICATION_TYPE_LABELS[type].label}
                  description={NOTIFICATION_TYPE_LABELS[type].description}
                  value={notificationsOptIn && enabled[type]}
                  onValueChange={(v) => {
                    if (v && !notificationsOptIn) setNotificationsOptIn(true);
                    setTypeEnabled(type, v);
                  }}
                />
              </View>
            ))}
          </SettingsSection>

          <SettingsSection title="Quiet hours">
            <View style={{ padding: 16 }}>
              <ToggleRow
                label="Enable quiet hours"
                description={`Pause notifications ${quietHoursStart} – ${quietHoursEnd}`}
                value={quietHoursEnabled}
                onValueChange={(v) => setQuietHours(v)}
              />
              {quietHoursEnabled ? (
                <View style={{ marginTop: 12, gap: 8 }}>
                  <BodyText semibold>Presets</BodyText>
                  {QUIET_HOUR_PRESETS.map((preset) => (
                    <Button
                      key={preset.label}
                      title={preset.label}
                      size="sm"
                      variant={
                        quietHoursStart === preset.start && quietHoursEnd === preset.end
                          ? 'primary'
                          : 'outline'
                      }
                      onPress={() => setQuietHours(true, preset.start, preset.end)}
                    />
                  ))}
                </View>
              ) : null}
            </View>
          </SettingsSection>

          {Platform.OS === 'ios' ? (
            <Button title="Open iOS notification settings" variant="ghost" fullWidth onPress={openSystemSettings} />
          ) : null}
        </AnimatedScreenBody>
      </ScrollView>
    </AnimatedScreen>
  );
}
