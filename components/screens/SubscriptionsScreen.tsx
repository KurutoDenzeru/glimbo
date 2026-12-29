import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BrandIcon } from '@/components/BrandIcon';
import { Badge, BodyText, Button, Card, Chip, EmptyState, Page } from '@/components/WebUI';
import { useApp } from '@/lib/app-context';
import { formatShortDate, monthlyEquivalentCents, renewalLabel, todayISO } from '@/lib/billing';
import { formatMoney } from '@/lib/money';
import { useWebColors } from '@/lib/web-theme';
import { spacing, type ThemeColors } from '@/lib/theme';

type Filter = 'active' | 'all' | 'cancelled';

export function SubscriptionsScreen() {
  const router = useRouter();
  const colors = useWebColors();
  const { subscriptions } = useApp();
  const [filter, setFilter] = useState<Filter>('active');
  const today = todayISO();
  const styles = createStyles(colors);

  const visible = subscriptions.filter((row) => {
    if (filter === 'all') return true;
    return row.status === filter;
  });

  return (
    <Page
      title="Subscriptions"
      subtitle={`${subscriptions.length} total · ${subscriptions.filter((row) => row.status === 'active').length} active`}
      action={<Button label="Add" icon="add" onPress={() => router.push('/subscription/new')} />}
    >
      <View style={styles.filters}>
        <Chip label="Active" selected={filter === 'active'} onPress={() => setFilter('active')} />
        <Chip label="All" selected={filter === 'all'} onPress={() => setFilter('all')} />
        <Chip label="Cancelled" selected={filter === 'cancelled'} onPress={() => setFilter('cancelled')} />
      </View>

      {visible.length === 0 ? (
        <Card>
          <EmptyState
            icon="albums-outline"
            title={filter === 'cancelled' ? 'No cancelled subscriptions' : 'No subscriptions yet'}
            body="Add a subscription to track its renewal and calendar reminder."
            action={<Button label="Add subscription" icon="add" onPress={() => router.push('/subscription/new')} />}
          />
        </Card>
      ) : (
        <View style={{ gap: spacing.sm }}>
          {visible.map((row) => (
            <Pressable
              key={row.id}
              accessibilityRole="button"
              accessibilityLabel={`Open ${row.name}`}
              onPress={() => router.push(`/subscription/${row.id}`)}
              style={({ pressed }) => [
                styles.row,
                { backgroundColor: colors.surface, borderColor: colors.hairline, opacity: pressed ? 0.75 : 1 },
              ]}
            >
              <BrandIcon
                name={row.name}
                brandId={row.brandId}
                brandImage={row.brandImage}
                brandColor={row.brandColor}
                category={row.category}
                size={40}
              />
              <View style={{ flex: 1, gap: 2 }}>
                <View style={styles.nameLine}>
                  <Text style={[styles.name, { color: colors.ink }]} numberOfLines={1}>
                    {row.name}
                  </Text>
                  {row.status === 'cancelled' ? <Badge label="Cancelled" tone="danger" /> : null}
                </View>
                <BodyText muted size={13}>
                  {row.category} · {row.billingCycle}
                  {row.status === 'active' ? ` · ${renewalLabel(row.nextRenewalDate, today)}` : ` · ended ${formatShortDate(row.nextRenewalDate)}`}
                </BodyText>
              </View>
              <View style={{ alignItems: 'flex-end', gap: 2 }}>
                <Text style={[styles.amount, { color: colors.ink }]}>
                  {formatMoney(row.amountCents, row.currency)}
                </Text>
                <BodyText muted size={12}>
                  {row.billingCycle === 'monthly'
                    ? 'per month'
                    : `${formatMoney(monthlyEquivalentCents(row.amountCents, row.billingCycle), row.currency)} / mo`}
                </BodyText>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.muted} />
            </Pressable>
          ))}
        </View>
      )}
    </Page>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    filters: { flexDirection: 'row', gap: spacing.sm, flexWrap: 'wrap' },
    row: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.md,
      padding: spacing.lg,
      borderRadius: 18,
      borderWidth: 1,
    },
    avatar: { width: 40, height: 40, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
    avatarText: { fontSize: 16, fontWeight: '700' },
    nameLine: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    name: { fontSize: 15, fontWeight: '600', flexShrink: 1 },
    amount: { fontSize: 14, fontWeight: '600' },
  });
}
