import '../global.css';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import { useTheme } from '@/core/hooks/useTheme';
import { AppProviders } from '@/core/providers/AppProviders';
import { GlobalOfflineBanner } from '@/core/components/system-ui';

export default function RootLayout() {
  const { isDark, colors } = useTheme();

  return (
    <AppProviders>
      <View style={{ flex: 1 }}>
        <StatusBar style={isDark ? 'light' : 'dark'} />
        <GlobalOfflineBanner />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="(auth)" />
          <Stack.Screen name="(onboarding)" />
          <Stack.Screen name="(app)" />
          <Stack.Screen name="(system)" />
          <Stack.Screen name="+not-found" />
        </Stack>
      </View>
    </AppProviders>
  );
}
