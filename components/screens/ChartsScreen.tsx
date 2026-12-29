import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { BrandIcon, CategoryIcon } from '@/components/BrandIcon';
import { SpendBarChart } from '@/components/SpendBarChart';
import { StickyHeader } from '@/components/StickyHeader';
import { BodyText, Card, EmptyState, SectionTitle } from '@/components/WebUI';
import { useRouter } from 'expo-router';
import { useApp } from '@/lib/app-context';
import { todayISO } from '@/lib/billing';
import { formatMoney } from '@/lib/money';
import {
  activeSubscriptions,
  categoryTotals,
  forecastMonths,
  monthlyRanking,
  monthlyTotalCents,
} from '@/lib/subscriptions';
import { useWebColors } from '@/lib/web-theme';
import { spacing, type ThemeColors } from '@/lib/theme';

export function ChartsScreen() {
  const router = useRouter();
  const colors = useWebColors();
  const { subscriptions, settings } = useApp();
  const rows = subscriptions.filter((row) => row.currency === settings.currency);
  const categories = categoryTotals(rows);
  const forecast = forecastMonths(rows, todayISO(), 6);
  const active = activeSubscriptions(rows);
  const monthly = monthlyTotalCents(rows);
  const yearly = monthly * 12;
  const average = active.length > 0 ? Math.round(monthly / active.length) : 0;
  const ranking = monthlyRanking(rows).slice(0, 5);
  const styles = createStyles(colors);
  const shortMoney = (cents: number) => {
    const value = cents / 100;
    return value >= 1000 ? `$${(value / 1000).toFixed(1)}k` : `$${Math.round(value)}`;
  };

  return (
    <View style={styles.root}>
      <StickyHeader
        title="Charts"
        maxWidth={720}
        onSettings={() => router.push('/settings')}
        onAdd={() => router.push('/subscription/new')}
      />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={styles.scrollContent}>
        <View style={styles.inner}>
          <View style={styles.stats}>
            <StatCard label="Monthly spend" value={formatMoney(monthly, settings.currency)} />
            <StatCard label="Yearly projection" value={formatMoney(yearly, settings.currency)} />
            <StatCard label="Active subscriptions" value={String(active.length)} />
            <StatCard label="Average each" value={formatMoney(average, settings.currency)} />
          </View>

          {categories.length === 0 ? (
            <Card>
              <EmptyState
                icon="bar-chart-outline"
                title="No spending data yet"
                body="Add an active subscription to see category and monthly spend charts."
              />
            </Card>
          ) : (
            <>
              <Card>
                <SectionTitle icon="bar-chart-outline">Monthly spend by category</SectionTitle>
                <SpendBarChart
                  data={categories.map((item, index) => ({
                    label: item.category.slice(0, 6),
                    value: item.monthlyCents,
                    color: colors.chart[index % colors.chart.length],
                  }))}
                  color={colors.accent}
                  labelColor={colors.muted}
                  gridColor={colors.hairline}
                  formatValue={shortMoney}
                />
                <View style={{ gap: spacing.sm }}>
                  {categories.map((item, index) => (
                    <View key={item.category} style={styles.legendRow}>
                      <CategoryIcon category={item.category} size={18} />
                      <Text style={styles.legendName}>{item.category}</Text>
                      <BodyText muted size={13}>
                        {Math.round(item.share * 100)}%
                      </BodyText>
                      <Text style={styles.legendAmount}>
                        {formatMoney(item.monthlyCents, settings.currency)} / mo
                      </Text>
                    </View>
                  ))}
                </View>
              </Card>

              <Card>
                <SectionTitle icon="calendar-outline">Next 6 months of renewals</SectionTitle>
                <SpendBarChart
                  data={forecast.map((item) => ({
                    label: item.label,
                    value: item.cents,
                  }))}
                  color={colors.accent}
                  labelColor={colors.muted}
                  gridColor={colors.hairline}
                  formatValue={shortMoney}
                />
                <BodyText muted size={13}>
                  Projected charges from active subscriptions in {settings.currency}.
                </BodyText>
              </Card>

              {ranking.length > 0 ? (
                <Card>
                  <SectionTitle icon="list-outline">Largest subscriptions</SectionTitle>
                  <View style={{ gap: 2 }}>
                    {ranking.map((item, index) => (
                      <View key={item.subscription.id} style={styles.rankRow}>
                        <Text style={styles.rankNumber}>{index + 1}</Text>
                        <BrandIcon
                          name={item.subscription.name}
                          brandId={item.subscription.brandId}
                          brandImage={item.subscription.brandImage}
                          brandColor={item.subscription.brandColor}
                          category={item.subscription.category}
                          size={36}
                        />
                        <View style={{ flex: 1, gap: 1 }}>
                          <Text style={styles.rankName} numberOfLines={1}>
                            {item.subscription.name}
                          </Text>
                          <Text style={styles.rankMeta} numberOfLines={1}>
                            {item.subscription.category}
                          </Text>
                        </View>
                        <View style={{ alignItems: 'flex-end', gap: 1 }}>
                          <Text style={styles.rankAmount}>
                            {formatMoney(item.monthlyCents, settings.currency)}
                          </Text>
                          <Text style={styles.rankMeta}>
                            {monthly > 0 ? `${Math.round((item.monthlyCents / monthly) * 100)}% of spend` : ''}
                          </Text>
                        </View>
                      </View>
                    ))}
                  </View>
                </Card>
              ) : null}
            </>
          )}
        </View>
      </ScrollView>
    </View>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  const colors = useWebColors();
  return (
    <View
      style={[
        stylesBase.stat,
        { backgroundColor: colors.surface, borderColor: colors.hairline },
      ]}
    >
      <Text style={[stylesBase.statLabel, { color: colors.muted }]}>{label}</Text>
      <Text style={[stylesBase.statValue, { color: colors.ink }]}>{value}</Text>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    scrollContent: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 120 },
    inner: { width: '100%', maxWidth: 720, alignSelf: 'center', gap: 16 },
    stats: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
    legendRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    legendName: { color: colors.ink, fontSize: 14, fontWeight: '500', flex: 1 },
    legendAmount: { color: colors.ink, fontSize: 13, fontWeight: '600' },
    rankRow: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 8 },
    rankNumber: { color: colors.muted, fontSize: 12, fontWeight: '600', width: 14 },
    rankName: { color: colors.ink, fontSize: 14, fontWeight: '600' },
    rankMeta: { color: colors.muted, fontSize: 11 },
    rankAmount: { color: colors.ink, fontSize: 14, fontWeight: '600' },
  });
}

const stylesBase = StyleSheet.create({
  stat: {
    flex: 1,
    minWidth: 150,
    borderWidth: 1,
    borderRadius: 20,
    padding: 14,
    gap: 4,
  },
  statLabel: { fontSize: 12, fontWeight: '500' },
  statValue: { fontSize: 20, fontWeight: '700' },
});
