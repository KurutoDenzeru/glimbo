import { Button, HStack, Host, Image, Spacer } from '@expo/ui/swift-ui';
import { AppText as Text } from '@/components/native/AppText.ios';
import { buttonStyle, font, foregroundStyle, frame, padding } from '@expo/ui/swift-ui/modifiers';
import type { ReactNode } from 'react';
import { useApp } from '@/lib/app-context';
import { useResponsiveLayout } from '@/lib/responsive';
import { colorsFor } from '@/lib/theme';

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

const DARK: IosPalette = {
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

export function useIosPalette(): IosPalette {
  const { scheme, settings } = useApp();
  return colorsFor(scheme, settings.highContrast);
}

export function IosHost({ children }: { children: ReactNode }) {
  const { scheme, settings } = useApp();
  const palette = colorsFor(scheme, settings.highContrast);
  return (
    <Host
      key={`${scheme}-${settings.highContrast ? 'hc' : 'std'}`}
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
  const layout = useResponsiveLayout();
  return (
    <HStack
      spacing={8}
      modifiers={[
        padding({ top: 14 + layout.foldableTopPadding, leading: 12, trailing: 16, bottom: 8 }),
        frame({ maxWidth: 9999 }),
      ]}
    >
      <Button
        onPress={onClose}
        modifiers={[buttonStyle('plain'), frame({ width: 36, height: 36 })]}
      >
        <Image systemName="chevron.backward" size={22} color={palette.ink} />
      </Button>
      <Text
        modifiers={[
          font({ size: 22, weight: 'bold', design: 'rounded' }),
          foregroundStyle(palette.ink),
        ]}
      >
        {title}
      </Text>
      <Spacer />
    </HStack>
  );
}

export const iosSecondary = { type: 'hierarchical', style: 'secondary' } as const;
export const iosPrimary = { type: 'hierarchical', style: 'primary' } as const;
