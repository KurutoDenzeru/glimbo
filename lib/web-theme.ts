import { useApp } from '@/lib/app-context';
import { darkColors, lightColors, type ThemeColors } from '@/lib/theme';

export function useWebColors(): ThemeColors {
  const { scheme } = useApp();
  return scheme === 'dark' ? darkColors : lightColors;
}
