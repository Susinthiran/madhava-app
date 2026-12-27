export type ThemeMode = 'dark' | 'light' | 'system';
export type ResolvedTheme = 'dark' | 'light';

export interface Palette {
  readonly deepNavy: string;
  readonly royalBlue: string;
  readonly gold: string;
  readonly goldSoft: string;
  readonly goldGlow: string;
  readonly peacockGreen: string;
  readonly peacockSoft: string;
  readonly cream: string;
  readonly white: string;
  readonly background: string;
  readonly backgroundElevated: string;
  readonly surface: string;
  readonly surfaceAlt: string;
  readonly border: string;
  readonly borderAccent: string;
  readonly text: string;
  readonly textSecondary: string;
  readonly textMuted: string;
  readonly textOnGold: string;
  readonly textOnDark: string;
  readonly icon: string;
  readonly tabBarBackground: string;
  readonly tabBarBorder: string;
  readonly statusSuccess: string;
  readonly statusWarning: string;
  readonly statusError: string;
  readonly overlay: string;
  readonly isDark: boolean;
}

/**
 * Core brand colors inspired by Lord Krishna, peacock feathers,
 * midnight Vrindavan skies, and temple gold.
 */
export const BrandColors = {
  deepNavy: '#101C39',
  royalBlue: '#1B315A',
  royalBlueLight: '#264378',
  gold: '#D5AE59',
  goldLight: '#EDD18A',
  goldDeep: '#A98233',
  peacockGreen: '#287C72',
  peacockDeep: '#19544E',
  peacockLight: '#49A89C',
  cream: '#FFF8E7',
  creamWarm: '#F5EAD0',
  white: '#FFFFFF',
  slateMuted: '#8B9BB9',
  inkDark: '#13203E',
  inkSecondary: '#475675',
  error: '#C95A5A',
  errorDark: '#E07A7A',
  warning: '#D59C43',
  success: '#2E8B78',
} as const;

export const DarkPalette: Palette = {
  deepNavy: BrandColors.deepNavy,
  royalBlue: BrandColors.royalBlue,
  gold: BrandColors.gold,
  goldSoft: 'rgba(213, 174, 89, 0.16)',
  goldGlow: 'rgba(213, 174, 89, 0.28)',
  peacockGreen: BrandColors.peacockGreen,
  peacockSoft: 'rgba(40, 124, 114, 0.22)',
  cream: BrandColors.cream,
  white: BrandColors.white,
  background: BrandColors.deepNavy,
  backgroundElevated: '#152447',
  surface: BrandColors.royalBlue,
  surfaceAlt: '#16284B',
  border: 'rgba(213, 174, 89, 0.18)',
  borderAccent: 'rgba(213, 174, 89, 0.45)',
  text: BrandColors.cream,
  textSecondary: '#C8D3E6',
  textMuted: '#8B9BB9',
  textOnGold: BrandColors.deepNavy,
  textOnDark: BrandColors.cream,
  icon: BrandColors.gold,
  tabBarBackground: '#0D1730',
  tabBarBorder: 'rgba(213, 174, 89, 0.2)',
  statusSuccess: BrandColors.peacockLight,
  statusWarning: BrandColors.goldLight,
  statusError: BrandColors.errorDark,
  overlay: 'rgba(6, 11, 24, 0.72)',
  isDark: true,
};

export const LightPalette: Palette = {
  deepNavy: BrandColors.deepNavy,
  royalBlue: BrandColors.royalBlue,
  gold: BrandColors.goldDeep,
  goldSoft: 'rgba(213, 174, 89, 0.18)',
  goldGlow: 'rgba(213, 174, 89, 0.24)',
  peacockGreen: BrandColors.peacockGreen,
  peacockSoft: 'rgba(40, 124, 114, 0.12)',
  cream: BrandColors.cream,
  white: BrandColors.white,
  background: BrandColors.cream,
  backgroundElevated: BrandColors.creamWarm,
  surface: BrandColors.white,
  surfaceAlt: '#FBF3DF',
  border: 'rgba(27, 49, 90, 0.10)',
  borderAccent: 'rgba(169, 130, 51, 0.36)',
  text: BrandColors.inkDark,
  textSecondary: BrandColors.inkSecondary,
  textMuted: '#6D7A94',
  textOnGold: BrandColors.deepNavy,
  textOnDark: BrandColors.cream,
  icon: BrandColors.royalBlue,
  tabBarBackground: BrandColors.white,
  tabBarBorder: 'rgba(27, 49, 90, 0.08)',
  statusSuccess: BrandColors.peacockGreen,
  statusWarning: BrandColors.warning,
  statusError: BrandColors.error,
  overlay: 'rgba(16, 28, 57, 0.45)',
  isDark: false,
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  xxl: 32,
  xxxl: 44,
} as const;

export const Radii = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 26,
  pill: 999,
} as const;

export const Typography = {
  display: {
    fontSize: 34,
    lineHeight: 40,
    fontWeight: '700' as const,
    letterSpacing: 1.2,
  },
  h1: {
    fontSize: 26,
    lineHeight: 33,
    fontWeight: '700' as const,
    letterSpacing: 0.4,
  },
  h2: {
    fontSize: 20,
    lineHeight: 27,
    fontWeight: '600' as const,
    letterSpacing: 0.2,
  },
  h3: {
    fontSize: 16,
    lineHeight: 22,
    fontWeight: '600' as const,
  },
  body: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '400' as const,
  },
  bodyMedium: {
    fontSize: 15,
    lineHeight: 22,
    fontWeight: '500' as const,
  },
  caption: {
    fontSize: 13,
    lineHeight: 18,
    fontWeight: '400' as const,
  },
  label: {
    fontSize: 11,
    lineHeight: 14,
    fontWeight: '600' as const,
    letterSpacing: 0.8,
  },
} as const;

export const Shadows = {
  cardDark: {
    shadowColor: '#040914',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.35,
    shadowRadius: 16,
    elevation: 6,
  },
  cardLight: {
    shadowColor: '#101C39',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 14,
    elevation: 3,
  },
  goldGlow: {
    shadowColor: '#D5AE59',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 5,
  },
} as const;

export function getPalette(theme: ResolvedTheme): Palette {
  return theme === 'dark' ? DarkPalette : LightPalette;
}
