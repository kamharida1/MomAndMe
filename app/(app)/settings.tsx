import { View, ScrollView } from 'react-native';
import { router } from 'expo-router';
import {
  AnimatedScreen,
  AnimatedScreenBody,
  Heading,
  BodyText,
  Card,
  Button,
  MotionView,
  STAGGER_MS,
} from '@/shared/components/ui';
import { useTheme } from '@/core/hooks/useTheme';
import { useAppStore } from '@/core/stores';
import { useAuth } from '@/features/auth/hooks/useAuth';

export default function SettingsScreen() {
  const { colors } = useTheme();
  const { theme, setTheme } = useAppStore();
  const { signOut, profile } = useAuth();

  const themes = ['light', 'dark', 'system'] as const;

  return (
    <AnimatedScreen>
      <ScrollView>
        <AnimatedScreenBody>
          <MotionView delay={0} variant="fadeDown" className="pt-4 mb-6">
            <Heading>Settings</Heading>
          </MotionView>

          <MotionView delay={100}>
            <BodyText className="font-semibold mb-3" style={{ color: colors.text }}>Appearance</BodyText>
          </MotionView>
          <View className="flex-row gap-2 mb-6">
            {themes.map((t, index) => (
              <Button
                key={t}
                title={t.charAt(0).toUpperCase() + t.slice(1)}
                size="sm"
                variant={theme === t ? 'primary' : 'outline'}
                enterDelay={170 + index * STAGGER_MS}
                onPress={() => setTheme(t)}
              />
            ))}
          </View>

          <Card className="mb-4" enterDelay={350}>
            <BodyText className="font-semibold" style={{ color: colors.text }}>{profile?.full_name ?? 'Your profile'}</BodyText>
            <BodyText muted className="text-sm">{profile?.email}</BodyText>
          </Card>

          <Button title="Manage Subscription" variant="outline" fullWidth className="mb-3" enterDelay={420} onPress={() => router.push('/(app)/paywall')} />
          <Button title="Sign Out" variant="ghost" fullWidth enterDelay={490} onPress={async () => { await signOut(); router.replace('/(auth)/welcome'); }} />
        </AnimatedScreenBody>
      </ScrollView>
    </AnimatedScreen>
  );
}
