import { useColorScheme } from 'react-native';
import { useAppStore } from '@/core/stores';

export function useTheme() {
  const systemScheme = useColorScheme();
  const themePreference = useAppStore((s) => s.theme);

  const resolvedTheme =
    themePreference === 'system' ? (systemScheme ?? 'light') : themePreference;

  const isDark = resolvedTheme === 'dark';

  const colors = {
    background: isDark ? '#1A1215' : '#FFFBFC',
    surface: isDark ? '#2A1F23' : '#FFFFFF',
    surfaceElevated: isDark ? '#35282D' : '#FFF5F7',
    text: isDark ? '#FFF5F7' : '#2A1F23',
    textSecondary: isDark ? '#C4B0B6' : '#6B5A60',
    textMuted: isDark ? '#8A757C' : '#9A8A90',
    brand: '#E86B8A',
    brandLight: isDark ? '#4A2A35' : '#FFE8ED',
    sage: '#5C8A5C',
    sageLight: isDark ? '#2A3D2A' : '#E8EFE8',
    border: isDark ? '#3D2F35' : '#F0E4E8',
    error: '#E53E3E',
    warning: '#D69E2E',
    success: '#38A169',
  };

  return { isDark, resolvedTheme, colors, themePreference };
}
