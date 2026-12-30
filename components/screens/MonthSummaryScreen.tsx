import { Ionicons } from '@expo/vector-icons';
import MaterialCommunityIcons from '@expo/vector-icons/MaterialCommunityIcons';
import BottomSheet, { BottomSheetView } from '@expo/ui/community/bottom-sheet';
import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { useRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BrandIcon } from '@/components/BrandIcon';
import { useApp } from '@/lib/app-context';
import { todayISO } from '@/lib/billing';
import {
  monthCategoryGroups,
  monthEvents,
  monthOf,
  monthTitle,
  remainingThisMonthCents,
  type MonthCursor,
} from '@/lib/calendar-view';
import { getCategory } from '@/lib/catalog';
import { formatMoney } from '@/lib/money';
import { useResponsiveLayout } from '@/lib/responsive';
import { radius, spacing, type ThemeColors } from '@/lib/theme';
import { fontSizeScale } from '@/lib/validation';
import { useWebColors } from '@/lib/web-theme';

function parseCursor(yearParam?: string, monthParam?: string): MonthCursor {
  const year = Number(yearParam);
  const month = Number(monthParam);
  if (Number.isFinite(year) && Number.isFinite(month) && month >= 0 && month <= 11) {
    return { year, month };
  }
  return monthOf(todayISO());
}

export function MonthSummaryScreen() {
  const router = useRouter();
  const colors = useWebColors();
  const layout = useResponsiveLayout();
  const { settings, subscriptions } = useApp();
  const { year, month } = useLocalSearchParams<{ year?: string; month?: string }>();
  const cursor = parseCursor(year, month);
  const today = todayISO();
  const closing = useRef(false);
  const styles = createStyles(colors, settings);
  const title = monthTitle(cursor);
  const inCurrency = subscriptions.filter((row) => row.currency === settings.currency);
  const events = monthEvents(inCurrency, cursor);
  const groups = monthCategoryGroups(inCurrency, cursor);
  const currentMonth = monthOf(today);
  const isCurrent = cursor.year === currentMonth.year && cursor.month === currentMonth.month;
  const fullMonthTotal = events.reduce((sum, event) => sum + event.subscription.amountCents, 0);
  const remaining = isCurrent ? remainingThisMonthCents(inCurrency, today) : fullMonthTotal;
  const earlier = fullMonthTotal - remaining;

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
            <Text style={styles.headerTitle}>Month summary</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Done"
              hitSlop={10}
              onPress={closeSheet}
              style={styles.doneButton}
            >
              <Ionicons name="checkmark" size={20} color={colors.onAccent} />
            </Pressable>
          </View>

          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={[styles.content, layout.isWide && styles.centered]}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.card}>
              <Text style={styles.cardCaption}>
                Scheduled in {title.month} {title.year}
              </Text>
              <Text style={styles.total} numberOfLines={1} adjustsFontSizeToFit>
                {formatMoney(fullMonthTotal, settings.currency)}
              </Text>
              <Text style={styles.renewalCount}>
                {events.length === 1 ? '1 renewal' : `${events.length} renewals`}
              </Text>
              {isCurrent ? (
                <View style={styles.breakdown}>
                  <View style={styles.breakdownRow}>
                    <Text style={styles.breakdownLabel}>Earlier dates</Text>
                    <Text style={styles.breakdownValue}>
                      {formatMoney(earlier, settings.currency)}
                    </Text>
                  </View>
                  <View style={styles.breakdownRow}>
                    <Text style={styles.breakdownStrong}>Remaining</Text>
                    <Text style={styles.breakdownStrong}>
                      {formatMoney(remaining, settings.currency)}
                    </Text>
                  </View>
                </View>
              ) : null}
            </View>

            {groups.length > 0 ? (
              <View style={styles.card}>
                <Text style={styles.sectionTitle}>Full month by category</Text>
                {groups.map((group) => {
                  const category = getCategory(group.category);
                  const ratio = fullMonthTotal > 0 ? group.amountCents / fullMonthTotal : 0;
                  return (
                    <View key={group.category} style={styles.categoryRow}>
                      <View style={styles.categoryTop}>
                        <View style={styles.categoryLabelRow}>
                          <MaterialCommunityIcons
                            name={category.icon as never}
                            size={18}
                            color={colors.ink}
                          />
                          <Text style={styles.categoryName}>{group.category}</Text>
                        </View>
                        <Text style={styles.categoryAmount}>
                          {formatMoney(group.amountCents, settings.currency)}
                        </Text>
                      </View>
                      <View style={styles.barTrack}>
                        <View
                          style={[
                            styles.barFill,
                            { width: `${Math.max(4, Math.round(ratio * 100))}%` },
                          ]}
                        />
                      </View>
                    </View>
                  );
                })}
              </View>
            ) : null}

            {events.length > 0 ? (
              <>
                <Text style={styles.sectionHeading}>All scheduled renewals</Text>
                <View style={styles.listCard}>
                  {events.map((event, index) => (
                    <Pressable
                      key={`${event.subscription.id}-${event.date}`}
                      accessibilityRole="button"
                      accessibilityLabel={`Open ${event.subscription.name}`}
                      onPress={() => {
                        closing.current = true;
                        router.replace(`/subscription/${event.subscription.id}`);
                      }}
                      style={({ pressed }) => [
                        styles.eventRow,
                        index < events.length - 1 && styles.rowDivider,
                        pressed && { opacity: 0.65 },
                      ]}
                    >
                      <BrandIcon
                        name={event.subscription.name}
                        brandId={event.subscription.brandId}
                        brandImage={event.subscription.brandImage}
                        brandColor={event.subscription.brandColor}
                        category={event.subscription.category}
                        size={34}
                      />
                      <View style={{ flex: 1, gap: 1 }}>
                        <Text style={styles.eventName} numberOfLines={1}>
                          {event.subscription.name}
                        </Text>
                        <Text style={styles.eventDate}>
                          {new Date(`${event.date}T00:00:00`).toLocaleDateString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                          })}
                        </Text>
                      </View>
                      <Text style={styles.eventAmount}>
                        {formatMoney(event.subscription.amountCents, event.subscription.currency)}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </>
            ) : (
              <View style={styles.card}>
                <Text style={styles.emptyTitle}>No renewals this month</Text>
                <Text style={styles.emptyBody}>
                  Add a subscription with a renewal date in {title.month} {title.year}.
                </Text>
              </View>
            )}

            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Open privacy policy"
              onPress={() => {
                closing.current = true;
                router.replace('/privacy' as Href);
              }}
              style={styles.privacyLink}
            >
              <Ionicons name="hand-left-outline" size={16} color={colors.accent} />
              <Text style={styles.privacyText}>Privacy policy</Text>
            </Pressable>
            <Text style={styles.footer}>
              These amounts follow the dates you entered. Glimbo does not check whether a payment
              went through.
            </Text>
          </ScrollView>
        </BottomSheetView>
      </BottomSheet>
    </View>
  );
}

function createStyles(
  colors: ThemeColors,
  settings: { fontSize: 'small' | 'medium' | 'large'; dyslexicFont: boolean },
) {
  const scale = fontSizeScale(settings.fontSize);
  const regular = settings.dyslexicFont ? 'OpenDyslexic-Regular' : undefined;
  const bold = settings.dyslexicFont ? 'OpenDyslexic-Bold' : undefined;
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    sheet: { flex: 1 },
    centered: { width: '100%', maxWidth: 720, alignSelf: 'center' },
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
    doneButton: {
      width: 38,
      height: 38,
      borderRadius: 19,
      backgroundColor: colors.accent,
      alignItems: 'center',
      justifyContent: 'center',
    },
    headerTitle: {
      color: colors.ink,
      fontSize: 18 * scale,
      fontWeight: '700',
      fontFamily: bold,
    },
    content: { paddingHorizontal: spacing.lg, paddingBottom: 48, gap: 16 },
    card: {
      backgroundColor: colors.surface,
      borderColor: colors.hairline,
      borderWidth: 1,
      borderRadius: radius.lg,
      padding: spacing.lg,
      gap: 10,
    },
    cardCaption: { color: colors.muted, fontSize: 14 * scale, fontWeight: '500', fontFamily: regular },
    total: {
      color: colors.ink,
      fontSize: 38 * scale,
      fontWeight: '700',
      letterSpacing: -1,
      fontFamily: bold,
    },
    renewalCount: { color: colors.muted, fontSize: 14 * scale, fontFamily: regular },
    breakdown: {
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.hairline,
      paddingTop: 10,
      gap: 8,
    },
    breakdownRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    breakdownLabel: { color: colors.muted, fontSize: 14 * scale, fontFamily: regular },
    breakdownValue: { color: colors.ink, fontSize: 14 * scale, fontFamily: regular },
    breakdownStrong: { color: colors.ink, fontSize: 14 * scale, fontWeight: '700', fontFamily: bold },
    sectionTitle: {
      color: colors.ink,
      fontSize: 16 * scale,
      fontWeight: '700',
      fontFamily: bold,
      marginBottom: 4,
    },
    categoryRow: { gap: 6, paddingVertical: 2 },
    categoryTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    categoryLabelRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
    categoryName: { color: colors.ink, fontSize: 15 * scale, fontWeight: '500', fontFamily: regular },
    categoryAmount: { color: colors.ink, fontSize: 15 * scale, fontWeight: '600', fontFamily: bold },
    barTrack: {
      height: 7,
      borderRadius: radius.full,
      backgroundColor: colors.surfaceAlt,
      overflow: 'hidden',
    },
    barFill: { height: 7, borderRadius: radius.full, backgroundColor: colors.ink },
    sectionHeading: {
      color: colors.ink,
      fontSize: 18 * scale,
      fontWeight: '700',
      fontFamily: bold,
      marginTop: 4,
    },
    listCard: {
      backgroundColor: colors.surface,
      borderColor: colors.hairline,
      borderWidth: 1,
      borderRadius: radius.lg,
      paddingHorizontal: spacing.md,
    },
    eventRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingVertical: 10,
    },
    rowDivider: { borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.hairline },
    eventName: { color: colors.ink, fontSize: 15 * scale, fontWeight: '600', fontFamily: bold },
    eventDate: { color: colors.muted, fontSize: 12 * scale, fontFamily: regular },
    eventAmount: { color: colors.ink, fontSize: 15 * scale, fontWeight: '600', fontFamily: bold },
    emptyTitle: { color: colors.ink, fontSize: 16 * scale, fontWeight: '700', fontFamily: bold },
    emptyBody: { color: colors.muted, fontSize: 14 * scale, fontFamily: regular },
    privacyLink: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 4 },
    privacyText: { color: colors.accent, fontSize: 14 * scale, fontWeight: '600', fontFamily: bold },
    footer: { color: colors.muted, fontSize: 12 * scale, lineHeight: 18 * scale, fontFamily: regular },
  });
}
