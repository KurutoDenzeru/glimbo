import { Host, Icon, Row, Text } from '@expo/ui/jetpack-compose';
import { useSegments } from 'expo-router';
import type { ReactNode } from 'react';
import { StatusBar, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useApp } from '@/lib/app-context';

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

const DARK: AndroidPalette = {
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

export function useAndroidPalette(): AndroidPalette {
  const { scheme } = useApp();
  return scheme === 'dark' ? DARK : LIGHT;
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
  const { scheme } = useApp();
  const palette = scheme === 'dark' ? DARK : LIGHT;
  const insets = useSafeAreaInsets();
  const segments = useSegments();
  const inTabs = forceTopInset || segments[0] === '(tabs)';
  const topInset = Math.max(insets.top, StatusBar.currentHeight ?? 0, 24);
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: palette.background,
        paddingTop: inTabs ? topInset : 0,
      }}
    >
      <Host
        key={scheme}
        style={{ flex: 1 }}
        colorScheme={scheme}
        seedColor={palette.accent}
      >
        {children}
      </Host>
    </View>
  );
}
