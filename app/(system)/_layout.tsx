import { Stack } from 'expo-router';
import { useTheme } from '@/core/hooks/useTheme';

export default function SystemLayout() {
  const { colors } = useTheme();
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="force-update" />
      <Stack.Screen name="maintenance" />
    </Stack>
  );
}
