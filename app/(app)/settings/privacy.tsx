import { Alert, Linking, ScrollView, View } from 'react-native';
import { router } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  AppHeader,
  BodyText,
  Button,
  ErrorState,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { ToggleRow } from '@/shared/components/ui/onboarding';
import { useAuthStore } from '@/core/stores';
import { usePremiumGate } from '@/features/subscription/api/subscription-api';
import { usePrivacyStore } from '@/features/settings/stores/privacy-store';
import { SettingsSection } from '@/features/settings/components/settings-components';

export default function PrivacySettingsScreen() {
  const { colors } = useTheme();
  const profile = useAuthStore((s) => s.profile);
  const user = useAuthStore((s) => s.user);
  const { isPremium } = usePremiumGate();
  const { analyticsOptOut, exportStatus, setAnalyticsOptOut, setExportStatus } = usePrivacyStore();

  const handleExport = async () => {
    setExportStatus('pending');
    try {
      await new Promise((r) => setTimeout(r, 1200));
      const payload = {
        profile,
        email: user?.email,
        exportedAt: new Date().toISOString(),
      };
      Alert.alert(
        'Export ready',
        `Your data export (${JSON.stringify(payload).length} bytes) is ready. In production this would download a file.`
      );
      setExportStatus('idle');
    } catch {
      setExportStatus('failed');
    }
  };

  const handleDelete = () => {
    if (isPremium) {
      Alert.alert(
        'Active subscription',
        'Cancel your subscription before deleting your account.',
        [{ text: 'Manage subscription', onPress: () => router.push('/(app)/subscription' as never) }]
      );
      return;
    }
    Alert.alert('Delete account?', 'This permanently removes your profile and all child data.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => Alert.alert('Account deleted', 'Your account would be deleted in production.'),
      },
    ]);
  };

  if (exportStatus === 'failed') {
    return (
      <AnimatedScreen ambient={false}>
        <AppHeader title="Privacy & data" showBack />
        <ErrorState
          title="Export failed"
          message="Could not prepare your data export. Try again."
          actionLabel="Retry"
          onAction={() => {
            setExportStatus('idle');
            void handleExport();
          }}
        />
      </AnimatedScreen>
    );
  }

  return (
    <AnimatedScreen ambient={false}>
      <AppHeader title="Privacy & data" showBack subtitle="Your information" />
      <ScrollView style={{ backgroundColor: colors.background }}>
        <AnimatedScreenBody className="pt-4 pb-8">
          <SettingsSection title="Your data">
            <View style={{ padding: 16, borderBottomWidth: 1, borderBottomColor: colors.border }}>
              <BodyText muted style={{ marginBottom: 12 }}>
                Download a copy of your profile and activity data.
              </BodyText>
              <Button
                title={exportStatus === 'pending' ? 'Preparing export…' : 'Export my data'}
                fullWidth
                loading={exportStatus === 'pending'}
                onPress={() => void handleExport()}
              />
            </View>
            <View style={{ padding: 16 }}>
              <ToggleRow
                label="Analytics opt-out"
                description="Stop sharing anonymous usage analytics"
                value={analyticsOptOut}
                onValueChange={setAnalyticsOptOut}
              />
            </View>
          </SettingsSection>

          <SettingsSection title="Legal">
            <View style={{ padding: 16, gap: 12 }}>
              <Button
                title="Privacy policy"
                variant="outline"
                fullWidth
                onPress={() => void Linking.openURL('https://mamaandme.app/privacy')}
              />
              <Button
                title="Terms of service"
                variant="outline"
                fullWidth
                onPress={() => void Linking.openURL('https://mamaandme.app/terms')}
              />
            </View>
          </SettingsSection>

          <SettingsSection title="Danger zone">
            <View style={{ padding: 16 }}>
              <BodyText muted style={{ marginBottom: 12 }}>
                Permanently delete your account and all associated data.
              </BodyText>
              <Button title="Delete account" variant="ghost" fullWidth onPress={handleDelete} />
            </View>
          </SettingsSection>
        </AnimatedScreenBody>
      </ScrollView>
    </AnimatedScreen>
  );
}
