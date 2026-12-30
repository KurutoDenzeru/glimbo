import { Ionicons } from '@expo/vector-icons';
import BottomSheet, { BottomSheetView } from '@expo/ui/community/bottom-sheet';
import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BrandIcon } from '@/components/BrandIcon';
import { useApp } from '@/lib/app-context';
import { parseISODate, todayISO } from '@/lib/billing';
import { renewalsInMonth, monthOf } from '@/lib/calendar-view';
import { formatMoney } from '@/lib/money';
import { useResponsiveLayout } from '@/lib/responsive';
import { radius, spacing, type ThemeColors } from '@/lib/theme';
import { useWebColors } from '@/lib/web-theme';

export function DaySheetScreen() {
  const router = useRouter();
  const colors = useWebColors();
  const layout = useResponsiveLayout();
  const { settings, subscriptions } = useApp();
  const { date } = useLocalSearchParams<{ date?: string }>();
  const closing = useRef(false);
  const iso = date ?? todayISO();
  const rows = renewalsInMonth(
    subscriptions.filter((row) => row.currency === settings.currency),
    monthOf(iso),
  ).get(iso) ?? [];
  const styles = createStyles(colors);
  const dateLabel =
    iso === todayISO()
      ? 'Today'
      : parseISODate(iso).toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
          year:
            parseISODate(iso).getFullYear() === parseISODate(todayISO()).getFullYear()
              ? undefined
              : 'numeric',
        });

  function closeSheet() {
    if (closing.current) return;
    closing.current = true;
    router.back();
  }

  return (
    <View style={styles.root}>
      <BottomSheet
        index={0}
        snapPoints={['96%']}
        enableDynamicSizing={false}
        enablePanDownToClose
        backgroundStyle={{ backgroundColor: colors.background }}
        onClose={closeSheet}
      >
        <BottomSheetView style={[styles.sheet, { backgroundColor: colors.background }]}>
          <View style={[styles.header, layout.isWide && styles.centered]}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Close"
              hitSlop={10}
              onPress={closeSheet}
              style={styles.headerButton}
            >
              <Ionicons name="close" size={20} color={colors.ink} />
            </Pressable>
            <Text style={styles.headerTitle}>{dateLabel}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`Add subscription on ${iso}`}
              hitSlop={10}
              onPress={() => {
                closing.current = true;
                router.replace(`/subscription/new?date=${iso}` as Href);
              }}
              style={styles.addButton}
            >
              <Ionicons name="add" size={22} color={colors.onAccent} />
            </Pressable>
          </View>
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={[styles.content, layout.isWide && styles.centered]}
          >
            {rows.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>Nothing scheduled</Text>
                <Text style={styles.emptyBody}>Add a subscription on this date.</Text>
              </View>
            ) : (
              rows.map((row) => (
                <Pressable
                  key={row.id}
                  accessibilityRole="button"
                  accessibilityLabel={`Open ${row.name}`}
                  onPress={() => {
                    closing.current = true;
                    router.replace(`/subscription/${row.id}`);
                  }}
                  style={({ pressed }) => [styles.rowCard, pressed && { opacity: 0.65 }]}
                >
                  <BrandIcon
                    name={row.name}
                    brandId={row.brandId}
                    brandImage={row.brandImage}
                    brandColor={row.brandColor}
                    category={row.category}
                    size={38}
                  />
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={styles.rowName}>{row.name}</Text>
                    <Text style={styles.rowDetail}>
                      {row.billingCycle} · {row.category}
                    </Text>
                  </View>
                  <Text style={styles.rowAmount}>
                    {formatMoney(row.amountCents, row.currency)}
                  </Text>
                  <Ionicons name="chevron-forward" size={16} color={colors.muted} />
                </Pressable>
              ))
            )}
          </ScrollView>
        </BottomSheetView>
      </BottomSheet>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    sheet: { flex: 1 },
    centered: { width: '100%', maxWidth: 640, alignSelf: 'center' },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: spacing.lg,
      paddingTop: spacing.md,
      paddingBottom: spacing.sm,
    },
    headerButton: {
      width: 38,
      height: 38,
      borderRadius: 19,
      borderWidth: 1,
      borderColor: colors.hairline,
      alignItems: 'center',
      justifyContent: 'center',
    },
    addButton: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: colors.accent,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerTitle: { color: colors.ink, fontSize: 18, fontWeight: '700' },
    content: { paddingHorizontal: spacing.lg, paddingBottom: 48, gap: 10 },
    rowCard: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      backgroundColor: colors.surface,
      borderColor: colors.hairline,
      borderWidth: 1,
      borderRadius: radius.lg,
      padding: spacing.md,
    },
    rowName: { color: colors.ink, fontSize: 16, fontWeight: '600' },
    rowDetail: { color: colors.muted, fontSize: 12 },
    rowAmount: { color: colors.ink, fontSize: 15, fontWeight: '600' },
    emptyCard: {
      alignItems: 'center',
      gap: 6,
      backgroundColor: colors.surface,
      borderColor: colors.hairline,
      borderWidth: 1,
      borderRadius: radius.lg,
      padding: spacing.xl,
    },
    emptyTitle: { color: colors.ink, fontSize: 17, fontWeight: '700' },
    emptyBody: { color: colors.muted, fontSize: 14 },
  });
}
