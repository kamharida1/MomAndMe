import { Stack } from 'expo-router';
import { useTheme } from '@/core/hooks/useTheme';

export default function OnboardingLayout() {
  const { colors } = useTheme();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="mother-profile" />
      <Stack.Screen name="add-child" />
      <Stack.Screen name="preferences" />
      <Stack.Screen name="permissions" />
    </Stack>
  );
}
