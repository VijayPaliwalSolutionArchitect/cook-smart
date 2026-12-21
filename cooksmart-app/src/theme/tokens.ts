/**
 * CookSmart Design System Tokens (locked via ui-ux-pro-max + .stitch/DESIGN.md).
 * Dark background (#121212), warm orange primary (#FF8C42), 8pt grid, >=44px touch targets.
 */

export const colors = {
  canvas: '#121212',
  surface: '#1E1E1E',
  elevated: '#282828',
  borderSubtle: '#333333',
  primary: '#FF8C42',
  primaryHover: '#FF741A',
  onPrimary: '#121212',
  textPrimary: '#FFFFFF',
  textSecondary: '#D1D5DB',
  textMuted: '#9CA3AF',
  accentSuccess: '#34D399',
  danger: '#F87171',
} as const;

export const spacing = {
  xs: 8,
  sm: 16,
  md: 24,
  lg: 32,
  xl: 40,
  xxl: 48,
} as const;

export const radius = {
  chip: 12,
  card: 16,
  pill: 9999,
} as const;

export const typography = {
  h1: { fontSize: 28, lineHeight: 36, fontWeight: '700' as const },
  h2: { fontSize: 20, lineHeight: 28, fontWeight: '700' as const },
  h3: { fontSize: 18, lineHeight: 24, fontWeight: '600' as const },
  body: { fontSize: 16, lineHeight: 24, fontWeight: '400' as const },
  label: { fontSize: 14, lineHeight: 20, fontWeight: '600' as const },
} as const;

export const MIN_TOUCH_TARGET = 44;
