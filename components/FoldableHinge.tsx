import { StyleSheet, View } from 'react-native';
import { useFoldable } from '@/lib/foldable';

export function FoldableHinge() {
  const { isPartiallyOpen, angle } = useFoldable();
  if (!isPartiallyOpen) return null;
  const vertical = Math.abs((angle ?? 180) - 180) < 45;
  return (
    <View pointerEvents="none" style={styles.overlay}>
      <View style={vertical ? styles.vertical : styles.horizontal} />
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    justifyContent: 'center',
  },
  vertical: { width: 1, alignSelf: 'center', flex: 1, backgroundColor: 'rgba(128,128,128,0.35)' },
  horizontal: { height: 1, alignSelf: 'stretch', backgroundColor: 'rgba(128,128,128,0.35)' },
});
