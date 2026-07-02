import { useColorScheme, Platform } from 'react-native';
import { useAppStore } from '@/core/stores';
import { getTypography } from '@/core/theme/typography';
import { palette, radii, shadows, fontFamily } from '@/core/theme/tokens';

export function useTheme() {
  const systemScheme = useColorScheme();
  const themePreference = useAppStore((s) => s.theme);

  const resolvedTheme =
    themePreference === 'system' ? (systemScheme ?? 'light') : themePreference;

  const isDark = resolvedTheme === 'dark';
  const d = palette.dark;

  const colors = {
    background: isDark ? d.page : palette.page,
    surface: isDark ? d.surface : palette.surface,
    surfaceElevated: isDark ? d.surfaceRaised : palette.white,
    surfaceMuted: isDark ? d.surfaceMuted : palette.surfaceMuted,
    text: isDark ? d.ink : palette.ink,
    textSecondary: isDark ? d.inkSecondary : palette.inkSecondary,
    textMuted: isDark ? d.inkMuted : palette.inkMuted,
    textInverse: palette.inkInverse,
    headerSubtitle: isDark ? d.inkMuted : '#CCCCCC',

    header: isDark ? d.header : palette.header,
    headerElevated: isDark ? d.headerElevated : palette.headerElevated,

    border: isDark ? d.border : palette.border,
    borderStrong: isDark ? d.borderStrong : palette.borderStrong,
    divider: palette.divider,

    cta: palette.cta,
    ctaPressed: palette.ctaPressed,
    ctaText: palette.ctaText,
    accent: isDark ? d.accent : palette.accent,
    accentDark: palette.accentDark,
    link: isDark ? d.link : palette.link,

    brand: isDark ? d.brand : palette.brand,
    brandDark: palette.brandDark,
    brandLight: isDark ? d.brandSurface : palette.brandSurface,

    // Legacy aliases used across screens
    sage: palette.success,
    sageLight: palette.successSurface,

    error: palette.error,
    errorSurface: palette.errorSurface,
    warning: palette.warning,
    warningSurface: palette.warningSurface,
    success: palette.success,
    successSurface: palette.successSurface,
  };

  const typography = getTypography(isDark);

  return {
    isDark,
    resolvedTheme,
    themePreference,
    colors,
    typography,
    radii,
    shadows,
    fonts: fontFamily,
  };
}

export type AppTheme = ReturnType<typeof useTheme>;

/** Amazon-style card shadow — use on elevated surfaces */
export function useCardStyle(elevated = false) {
  const { colors, shadows: shadowTokens, radii: radius } = useTheme();
  return {
    backgroundColor: colors.surface,
    borderWidth: Platform.OS === 'android' ? 1 : 0,
    borderColor: colors.border,
    borderRadius: radius.md,
    ...(elevated ? shadowTokens.raised : shadowTokens.card),
  };
}
