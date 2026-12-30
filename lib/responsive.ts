import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFoldable } from './foldable';

export interface ResponsiveLayout {
  width: number;
  height: number;
  isLandscape: boolean;
  isWide: boolean;
  isCompact: boolean;
  isFoldable: boolean;
  isPartiallyOpen: boolean;
  hingeAngle: number | null;
  columns: 1 | 2;
  gutter: number;
  contentWidth: number;
  topInset: number;
  foldableTopPadding: number;
}

const MAX_CONTENT_WIDTH = 760;

export function useResponsiveLayout(): ResponsiveLayout {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const foldable = useFoldable();
  const isLandscape = width > height;
  const isWide = width >= 768 || foldable.isPartiallyOpen;
  const isCompact = width < 420;
  const gutter = isWide ? 28 : isCompact ? 14 : 20;
  return {
    width,
    height,
    isLandscape,
    isWide,
    isCompact,
    isFoldable: foldable.isFoldable,
    isPartiallyOpen: foldable.isPartiallyOpen,
    hingeAngle: foldable.angle,
    columns: isWide ? 2 : 1,
    gutter,
    contentWidth: Math.min(width - gutter * 2, MAX_CONTENT_WIDTH),
    topInset: insets.top,
    foldableTopPadding: foldable.isFoldable ? 18 : 0,
  };
}
