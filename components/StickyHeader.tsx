import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useResponsiveLayout } from '@/lib/responsive';
import { useWebColors } from '@/lib/web-theme';
import { radius, type ThemeColors } from '@/lib/theme';

interface StickyHeaderProps {
  title: string;
  onSettings: () => void;
  onAdd: () => void;
  maxWidth?: number;
}

export function StickyHeader({
  title,
  onSettings,
  onAdd,
  maxWidth = 560,
}: StickyHeaderProps) {
  const colors = useWebColors();
  const layout = useResponsiveLayout();
  const styles = createStyles(colors);

  return (
    <View style={[styles.bar, { paddingTop: 8 + layout.foldableTopPadding }]}>
      <View style={[styles.inner, { maxWidth }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Settings"
          hitSlop={10}
          onPress={onSettings}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <Ionicons name="settings-outline" size={21} color={colors.ink} />
        </Pressable>
        <Text style={styles.title}>{title}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add subscription"
          hitSlop={10}
          onPress={onAdd}
          style={({ pressed }) => [styles.button, pressed && styles.pressed]}
        >
          <Ionicons name="add" size={25} color={colors.ink} />
        </Pressable>
      </View>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    bar: {
      backgroundColor: colors.background,
      paddingHorizontal: 20,
      paddingTop: 8,
      paddingBottom: 8,
    },
    inner: {
      width: '100%',
      alignSelf: 'center',
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: 40,
    },
    button: {
      width: 38,
      height: 38,
      borderRadius: radius.full,
      alignItems: 'center',
      justifyContent: 'center',
    },
    title: { color: colors.ink, fontSize: 20, fontWeight: '700', letterSpacing: -0.4 },
    pressed: { opacity: 0.65 },
  });
}
