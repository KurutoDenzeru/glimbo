import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { BrandIcon } from '@/components/BrandIcon';
import { StickyHeader } from '@/components/StickyHeader';
import { Chip } from '@/components/WebUI';
import { useApp } from '@/lib/app-context';
import { formatShortDate, monthlyEquivalentCents, renewalLabel, todayISO } from '@/lib/billing';
import { formatMoney } from '@/lib/money';
import { activeSubscriptions, monthlyTotalCents } from '@/lib/subscriptions';
import { useAnimatedNumber } from '@/lib/use-animated-number';
import { useWebColors } from '@/lib/web-theme';
import { radius, spacing, type ThemeColors } from '@/lib/theme';

type Filter = 'all' | 'active' | 'cancelled';

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'cancelled', label: 'Cancelled' },
];

export function SubscriptionsScreen() {
  const router = useRouter();
  const colors = useWebColors();
  const { subscriptions, settings } = useApp();
  const [filter, setFilter] = useState<Filter>('all');
  const today = todayISO();
  const active = activeSubscriptions(subscriptions);
  const cancelled = subscriptions.filter((row) => row.status === 'cancelled');
  const inCurrency = subscriptions.filter((row) => row.currency === settings.currency);
  const total = monthlyTotalCents(inCurrency);
  const animatedTotal = useAnimatedNumber(total);
  const visible = subscriptions.filter((row) => {
    if (filter === 'all') return true;
    return row.status === filter;
  });
  const styles = createStyles(colors);

  return (
    <View style={styles.root}>
      <StickyHeader
        title="Subscriptions"
        onSettings={() => router.push('/settings')}
        onAdd={() => router.push('/subscription/new')}
      />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.scrollContent}>
        <View style={styles.inner}>
          <View style={styles.hero}>
            <Text style={styles.amount} numberOfLines={1} adjustsFontSizeToFit>
              {formatMoney(animatedTotal, settings.currency)}
            </Text>
            <Text style={styles.caption}>Monthly total</Text>
            <Text style={styles.subcaption}>
              {active.length} active · {cancelled.length} cancelled
            </Text>
          </View>

          <View style={styles.filters}>
            {FILTERS.map((item) => (
              <Chip
                key={item.value}
                label={item.label}
                selected={filter === item.value}
                onPress={() => setFilter(item.value)}
              />
            ))}
          </View>

          {visible.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>
                {filter === 'cancelled' ? 'No cancelled subscriptions' : 'No subscriptions yet'}
              </Text>
              <Text style={styles.emptyBody}>
                Add a subscription to track its renewal and calendar reminder.
              </Text>
            </View>
          ) : (
            <View style={{ gap: 10 }}>
              {visible.map((row) => {
                const isActive = row.status === 'active';
                return (
                  <Pressable
                    key={row.id}
                    accessibilityRole="button"
                    accessibilityLabel={`Open ${row.name}`}
                    onPress={() => router.push(`/subscription/${row.id}`)}
                    style={({ pressed }) => [
                      styles.row,
                      !isActive && styles.cancelledRow,
                      pressed && styles.pressed,
                    ]}
                  >
                    <BrandIcon
                      name={row.name}
                      brandId={row.brandId}
                      brandImage={row.brandImage}
                      brandColor={row.brandColor}
                      category={row.category}
                      size={44}
                    />
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={styles.name} numberOfLines={1}>
                        {row.name}
                      </Text>
                      <Text style={styles.subtitle} numberOfLines={1}>
                        {row.category}
                        {row.plan ? ` · ${row.plan}` : ''} ·{' '}
                        {isActive
                          ? renewalLabel(row.nextRenewalDate, today)
                          : `Cancelled ${formatShortDate(row.nextRenewalDate)}`}
                      </Text>
                    </View>
                    <View style={{ alignItems: 'flex-end', gap: 2 }}>
                      <Text style={styles.rowAmount}>
                        {formatMoney(row.amountCents, row.currency)}
                      </Text>
                      <Text style={styles.rowMeta}>
                        {row.billingCycle === 'monthly'
                          ? 'per month'
                          : `${formatMoney(monthlyEquivalentCents(row.amountCents, row.billingCycle), row.currency)} / mo`}
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={16} color={colors.muted} />
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    scrollContent: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 120 },
    inner: { width: '100%', maxWidth: 560, alignSelf: 'center', gap: 18 },
    hero: { alignItems: 'center', gap: 2, paddingTop: 2 },
    amount: {
      color: colors.ink,
      fontSize: 40,
      fontWeight: '700',
      letterSpacing: -1.4,
      textAlign: 'center',
    },
    caption: { color: colors.muted, fontSize: 15, fontWeight: '500' },
    subcaption: { color: colors.muted, fontSize: 13 },
    filters: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      padding: 14,
      borderRadius: radius.lg,
      borderWidth: 1,
      backgroundColor: colors.surface,
      borderColor: colors.hairline,
    },
    cancelledRow: { opacity: 0.62 },
    name: { color: colors.ink, fontSize: 16, fontWeight: '600', letterSpacing: -0.2 },
    subtitle: { color: colors.muted, fontSize: 13 },
    rowAmount: { color: colors.ink, fontSize: 15, fontWeight: '600' },
    rowMeta: { color: colors.muted, fontSize: 11 },
    emptyCard: {
      backgroundColor: colors.surface,
      borderColor: colors.hairline,
      borderWidth: 1,
      borderRadius: 24,
      padding: spacing.xl,
      alignItems: 'center',
      gap: spacing.sm,
    },
    emptyTitle: { color: colors.ink, fontSize: 17, fontWeight: '600' },
    emptyBody: { color: colors.muted, fontSize: 14, textAlign: 'center' },
    pressed: { opacity: 0.7 },
  });
}
