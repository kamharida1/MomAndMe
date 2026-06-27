import type { TextStyle } from 'react-native';
import { fontFamily, fontSize, palette } from '@/core/theme/tokens';

export function getTypography(isDark: boolean) {
  const ink = isDark ? palette.dark.ink : palette.ink;
  const inkSecondary = isDark ? palette.dark.inkSecondary : palette.inkSecondary;
  const inkMuted = isDark ? palette.dark.inkMuted : palette.inkMuted;
  const link = isDark ? palette.dark.link : palette.link;

  return {
    display: {
      fontFamily: fontFamily.bold,
      fontSize: fontSize.display,
      lineHeight: 38,
      color: ink,
      letterSpacing: -0.5,
    } satisfies TextStyle,
    h1: {
      fontFamily: fontFamily.bold,
      fontSize: fontSize.xxl,
      lineHeight: 34,
      color: ink,
      letterSpacing: -0.3,
    } satisfies TextStyle,
    h2: {
      fontFamily: fontFamily.bold,
      fontSize: fontSize.xl,
      lineHeight: 28,
      color: ink,
    } satisfies TextStyle,
    h3: {
      fontFamily: fontFamily.semibold,
      fontSize: fontSize.lg,
      lineHeight: 24,
      color: ink,
    } satisfies TextStyle,
    body: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.base,
      lineHeight: 22,
      color: ink,
    } satisfies TextStyle,
    bodyMedium: {
      fontFamily: fontFamily.medium,
      fontSize: fontSize.base,
      lineHeight: 22,
      color: ink,
    } satisfies TextStyle,
    bodySemibold: {
      fontFamily: fontFamily.semibold,
      fontSize: fontSize.base,
      lineHeight: 22,
      color: ink,
    } satisfies TextStyle,
    caption: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.sm,
      lineHeight: 18,
      color: inkSecondary,
    } satisfies TextStyle,
    captionMedium: {
      fontFamily: fontFamily.medium,
      fontSize: fontSize.sm,
      lineHeight: 18,
      color: inkSecondary,
    } satisfies TextStyle,
    label: {
      fontFamily: fontFamily.semibold,
      fontSize: fontSize.sm,
      lineHeight: 18,
      color: ink,
    } satisfies TextStyle,
    link: {
      fontFamily: fontFamily.medium,
      fontSize: fontSize.base,
      lineHeight: 22,
      color: link,
    } satisfies TextStyle,
    button: {
      fontFamily: fontFamily.semibold,
      fontSize: fontSize.md,
      lineHeight: 20,
      color: palette.ctaText,
    } satisfies TextStyle,
    buttonSm: {
      fontFamily: fontFamily.semibold,
      fontSize: fontSize.sm,
      lineHeight: 18,
      color: palette.ctaText,
    } satisfies TextStyle,
    tabLabel: {
      fontFamily: fontFamily.semibold,
      fontSize: fontSize.xs,
      lineHeight: 14,
    } satisfies TextStyle,
    muted: {
      fontFamily: fontFamily.regular,
      fontSize: fontSize.base,
      lineHeight: 22,
      color: inkMuted,
    } satisfies TextStyle,
  };
}

export type Typography = ReturnType<typeof getTypography>;
