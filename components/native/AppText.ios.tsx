import { Text as UiText } from '@expo/ui/swift-ui';
import type { ComponentProps } from 'react';
import { useApp } from '@/lib/app-context';
import { fontSizeScale } from '@/lib/validation';

type UiTextProps = ComponentProps<typeof UiText>;
type TextModifier = NonNullable<UiTextProps['modifiers']>[number];

export function AppText(props: UiTextProps) {
  const { settings } = useApp();
  const scale = fontSizeScale(settings.fontSize);
  const dyslexic = settings.dyslexicFont;
  if (!props.modifiers || (!dyslexic && scale === 1)) {
    return <UiText {...props} />;
  }
  let hasFont = false;
  const modifiers = props.modifiers.map((modifier) => {
    if (modifier.$type !== 'font') return modifier;
    hasFont = true;
    const config = modifier as {
      $type: string;
      size?: number;
      weight?: string;
      family?: string;
    };
    const bold =
      config.weight === 'bold' ||
      config.weight === 'semibold' ||
      config.weight === 'heavy' ||
      config.weight === 'black';
    return {
      ...config,
      size: (config.size ?? 17) * scale,
      ...(dyslexic
        ? { family: bold ? 'OpenDyslexic-Bold' : 'OpenDyslexic-Regular' }
        : {}),
    } as TextModifier;
  });
  if (dyslexic && !hasFont) {
    modifiers.push({
      $type: 'font',
      size: 17 * scale,
      family: 'OpenDyslexic-Regular',
    } as TextModifier);
  }
  return <UiText {...props} modifiers={modifiers} />;
}
