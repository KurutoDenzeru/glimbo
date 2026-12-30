export interface FoldableState {
  isFoldable: boolean;
  isPartiallyOpen: boolean;
  angle: number | null;
  status: string | null;
}

export function useFoldable(): FoldableState {
  return { isFoldable: false, isPartiallyOpen: false, angle: null, status: null };
}
