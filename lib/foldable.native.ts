import { useHinge } from 'expo-hinge';
import type { FoldableState } from './foldable';

export function useFoldable(): FoldableState {
  const hinge = useHinge();
  return {
    isFoldable: hinge !== null,
    isPartiallyOpen: hinge?.status === 'partiallyOpen',
    angle: hinge?.angle ?? null,
    status: hinge?.status ?? null,
  };
}
