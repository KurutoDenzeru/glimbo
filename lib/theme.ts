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
  background: '#F4F6F3',
  surface: '#FFFFFF',
  surfaceAlt: '#EEF2ED',
  ink: '#18211C',
  muted: '#68756D',
  hairline: '#DDE4DD',
  accent: '#0E7C66',
  accentSoft: '#D7F0E8',
  onAccent: '#FFFFFF',
  danger: '#C2412D',
  dangerSoft: '#FBE4DF',
  success: '#1F7A4D',
  successSoft: '#DCF2E4',
  warning: '#9A6700',
  warningSoft: '#FBF0D2',
  chart: ['#0E7C66', '#3B82F6', '#D97706', '#8B5CF6', '#DB2777', '#0891B2', '#65A30D', '#64748B'],
};

export const darkColors: ThemeColors = {
  background: '#0F1512',
  surface: '#18201B',
  surfaceAlt: '#212B24',
  ink: '#F0F5F1',
  muted: '#98A69D',
  hairline: '#2C3A31',
  accent: '#4CC9A8',
  accentSoft: '#153A31',
  onAccent: '#06231B',
  danger: '#F08A76',
  dangerSoft: '#3B211C',
  success: '#6ED79C',
  successSoft: '#173325',
  warning: '#E8C468',
  warningSoft: '#352B13',
  chart: ['#4CC9A8', '#7DB4FF', '#F2B45C', '#B79CFF', '#F58AB6', '#5CC8E0', '#A8D46A', '#A3B1A8'],
};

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

export const ACCENT = '#0E7C66';
