/**
 * Amazon-inspired design tokens — high contrast, dense colour, crisp UI.
 * Reference: Amazon shopping app (ink text, yellow CTAs, navy header, teal links).
 */

export const palette = {
  // Text
  ink: '#0F1111',
  inkSecondary: '#565959',
  inkMuted: '#6F7373',
  inkDisabled: '#888C8C',
  inkInverse: '#FFFFFF',

  // Surfaces
  white: '#FFFFFF',
  page: '#F2F3F3',
  surface: '#FFFFFF',
  surfaceRaised: '#FFFFFF',
  surfaceMuted: '#EAEDED',

  // Brand chrome (Amazon-style)
  header: '#131921',
  headerElevated: '#232F3E',
  border: '#D5D9D9',
  borderStrong: '#A2A6A6',
  divider: '#E7E7E7',

  // Actions
  cta: '#FFD814',
  ctaPressed: '#F7CA00',
  ctaText: '#0F1111',
  accent: '#FF9900',
  accentDark: '#E47911',
  link: '#007185',
  linkPressed: '#005F6B',

  // Mama & Me accent (deeper rose — used sparingly for warmth)
  brand: '#C7516B',
  brandDark: '#9B3A52',
  brandSurface: '#FFF0F3',

  // Semantic
  success: '#067D62',
  successSurface: '#E6F5F1',
  warning: '#C45500',
  warningSurface: '#FFF4E5',
  error: '#B12704',
  errorSurface: '#FDECEA',

  // Dark mode
  dark: {
    ink: '#FFFFFF',
    inkSecondary: '#CCCCCC',
    inkMuted: '#999999',
    page: '#0F1111',
    surface: '#1C2127',
    surfaceRaised: '#232F3E',
    surfaceMuted: '#2A3441',
    header: '#0F1111',
    headerElevated: '#131921',
    border: '#3A4553',
    borderStrong: '#4A5568',
    cta: '#FFD814',
    ctaText: '#0F1111',
    accent: '#FF9900',
    link: '#48A9C5',
    brand: '#E4798E',
    brandSurface: '#3D2230',
  },
} as const;

export const radii = {
  sm: 4,
  md: 8,
  lg: 12,
  xl: 16,
  pill: 999,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
  xxxl: 32,
} as const;

export const shadows = {
  card: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  raised: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.14,
    shadowRadius: 8,
    elevation: 5,
  },
} as const;

export const fontFamily = {
  regular: 'Inter_400Regular',
  medium: 'Inter_500Medium',
  semibold: 'Inter_600SemiBold',
  bold: 'Inter_700Bold',
} as const;

export const fontSize = {
  xs: 11,
  sm: 13,
  base: 15,
  md: 16,
  lg: 18,
  xl: 22,
  xxl: 28,
  display: 32,
} as const;
