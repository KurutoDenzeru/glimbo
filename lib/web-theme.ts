import { useApp } from '@/lib/app-context';
import { colorsFor, type ThemeColors } from '@/lib/theme';

export function useWebColors(): ThemeColors {
  const { scheme, settings } = useApp();
  return colorsFor(scheme, settings.highContrast);
}
