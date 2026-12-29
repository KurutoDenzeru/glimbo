import { StyleSheet, Text, View } from 'react-native';
import { CategoryIcon } from '@/components/BrandIcon';
import { SpendBarChart } from '@/components/SpendBarChart';
import { BodyText, Card, EmptyState, Page, SectionTitle } from '@/components/WebUI';
import { useApp } from '@/lib/app-context';
import { todayISO } from '@/lib/billing';
import { formatMoney } from '@/lib/money';
import { categoryTotals, forecastMonths } from '@/lib/subscriptions';
import { useWebColors } from '@/lib/web-theme';
import { spacing, type ThemeColors } from '@/lib/theme';

export function ChartsScreen() {
  const colors = useWebColors();
  const { subscriptions, settings } = useApp();
  const rows = subscriptions.filter((row) => row.currency === settings.currency);
  const categories = categoryTotals(rows);
  const forecast = forecastMonths(rows, todayISO(), 6);
  const styles = createStyles(colors);
  const shortMoney = (cents: number) => {
    const value = cents / 100;
    return value >= 1000 ? `$${(value / 1000).toFixed(1)}k` : `$${Math.round(value)}`;
  };

  return (
    <Page title="Charts" subtitle="Where your subscription money goes">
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
                  <Text style={[styles.legendName, { color: colors.ink }]}>{item.category}</Text>
                  <BodyText muted size={13}>
                    {Math.round(item.share * 100)}%
                  </BodyText>
                  <Text style={[styles.legendAmount, { color: colors.ink }]}>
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
        </>
      )}
    </Page>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    legendRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    dot: { width: 10, height: 10, borderRadius: 5 },
    legendName: { fontSize: 14, fontWeight: '500', flex: 1 },
    legendAmount: { fontSize: 13, fontWeight: '600' },
  });
}
