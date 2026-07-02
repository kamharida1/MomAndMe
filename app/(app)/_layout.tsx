import { Stack } from 'expo-router';
import { useTheme } from '@/core/hooks/useTheme';
import { AppNavigationGate } from '@/navigation/NavigationGate';

export default function AppLayout() {
  const { colors } = useTheme();

  return (
    <AppNavigationGate>
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="settings" />
      <Stack.Screen name="child" />
      <Stack.Screen name="challenges" />
      <Stack.Screen name="nutrition" />
      <Stack.Screen name="health" />
      <Stack.Screen name="coach" />
      <Stack.Screen name="community" />
      <Stack.Screen name="notifications" />
      <Stack.Screen name="daily-tasks" />
      <Stack.Screen name="daily-guidance" />
      <Stack.Screen name="gamification" />
      <Stack.Screen name="paywall" options={{ presentation: 'modal' }} />
      <Stack.Screen name="subscription" />
    </Stack>
    </AppNavigationGate>
  );
}
