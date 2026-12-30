export interface ThemeColors {
  background: string;
  surface: string;
  surfaceAlt: string;
  ink: string;
  muted: string;
  hairline: string;
  accent: string;
  accentSoft: string;
  onAccent: string;
  danger: string;
  dangerSoft: string;
  success: string;
  successSoft: string;
  warning: string;
  warningSoft: string;
  chart: string[];
}

export const lightColors: ThemeColors = {
  background: '#F6F6F4',
  surface: '#FFFFFF',
  surfaceAlt: '#F0F0EE',
  ink: '#111111',
  muted: '#8A8A8E',
  hairline: '#E7E7E4',
  accent: '#111111',
  accentSoft: '#ECECEA',
  onAccent: '#FFFFFF',
  danger: '#D92D20',
  dangerSoft: '#FDECEA',
  success: '#16A34A',
  successSoft: '#E6F5EC',
  warning: '#B45309',
  warningSoft: '#FEF3C7',
  chart: ['#111111', '#3B82F6', '#F24E1E', '#A259FF', '#0ACF83', '#1ABCFE', '#F59E0B', '#EC4899'],
};

export const darkColors: ThemeColors = {
  background: '#0B0B0C',
  surface: '#17171A',
  surfaceAlt: '#222226',
  ink: '#F5F5F3',
  muted: '#9A9AA0',
  hairline: '#2C2C31',
  accent: '#F5F5F3',
  accentSoft: '#2A2A2E',
  onAccent: '#111111',
  danger: '#F87171',
  dangerSoft: '#3A1D1D',
  success: '#4ADE80',
  successSoft: '#173322',
  warning: '#FBBF24',
  warningSoft: '#3A2E12',
  chart: ['#F5F5F3', '#60A5FA', '#FB923C', '#C084FC', '#4ADE80', '#38BDF8', '#FBBF24', '#F472B6'],
};

export const lightHighContrast: ThemeColors = {
  background: '#FFFFFF',
  surface: '#FFFFFF',
  surfaceAlt: '#F2F2F2',
  ink: '#000000',
  muted: '#3D3D3D',
  hairline: '#6B6B6B',
  accent: '#000000',
  accentSoft: '#E5E5E5',
  onAccent: '#FFFFFF',
  danger: '#A4001B',
  dangerSoft: '#FDE8EA',
  success: '#00612F',
  successSoft: '#E3F4EA',
  warning: '#6E4600',
  warningSoft: '#FFF1CC',
  chart: ['#000000', '#0057B8', '#B33A00', '#6A1B9A', '#006B3C', '#00647A', '#8A5A00', '#AD1457'],
};

export const darkHighContrast: ThemeColors = {
  background: '#000000',
  surface: '#000000',
  surfaceAlt: '#1A1A1A',
  ink: '#FFFFFF',
  muted: '#D6D6D6',
  hairline: '#9A9A9A',
  accent: '#FFFFFF',
  accentSoft: '#2A2A2A',
  onAccent: '#000000',
  danger: '#FF8A8A',
  dangerSoft: '#3A0F0F',
  success: '#6BFFA0',
  successSoft: '#0E2E1A',
  warning: '#FFD166',
  warningSoft: '#3A2A00',
  chart: ['#FFFFFF', '#8CC8FF', '#FFB27A', '#E0B0FF', '#8CFFB8', '#8CE8FF', '#FFE08A', '#FFA8D0'],
};

export function colorsFor(
  scheme: 'light' | 'dark',
  highContrast = false,
): ThemeColors {
  if (highContrast) return scheme === 'dark' ? darkHighContrast : lightHighContrast;
  return scheme === 'dark' ? darkColors : lightColors;
}

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  xxl: 32,
} as const;

export const radius = {
  sm: 10,
  md: 14,
  lg: 20,
  full: 999,
} as const;

export const ACCENT = '#111111';
