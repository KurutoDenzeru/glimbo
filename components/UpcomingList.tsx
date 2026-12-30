import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BrandIcon } from '@/components/BrandIcon';
import { useApp } from '@/lib/app-context';
import type { Subscription } from '@/db/schema';
import {
  formatRenewalDay,
  monthOf,
  monthSchedule,
  sortUpcoming,
  upcomingSchedule,
  type MonthCursor,
  type UpcomingSort,
} from '@/lib/calendar-view';
import { formatMoney } from '@/lib/money';
import { useWebColors } from '@/lib/web-theme';
import { radius, type ThemeColors } from '@/lib/theme';

const SORT_LABELS: Record<UpcomingSort, string> = {
  date: 'By date',
  price: 'By price',
  name: 'By name',
};

const SORT_ORDER: UpcomingSort[] = ['date', 'price', 'name'];

interface UpcomingListProps {
  subscriptions: Subscription[];
  today: string;
  onOpen: (id: number) => void;
  limit?: number;
  showSort?: boolean;
  title?: string;
  cancelled?: Subscription[];
  month?: MonthCursor;
}

export function UpcomingList({
  subscriptions,
  today,
  onOpen,
  limit,
  showSort = true,
  title,
  cancelled = [],
  month,
}: UpcomingListProps) {
  const colors = useWebColors();
  const { settings } = useApp();
  const styles = createStyles(colors);
  const [sort, setSort] = useState<UpcomingSort>(settings.defaultSort);
  const source = month ? monthSchedule(subscriptions, today, month) : upcomingSchedule(subscriptions, today);
  const sorted = sortUpcoming(source, sort);
  const current = monthOf(today);
  const isPast = month
    ? month.year < current.year || (month.year === current.year && month.month < current.month)
    : false;
  const heading = title ?? (isPast ? 'Scheduled' : 'Upcoming');
  const visible = limit === undefined ? sorted : sorted.slice(0, limit);

  function cycleSort() {
    const index = SORT_ORDER.indexOf(sort);
    setSort(SORT_ORDER[(index + 1) % SORT_ORDER.length]);
  }

  return (
    <View style={styles.root}>
      <View style={styles.header}>
        <Text style={styles.title}>{heading}</Text>
        {showSort ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Sort by ${SORT_LABELS[sort].replace('By ', '')}`}
            onPress={cycleSort}
            style={({ pressed }) => [styles.sortPill, pressed && styles.pressed]}
          >
            <Text style={styles.sortText}>{SORT_LABELS[sort]}</Text>
            <Ionicons name="chevron-down" size={13} color={colors.muted} />
          </Pressable>
        ) : null}
      </View>

      {visible.length === 0 ? (
        <Text style={styles.empty}>No upcoming renewals.</Text>
      ) : (
        visible.map(({ subscription, date }) => (
          <Pressable
            key={subscription.id}
            accessibilityRole="button"
            accessibilityLabel={`Open ${subscription.name}`}
            onPress={() => onOpen(subscription.id)}
            style={({ pressed }) => [styles.row, pressed && styles.pressed]}
          >
            <BrandIcon
              name={subscription.name}
              brandId={subscription.brandId}
              brandImage={subscription.brandImage}
              brandColor={subscription.brandColor}
              category={subscription.category}
              size={44}
            />
            <View style={styles.rowText}>
              <Text style={styles.name} numberOfLines={1}>
                {subscription.name}
              </Text>
              <Text style={styles.date} numberOfLines={1}>
                {formatRenewalDay(date, today)}
              </Text>
            </View>
            <Text style={styles.amount}>{formatMoney(subscription.amountCents, subscription.currency)}</Text>
          </Pressable>
        ))
      )}

      {cancelled.length > 0 ? (
        <View style={styles.cancelled}>
          <Text style={styles.cancelledTitle}>Cancelled</Text>
          {cancelled.map((subscription) => (
            <Pressable
              key={subscription.id}
              accessibilityRole="button"
              accessibilityLabel={`Open ${subscription.name}`}
              onPress={() => onOpen(subscription.id)}
              style={({ pressed }) => [styles.row, styles.cancelledRow, pressed && styles.pressed]}
            >
              <BrandIcon
                name={subscription.name}
                brandId={subscription.brandId}
                brandImage={subscription.brandImage}
                brandColor={subscription.brandColor}
                category={subscription.category}
                size={40}
              />
              <View style={styles.rowText}>
                <Text style={styles.name} numberOfLines={1}>
                  {subscription.name}
                </Text>
                <Text style={styles.date}>Cancelled</Text>
              </View>
              <Text style={styles.amount}>
                {formatMoney(subscription.amountCents, subscription.currency)}
              </Text>
            </Pressable>
          ))}
        </View>
      ) : null}
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    root: { width: '100%' },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: 6,
    },
    title: { color: colors.ink, fontSize: 20, fontWeight: '700', letterSpacing: -0.4 },
    sortPill: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 4,
      backgroundColor: colors.surfaceAlt,
      borderRadius: radius.full,
      paddingHorizontal: 12,
      paddingVertical: 6,
    },
    sortText: { color: colors.muted, fontSize: 13, fontWeight: '500' },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 12,
      paddingVertical: 10,
    },
    rowText: { flex: 1, gap: 2 },
    name: { color: colors.ink, fontSize: 16, fontWeight: '600', letterSpacing: -0.2 },
    date: { color: colors.muted, fontSize: 13 },
    amount: { color: colors.ink, fontSize: 16, fontWeight: '600' },
    empty: { color: colors.muted, fontSize: 14, paddingVertical: 8 },
    cancelled: { marginTop: 14, gap: 2 },
    cancelledTitle: { color: colors.muted, fontSize: 14, fontWeight: '600', marginBottom: 2 },
    cancelledRow: { opacity: 0.62 },
    pressed: { opacity: 0.65 },
  });
}
