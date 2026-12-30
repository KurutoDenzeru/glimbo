import { Ionicons } from '@expo/vector-icons';
import { Picker } from '@expo/ui/community/picker';
import type { ReactNode } from 'react';
import {
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
  type StyleProp,
  type TextInputProps,
  type ViewStyle,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useResponsiveLayout } from '@/lib/responsive';
import { useWebColors } from '@/lib/web-theme';
import { radius, spacing, type ThemeColors } from '@/lib/theme';

export function Page({
  title,
  subtitle,
  action,
  onBack,
  showHeader = true,
  children,
}: {
  title: string;
  subtitle?: string;
  action?: ReactNode;
  onBack?: () => void;
  showHeader?: boolean;
  children: ReactNode;
}) {
  const colors = useWebColors();
  const layout = useResponsiveLayout();
  const insets = useSafeAreaInsets();
  const topInset =
    Platform.OS === 'web' ? 0 : Math.max(insets.top, StatusBar.currentHeight ?? 0, 24);
  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={[
        styles.pageContent,
        {
          paddingHorizontal: layout.isCompact ? spacing.lg : spacing.xl,
          paddingTop: topInset + spacing.lg + layout.foldableTopPadding,
          paddingBottom: Math.max(insets.bottom, 48),
        },
      ]}
    >
      <View style={styles.pageInner}>
        {showHeader ? (
          <View style={styles.headerRow}>
            {onBack ? <IconButton icon="chevron-back" label="Back" onPress={onBack} /> : null}
            <View style={{ flex: 1, gap: 4 }}>
              <Text style={[styles.title, { color: colors.ink }]}>{title}</Text>
              {subtitle ? (
                <Text style={[styles.subtitle, { color: colors.muted }]}>{subtitle}</Text>
              ) : null}
            </View>
            {action}
          </View>
        ) : null}
        {children}
      </View>
    </ScrollView>
  );
}

export function Card({
  children,
  style,
}: {
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const colors = useWebColors();
  return (
    <View
      style={[
        styles.card,
        { backgroundColor: colors.surface, borderColor: colors.hairline },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export function SectionTitle({
  children,
  icon,
}: {
  children: ReactNode;
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  const colors = useWebColors();
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
      {icon ? <Ionicons name={icon} size={16} color={colors.accent} /> : null}
      <Text style={[styles.sectionTitle, { color: colors.ink }]}>{children}</Text>
    </View>
  );
}

export function BodyText({
  children,
  muted,
  size = 14,
  weight = '400',
  color,
  numberOfLines,
}: {
  children: ReactNode;
  muted?: boolean;
  size?: number;
  weight?: '400' | '500' | '600' | '700';
  color?: string;
  numberOfLines?: number;
}) {
  const colors = useWebColors();
  return (
    <Text
      numberOfLines={numberOfLines}
      style={{ color: color ?? (muted ? colors.muted : colors.ink), fontSize: size, fontWeight: weight }}
    >
      {children}
    </Text>
  );
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  icon,
  disabled,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  icon?: keyof typeof Ionicons.glyphMap;
  disabled?: boolean;
}) {
  const colors = useWebColors();
  const palette = {
    primary: { bg: colors.accent, fg: colors.onAccent, border: colors.accent },
    secondary: { bg: colors.surface, fg: colors.ink, border: colors.hairline },
    danger: { bg: colors.dangerSoft, fg: colors.danger, border: colors.dangerSoft },
    ghost: { bg: 'transparent', fg: colors.accent, border: 'transparent' },
  }[variant];
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor: palette.bg,
          borderColor: palette.border,
          opacity: disabled ? 0.45 : pressed ? 0.82 : 1,
        },
      ]}
    >
      {icon ? <Ionicons name={icon} size={16} color={palette.fg} /> : null}
      <Text style={[styles.buttonLabel, { color: palette.fg }]}>{label}</Text>
    </Pressable>
  );
}

export function IconButton({
  icon,
  label,
  onPress,
  tint,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress: () => void;
  tint?: string;
}) {
  const colors = useWebColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.iconButton,
        {
          backgroundColor: colors.surface,
          borderColor: colors.hairline,
          opacity: pressed ? 0.75 : 1,
        },
      ]}
    >
      <Ionicons name={icon} size={18} color={tint ?? colors.ink} />
    </Pressable>
  );
}

export function Chip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  const colors = useWebColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={[
        styles.chip,
        {
          backgroundColor: selected ? colors.accentSoft : colors.surface,
          borderColor: selected ? colors.accent : colors.hairline,
        },
      ]}
    >
      <Text
        style={{
          color: selected ? colors.accent : colors.ink,
          fontSize: 13,
          fontWeight: selected ? '600' : '500',
        }}
      >
        {label}
      </Text>
    </Pressable>
  );
}

export function Field({
  label,
  hint,
  children,
}: {
  label: string;
  hint?: string;
  children: ReactNode;
}) {
  const colors = useWebColors();
  return (
    <View style={{ gap: 6 }}>
      <Text style={[styles.fieldLabel, { color: colors.ink }]}>{label}</Text>
      {children}
      {hint ? <Text style={{ color: colors.muted, fontSize: 12 }}>{hint}</Text> : null}
    </View>
  );
}

export function Input(props: TextInputProps) {
  const colors = useWebColors();
  return (
    <TextInput
      placeholderTextColor={colors.muted}
      {...props}
      style={[
        styles.input,
        {
          backgroundColor: colors.surface,
          borderColor: colors.hairline,
          color: colors.ink,
        },
        props.style,
      ]}
    />
  );
}

export function Select({
  value,
  options,
  onChange,
  placeholder = 'Select',
}: {
  value: string;
  options: { value: string; label: string }[];
  onChange: (value: string) => void;
  accessibilityLabel?: string;
  placeholder?: string;
}) {
  const colors = useWebColors();
  return (
    <Picker
      selectedValue={value}
      onValueChange={(next) => onChange(String(next))}
      style={{
        borderWidth: 1,
        borderRadius: radius.sm,
        paddingHorizontal: spacing.md,
        paddingVertical: 8,
        minHeight: 42,
        width: '100%',
        backgroundColor: colors.surface,
        borderColor: colors.hairline,
      }}
    >
      {options.length === 0 ? (
        <Picker.Item label={placeholder} value="" />
      ) : (
        options.map((option) => (
          <Picker.Item
            key={option.value}
            label={option.label}
            value={option.value}
            color={colors.ink}
          />
        ))
      )}
    </Picker>
  );
}

export function Segmented<T extends string>({
  value,
  options,
  onChange,
}: {
  value: T;
  options: { value: T; label: string }[];
  onChange: (value: T) => void;
}) {
  const colors = useWebColors();
  return (
    <View
      style={[
        styles.segmented,
        { backgroundColor: colors.surfaceAlt, borderColor: colors.hairline },
      ]}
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
            style={[
              styles.segment,
              active && { backgroundColor: colors.accent },
            ]}
          >
            <Text
              style={[
                styles.segmentLabel,
                { color: active ? colors.onAccent : colors.ink },
              ]}
            >
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

export function Badge({ label, tone = 'neutral' }: { label: string; tone?: 'neutral' | 'success' | 'danger' | 'warning' }) {
  const colors = useWebColors();
  const palette = {
    neutral: { bg: colors.surfaceAlt, fg: colors.muted },
    success: { bg: colors.successSoft, fg: colors.success },
    danger: { bg: colors.dangerSoft, fg: colors.danger },
    warning: { bg: colors.warningSoft, fg: colors.warning },
  }[tone];
  return (
    <View style={[styles.badge, { backgroundColor: palette.bg }]}>
      <Text style={{ color: palette.fg, fontSize: 11, fontWeight: '600' }}>{label}</Text>
    </View>
  );
}

export function EmptyState({
  icon,
  title,
  body,
  action,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  body: string;
  action?: ReactNode;
}) {
  const colors = useWebColors();
  return (
    <View style={styles.empty}>
      <View style={[styles.emptyIcon, { backgroundColor: colors.accentSoft }]}>
        <Ionicons name={icon} size={24} color={colors.accent} />
      </View>
      <Text style={[styles.emptyTitle, { color: colors.ink }]}>{title}</Text>
      <Text style={[styles.emptyBody, { color: colors.muted }]}>{body}</Text>
      {action}
    </View>
  );
}

export function Divider() {
  const colors = useWebColors();
  return <View style={{ height: 1, backgroundColor: colors.hairline }} />;
}

export const webStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
  gapSm: { gap: spacing.sm },
  gapLg: { gap: spacing.lg },
  wrap: { flexWrap: 'wrap' },
});

const styles = StyleSheet.create({
  pageContent: { padding: spacing.xl, paddingBottom: 48 },
  pageInner: { width: '100%', maxWidth: 980, alignSelf: 'center', gap: spacing.lg },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  title: { fontSize: 28, fontWeight: '700', letterSpacing: -0.4 },
  subtitle: { fontSize: 14 },
  card: { borderWidth: 1, borderRadius: radius.lg, padding: spacing.lg, gap: spacing.md },
  sectionTitle: { fontSize: 15, fontWeight: '600' },
  button: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingHorizontal: spacing.lg,
    paddingVertical: 10,
    borderRadius: radius.full,
    borderWidth: 1,
    minHeight: 40,
  },
  buttonLabel: { fontSize: 14, fontWeight: '600' },
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: 7,
    borderRadius: radius.full,
    borderWidth: 1,
  },
  fieldLabel: { fontSize: 13, fontWeight: '600' },
  input: {
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    paddingVertical: 10,
    fontSize: 15,
    minHeight: 42,
  },
  selectTrigger: {
    borderWidth: 1,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.md,
    minHeight: 42,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  selectValue: { fontSize: 15, fontWeight: '500', flex: 1 },
  selectScrim: {
    flex: 1,
    backgroundColor: 'rgba(15, 21, 18, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: spacing.xl,
  },
  selectMenu: {
    width: '100%',
    maxWidth: 320,
    maxHeight: 360,
    borderWidth: 1,
    borderRadius: 16,
    padding: 6,
    shadowColor: '#000000',
    shadowOpacity: 0.18,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
  },
  selectOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
    paddingHorizontal: spacing.md,
    paddingVertical: 11,
    borderRadius: 10,
  },
  selectOptionLabel: { fontSize: 15 },
  segmented: {
    flexDirection: 'row',
    borderWidth: 1,
    borderRadius: 12,
    padding: 3,
    gap: 2,
  },
  segment: {
    flex: 1,
    minHeight: 34,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  segmentLabel: { fontSize: 12, fontWeight: '600', textAlign: 'center' },
  badge: { paddingHorizontal: 8, paddingVertical: 3, borderRadius: radius.full, alignSelf: 'flex-start' },
  empty: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xl },
  emptyIcon: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  emptyTitle: { fontSize: 16, fontWeight: '600' },
  emptyBody: { fontSize: 13, textAlign: 'center', maxWidth: 320 },
});
