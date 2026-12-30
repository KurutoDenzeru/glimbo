import { Text as UiText } from '@expo/ui/jetpack-compose';
import type { ComponentProps } from 'react';
import { useApp } from '@/lib/app-context';
import { fontSizeScale } from '@/lib/validation';

type UiTextProps = ComponentProps<typeof UiText>;

export function AppText(props: UiTextProps) {
  const { settings } = useApp();
  const scale = fontSizeScale(settings.fontSize);
  const dyslexic = settings.dyslexicFont;
  if (!dyslexic && scale === 1) {
    return <UiText {...props} />;
  }
  const style = { ...(props.style ?? {}) };
  const weight = String(style.fontWeight ?? '');
  const bold = weight === 'bold' || weight === '600' || weight === '700' || weight === '800' || weight === '900';
  if (style.fontSize !== undefined) style.fontSize = style.fontSize * scale;
  if (style.lineHeight !== undefined) style.lineHeight = style.lineHeight * scale;
  if (style.fontSize === undefined) style.fontSize = 14 * scale;
  if (dyslexic) {
    style.fontFamily = bold ? 'OpenDyslexic-Bold' : 'OpenDyslexic-Regular';
  }
  return <UiText {...props} style={style} />;
}
