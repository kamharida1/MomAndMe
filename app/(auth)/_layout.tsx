import { Stack } from 'expo-router';
import { useTheme } from '@/core/hooks/useTheme';
import { AuthNavigationGate } from '@/navigation/NavigationGate';

export default function AuthLayout() {
  const { colors } = useTheme();

  return (
    <AuthNavigationGate>
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen name="welcome" />
      <Stack.Screen name="sign-in" />
      <Stack.Screen name="sign-up" />
      <Stack.Screen name="forgot-password" />
      <Stack.Screen name="verify-email" />
      <Stack.Screen name="reset-password" />
    </Stack>
    </AuthNavigationGate>
  );
}
