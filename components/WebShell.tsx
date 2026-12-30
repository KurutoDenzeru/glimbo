import { Ionicons } from '@expo/vector-icons';
import { Link, usePathname } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useResponsiveLayout } from '@/lib/responsive';
import { useWebColors } from '@/lib/web-theme';
import { radius, spacing, type ThemeColors } from '@/lib/theme';

interface NavItem {
  href: '/' | '/subscriptions' | '/charts';
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
}

const ITEMS: NavItem[] = [
  { href: '/', label: 'Dashboard', icon: 'grid-outline', activeIcon: 'grid' },
  {
    href: '/subscriptions',
    label: 'Subscriptions',
    icon: 'albums-outline',
    activeIcon: 'albums',
  },
  { href: '/charts', label: 'Charts', icon: 'bar-chart-outline', activeIcon: 'bar-chart' },
];

function isActive(pathname: string, href: string): boolean {
  if (href === '/') return pathname === '/' || pathname === '/index';
  return pathname.startsWith(href);
}

export function WebShell({ children }: { children: ReactNode }) {
  const { width } = useWindowDimensions();
  const { isPartiallyOpen } = useResponsiveLayout();
  const pathname = usePathname();
  const colors = useWebColors();
  const styles = createStyles(colors);
  const compact = width < 900 && !isPartiallyOpen;

  if (compact) {
    return (
      <View style={styles.root}>
        <View style={styles.content}>{children}</View>
        <View style={styles.dock}>
          {ITEMS.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                style={StyleSheet.flatten([styles.dockItem, active && styles.dockItemActive])}
                accessibilityLabel={item.label}
              >
                <Ionicons
                  name={active ? item.activeIcon : item.icon}
                  size={20}
                  color={active ? colors.accent : colors.muted}
                />
                <TextLike color={active ? colors.accent : colors.muted}>{item.label}</TextLike>
              </Link>
            );
          })}
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.root, styles.row]}>
      <View style={styles.sidebar}>
        <View style={styles.brand}>
          <View style={styles.brandMark}>
            <Ionicons name="pulse" size={18} color={colors.onAccent} />
          </View>
          <View style={styles.brandText}>
            <TextLike color={colors.ink} size={16} weight="700">
              Glimbo
            </TextLike>
            <TextLike color={colors.muted} size={12}>
              Local-first renewal tracker
            </TextLike>
          </View>
        </View>
        <View style={styles.nav}>
          {ITEMS.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                style={StyleSheet.flatten([styles.navItem, active && styles.navItemActive])}
                accessibilityLabel={item.label}
              >
                <Ionicons
                  name={active ? item.activeIcon : item.icon}
                  size={18}
                  color={active ? colors.accent : colors.muted}
                />
                <TextLike
                  color={active ? colors.accent : colors.ink}
                  size={14}
                  weight={active ? '600' : '500'}
                >
                  {item.label}
                </TextLike>
              </Link>
            );
          })}
        </View>
        <TextLike color={colors.muted} size={12}>
          Data stays on this device.
        </TextLike>
      </View>
      <View style={styles.content}>{children}</View>
    </View>
  );
}

function TextLike({
  children,
  color,
  size = 13,
  weight = '500',
}: {
  children: ReactNode;
  color: string;
  size?: number;
  weight?: '400' | '500' | '600' | '700';
}) {
  return <Text style={{ color, fontSize: size, fontWeight: weight }}>{children}</Text>;
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    row: { flexDirection: 'row' },
    sidebar: {
      width: 248,
      paddingHorizontal: spacing.lg,
      paddingVertical: spacing.xl,
      borderRightWidth: 1,
      borderRightColor: colors.hairline,
      backgroundColor: colors.surface,
      justifyContent: 'space-between',
      gap: spacing.xl,
    },
    brand: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    brandMark: {
      width: 34,
      height: 34,
      borderRadius: 10,
      backgroundColor: colors.accent,
      alignItems: 'center',
      justifyContent: 'center',
    },
    brandText: { gap: 2, flexShrink: 1 },
    nav: { gap: spacing.xs, flex: 1 },
    navItem: {
      display: 'flex',
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      paddingHorizontal: spacing.md,
      paddingVertical: 10,
      borderRadius: radius.sm,
    },
    navItemActive: { backgroundColor: colors.accentSoft },
    content: { flex: 1, minWidth: 0 },
    dock: {
      flexDirection: 'row',
      borderTopWidth: 1,
      borderTopColor: colors.hairline,
      backgroundColor: colors.surface,
      paddingVertical: spacing.sm,
      paddingHorizontal: spacing.sm,
    },
    dockItem: {
      flex: 1,
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      paddingVertical: 6,
      gap: 2,
      borderRadius: radius.sm,
    },
    dockItemActive: { backgroundColor: colors.accentSoft },
    dockLabelWrap: { alignItems: 'center' },
  });
}
