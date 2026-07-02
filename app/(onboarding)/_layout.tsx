import { Stack } from 'expo-router';
import { useTheme } from '@/core/hooks/useTheme';
import { OnboardingNavigationGate } from '@/navigation/NavigationGate';

export default function OnboardingLayout() {
  const { colors } = useTheme();
  return (
    <OnboardingNavigationGate>
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="mother-profile" />
      <Stack.Screen name="add-child" />
      <Stack.Screen name="preferences" />
      <Stack.Screen name="permissions" />
    </Stack>
    </OnboardingNavigationGate>
  );
}
