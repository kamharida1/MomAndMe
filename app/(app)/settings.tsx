import { View, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { ScreenContainer, Heading, BodyText, Card, Button } from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { useAppStore } from '@/core/stores';
import { useAuth } from '@/features/auth/hooks/useAuth';

export default function SettingsScreen() {
  const { colors } = useTheme();
  const { theme, setTheme } = useAppStore();
  const { signOut, profile } = useAuth();

  const themes = ['light', 'dark', 'system'] as const;

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: colors.background }}>
      <ScrollView>
        <ScreenContainer>
          <Heading className="pt-4 mb-6">Settings</Heading>

          <BodyText className="font-semibold mb-3" style={{ color: colors.text }}>Appearance</BodyText>
          <View className="flex-row gap-2 mb-6">
            {themes.map((t) => (
              <Button
                key={t}
                title={t.charAt(0).toUpperCase() + t.slice(1)}
                size="sm"
                variant={theme === t ? 'primary' : 'outline'}
                onPress={() => setTheme(t)}
              />
            ))}
          </View>

          <Card className="mb-4">
            <BodyText className="font-semibold" style={{ color: colors.text }}>{profile?.full_name ?? 'Your profile'}</BodyText>
            <BodyText muted className="text-sm">{profile?.email}</BodyText>
          </Card>

          <Button title="Manage Subscription" variant="outline" fullWidth className="mb-3" onPress={() => router.push('/(app)/paywall')} />
          <Button title="Sign Out" variant="ghost" fullWidth onPress={async () => { await signOut(); router.replace('/(auth)/welcome'); }} />
        </ScreenContainer>
      </ScrollView>
    </SafeAreaView>
  );
}
