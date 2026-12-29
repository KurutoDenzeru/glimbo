import { Ionicons } from '@expo/vector-icons';
import { HStack, Host, RNHostView, Spacer, Text } from '@expo/ui/swift-ui';
import { font, foregroundStyle, frame, padding } from '@expo/ui/swift-ui/modifiers';
import type { ReactNode } from 'react';
import { Pressable } from 'react-native';
import { useApp } from '@/lib/app-context';

export interface IosPalette {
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

const LIGHT: IosPalette = {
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

const DARK: IosPalette = {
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

export function useIosPalette(): IosPalette {
  const { scheme } = useApp();
  return scheme === 'dark' ? DARK : LIGHT;
}

export function IosHost({ children }: { children: ReactNode }) {
  const { scheme } = useApp();
  const palette = scheme === 'dark' ? DARK : LIGHT;
  return (
    <Host
      key={scheme}
      style={{ flex: 1, backgroundColor: palette.background }}
      colorScheme={scheme}
      seedColor={palette.accent}
    >
      {children}
    </Host>
  );
}

export function IosSheetHeader({ title, onClose }: { title: string; onClose: () => void }) {
  const palette = useIosPalette();
  return (
    <HStack
      spacing={12}
      modifiers={[
        padding({ top: 10, leading: 20, trailing: 16, bottom: 8 }),
        frame({ maxWidth: 9999 }),
      ]}
    >
      <Text
        modifiers={[
          font({ size: 22, weight: 'bold', design: 'rounded' }),
          foregroundStyle(palette.ink),
        ]}
      >
        {title}
      </Text>
      <Spacer />
      <RNHostView matchContents>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Close"
          hitSlop={12}
          onPress={onClose}
          style={{ width: 32, height: 32, alignItems: 'center', justifyContent: 'center' }}
        >
          <Ionicons name="close" size={22} color={palette.muted} />
        </Pressable>
      </RNHostView>
    </HStack>
  );
}

export const iosSecondary = { type: 'hierarchical', style: 'secondary' } as const;
export const iosPrimary = { type: 'hierarchical', style: 'primary' } as const;
