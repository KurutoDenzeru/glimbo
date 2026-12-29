import { Card, Column, LazyColumn, Row, RNHostView, Text } from '@expo/ui/jetpack-compose';
import { fillMaxWidth, paddingAll, weight } from '@expo/ui/jetpack-compose/modifiers';
import CalendarMonthIcon from '@expo/material-symbols/calendar_month.xml';
import PieChartIcon from '@expo/material-symbols/pie_chart.xml';
import { CategoryIcon } from '@/components/BrandIcon';
import { AndroidHost, AndroidSectionHeader, useAndroidPalette } from '@/components/native/android';
import { SpendBarChart } from '@/components/SpendBarChart';
import { useApp } from '@/lib/app-context';
import { todayISO } from '@/lib/billing';
import { formatMoney } from '@/lib/money';
import { categoryTotals, forecastMonths } from '@/lib/subscriptions';

export function ChartsScreen() {
  const palette = useAndroidPalette();
  const { subscriptions, settings } = useApp();
  const rows = subscriptions.filter((row) => row.currency === settings.currency);
  const categories = categoryTotals(rows);
  const forecast = forecastMonths(rows, todayISO(), 6);
  const shortMoney = (cents: number) => {
    const value = cents / 100;
    return value >= 1000 ? `$${(value / 1000).toFixed(1)}k` : `$${Math.round(value)}`;
  };

  return (
    <AndroidHost forceTopInset>
      <LazyColumn
        contentPadding={{ start: 16, top: 16, end: 16, bottom: 96 }}
        verticalArrangement={{ spacedBy: 12 }}
        modifiers={[fillMaxWidth()]}
      >
        {categories.length === 0 ? (
          <Card modifiers={[fillMaxWidth()]}>
            <Column modifiers={[paddingAll(20)]} verticalArrangement={{ spacedBy: 8 }}>
              <Text color={palette.ink} style={{ fontSize: 16, fontWeight: '600' }}>
                No spending data yet
              </Text>
              <Text color={palette.muted} style={{ fontSize: 14 }}>
                Add an active subscription to see category and monthly spend charts.
              </Text>
            </Column>
          </Card>
        ) : (
          <>
            <Card modifiers={[fillMaxWidth()]}>
              <Column modifiers={[paddingAll(16)]} verticalArrangement={{ spacedBy: 12 }}>
                <AndroidSectionHeader icon={PieChartIcon} title="Monthly spend by category" color={palette.ink} />
                <RNHostView matchContents={{ vertical: true }} modifiers={[fillMaxWidth()]}>
                  <SpendBarChart
                    data={categories.map((item, index) => ({
                      label: item.category.slice(0, 6),
                      value: item.monthlyCents,
                      color: palette.chart[index % palette.chart.length],
                    }))}
                    color={palette.accent}
                    labelColor={palette.muted}
                    gridColor={palette.hairline}
                    formatValue={shortMoney}
                  />
                </RNHostView>
                {categories.map((item, index) => (
                  <Row
                    key={item.category}
                    verticalAlignment="center"
                    horizontalArrangement={{ spacedBy: 8 }}
                    modifiers={[fillMaxWidth()]}
                  >
                    <RNHostView matchContents>
                      <CategoryIcon category={item.category} size={18} />
                    </RNHostView>
                    <Text
                      color={palette.ink}
                      style={{ fontSize: 13, fontWeight: '600' }}
                      modifiers={[weight(1)]}
                    >
                      {item.category}
                    </Text>
                    <Text color={palette.muted} style={{ fontSize: 12 }}>
                      {Math.round(item.share * 100)}%
                    </Text>
                    <Text color={palette.ink} style={{ fontSize: 13 }}>
                      {formatMoney(item.monthlyCents, settings.currency)} / mo
                    </Text>
                  </Row>
                ))}
              </Column>
            </Card>

            <Card modifiers={[fillMaxWidth()]}>
              <Column modifiers={[paddingAll(16)]} verticalArrangement={{ spacedBy: 12 }}>
                <AndroidSectionHeader icon={CalendarMonthIcon} title="Next 6 months of renewals" color={palette.ink} />
                <RNHostView matchContents={{ vertical: true }} modifiers={[fillMaxWidth()]}>
                  <SpendBarChart
                    data={forecast.map((item) => ({
                      label: item.label,
                      value: item.cents,
                    }))}
                    color={palette.accent}
                    labelColor={palette.muted}
                    gridColor={palette.hairline}
                    formatValue={shortMoney}
                  />
                </RNHostView>
                <Text color={palette.muted} style={{ fontSize: 13 }}>
                  Projected charges from active subscriptions in {settings.currency}.
                </Text>
              </Column>
            </Card>
          </>
        )}
      </LazyColumn>
    </AndroidHost>
  );
}
