import { Host, Icon, Row } from '@expo/ui/jetpack-compose';
import { AppText as Text } from '@/components/native/AppText.android';
import { useSegments } from 'expo-router';
import type { ReactNode } from 'react';
import { StatusBar, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/lib/app-context';
import { useFoldable } from '@/lib/foldable';
import { colorsFor } from '@/lib/theme';

export interface AndroidPalette {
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

const LIGHT: AndroidPalette = {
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

const DARK: AndroidPalette = {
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

const LIGHT_OVERRIDES = {
  primary: '#111111FF',
  onPrimary: '#FFFFFFFF',
  primaryContainer: '#ECECEAFF',
  onPrimaryContainer: '#111111FF',
  secondary: '#111111FF',
  onSecondary: '#FFFFFFFF',
  secondaryContainer: '#ECECEAFF',
  onSecondaryContainer: '#111111FF',
  tertiary: '#111111FF',
  onTertiary: '#FFFFFFFF',
  tertiaryContainer: '#ECECEAFF',
  onTertiaryContainer: '#111111FF',
  background: '#F6F6F4FF',
  onBackground: '#111111FF',
  surface: '#FFFFFFFF',
  onSurface: '#111111FF',
  surfaceVariant: '#F0F0EEFF',
  onSurfaceVariant: '#8A8A8EFF',
  surfaceTint: '#FFFFFFFF',
  outline: '#D8D8D4FF',
  outlineVariant: '#E7E7E4FF',
  error: '#D92D20FF',
  onError: '#FFFFFFFF',
  errorContainer: '#FDECEAFF',
  onErrorContainer: '#D92D20FF',
  surfaceBright: '#FFFFFFFF',
  surfaceDim: '#F0F0EEFF',
  surfaceContainer: '#FFFFFFFF',
  surfaceContainerLow: '#FFFFFFFF',
  surfaceContainerHigh: '#FFFFFFFF',
  surfaceContainerHighest: '#F0F0EEFF',
  surfaceContainerLowest: '#FFFFFFFF',
  inverseSurface: '#111111FF',
  inverseOnSurface: '#F6F6F4FF',
  scrim: '#000000FF',
} as const;

const DARK_OVERRIDES = {
  primary: '#F5F5F3FF',
  onPrimary: '#111111FF',
  primaryContainer: '#2A2A2EFF',
  onPrimaryContainer: '#F5F5F3FF',
  secondary: '#F5F5F3FF',
  onSecondary: '#111111FF',
  secondaryContainer: '#2A2A2EFF',
  onSecondaryContainer: '#F5F5F3FF',
  tertiary: '#F5F5F3FF',
  onTertiary: '#111111FF',
  tertiaryContainer: '#2A2A2EFF',
  onTertiaryContainer: '#F5F5F3FF',
  background: '#0B0B0CFF',
  onBackground: '#F5F5F3FF',
  surface: '#17171AFF',
  onSurface: '#F5F5F3FF',
  surfaceVariant: '#222226FF',
  onSurfaceVariant: '#9A9AA0FF',
  surfaceTint: '#17171AFF',
  outline: '#3A3A40FF',
  outlineVariant: '#2C2C31FF',
  error: '#F87171FF',
  onError: '#111111FF',
  errorContainer: '#3A1D1DFF',
  onErrorContainer: '#F87171FF',
  surfaceBright: '#222226FF',
  surfaceDim: '#0B0B0CFF',
  surfaceContainer: '#17171AFF',
  surfaceContainerLow: '#17171AFF',
  surfaceContainerHigh: '#17171AFF',
  surfaceContainerHighest: '#222226FF',
  surfaceContainerLowest: '#0B0B0CFF',
  inverseSurface: '#F5F5F3FF',
  inverseOnSurface: '#111111FF',
  scrim: '#000000FF',
} as const;

const LIGHT_HC_OVERRIDES = {
  ...LIGHT_OVERRIDES,
  primary: '#000000FF',
  onPrimary: '#FFFFFFFF',
  primaryContainer: '#E5E5E5FF',
  onPrimaryContainer: '#000000FF',
  secondary: '#000000FF',
  onSecondary: '#FFFFFFFF',
  secondaryContainer: '#E5E5E5FF',
  onSecondaryContainer: '#000000FF',
  tertiary: '#000000FF',
  onTertiary: '#FFFFFFFF',
  tertiaryContainer: '#E5E5E5FF',
  onTertiaryContainer: '#000000FF',
  background: '#FFFFFFFF',
  onBackground: '#000000FF',
  surface: '#FFFFFFFF',
  onSurface: '#000000FF',
  surfaceVariant: '#F2F2F2FF',
  onSurfaceVariant: '#3D3D3DFF',
  outline: '#000000FF',
  outlineVariant: '#6B6B6BFF',
  surfaceContainer: '#FFFFFFFF',
  surfaceContainerHigh: '#FFFFFFFF',
  surfaceContainerHighest: '#F2F2F2FF',
} as const;

const DARK_HC_OVERRIDES = {
  ...DARK_OVERRIDES,
  primary: '#FFFFFFFF',
  onPrimary: '#000000FF',
  primaryContainer: '#2A2A2AFF',
  onPrimaryContainer: '#FFFFFFFF',
  secondary: '#FFFFFFFF',
  onSecondary: '#000000FF',
  secondaryContainer: '#2A2A2AFF',
  onSecondaryContainer: '#FFFFFFFF',
  tertiary: '#FFFFFFFF',
  onTertiary: '#000000FF',
  tertiaryContainer: '#2A2A2AFF',
  onTertiaryContainer: '#FFFFFFFF',
  background: '#000000FF',
  onBackground: '#FFFFFFFF',
  surface: '#000000FF',
  onSurface: '#FFFFFFFF',
  surfaceVariant: '#1A1A1AFF',
  onSurfaceVariant: '#D6D6D6FF',
  outline: '#9A9A9AFF',
  outlineVariant: '#9A9A9AFF',
  surfaceBright: '#1A1A1AFF',
  surfaceDim: '#000000FF',
  surfaceContainer: '#000000FF',
  surfaceContainerHigh: '#000000FF',
  surfaceContainerHighest: '#1A1A1AFF',
  surfaceContainerLowest: '#000000FF',
} as const;

export function useAndroidPalette(): AndroidPalette {
  const { scheme, settings } = useApp();
  return colorsFor(scheme, settings.highContrast);
}

export function AndroidSectionHeader({
  icon,
  title,
  color,
}: {
  icon: number;
  title: string;
  color: string;
}) {
  return (
    <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 8 }}>
      <Icon source={icon} size={20} tint={color} contentDescription="" />
      <Text color={color} style={{ fontSize: 16, fontWeight: '600' }}>
        {title}
      </Text>
    </Row>
  );
}

export function AndroidHost({
  children,
  forceTopInset,
}: {
  children: ReactNode;
  forceTopInset?: boolean;
}) {
  const { scheme, settings } = useApp();
  const palette = colorsFor(scheme, settings.highContrast);
  const overrides = scheme === 'dark'
    ? (settings.highContrast ? DARK_HC_OVERRIDES : DARK_OVERRIDES)
    : (settings.highContrast ? LIGHT_HC_OVERRIDES : LIGHT_OVERRIDES);
  const insets = useSafeAreaInsets();
  const foldable = useFoldable();
  const segments = useSegments();
  const inTabs = forceTopInset || segments[0] === '(tabs)';
  const topInset =
    Math.max(insets.top, StatusBar.currentHeight ?? 0, 24) +
    (foldable.isFoldable ? 18 : 0);
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: palette.background,
        paddingTop: inTabs ? topInset : 0,
      }}
    >
      <Host
        key={`${scheme}-${settings.highContrast ? 'hc' : 'std'}`}
        style={{ flex: 1 }}
        colorScheme={scheme}
        seedColor={palette.accent}
        contrastLevel={settings.highContrast ? 1 : 0}
        colorOverrides={overrides}
      >
        {children}
      </Host>
    </View>
  );
}
