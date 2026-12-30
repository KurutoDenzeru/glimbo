import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useWebColors } from '@/lib/web-theme';
import { radius, spacing, type ThemeColors } from '@/lib/theme';

export interface ThemeSegmentedOption<T extends string> {
  value: T;
  label: string;
}

export interface ThemeSegmentedControlProps<T extends string> {
  value: T;
  options: ThemeSegmentedOption<T>[];
  onChange: (value: T) => void;
  accessibilityLabel?: string;
}

export function ThemeSegmentedControl<T extends string>({
  value,
  options,
  onChange,
  accessibilityLabel,
}: ThemeSegmentedControlProps<T>) {
  const colors = useWebColors();
  const styles = createStyles(colors);
  return (
    <View
      accessibilityLabel={accessibilityLabel}
      accessibilityRole="tablist"
      style={styles.row}
    >
      {options.map((option) => {
        const active = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="button"
            accessibilityLabel={option.label}
            accessibilityState={{ selected: active }}
            onPress={() => onChange(option.value)}
            style={[styles.item, active && styles.active]}
          >
            <Text style={[styles.label, active && styles.activeLabel]}>{option.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    row: {
      flexDirection: 'row',
      borderWidth: 1,
      borderColor: colors.hairline,
      backgroundColor: colors.surfaceAlt,
      borderRadius: radius.full,
      padding: 3,
      width: '100%',
    },
    item: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 8,
      paddingHorizontal: spacing.sm,
      borderRadius: radius.full,
    },
    active: { backgroundColor: colors.accent },
    label: { color: colors.ink, fontSize: 12, fontWeight: '600' },
    activeLabel: { color: colors.onAccent },
  });
}
