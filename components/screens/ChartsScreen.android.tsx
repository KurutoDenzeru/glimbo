import {
  Card,
  Column,
  Icon,
  IconButton,
  LazyColumn,
  RNHostView,
  Row,
  Shape,
  Surface,
} from '@expo/ui/jetpack-compose';
import { AppText as Text } from '@/components/native/AppText.android';
import {
  fillMaxSize,
  fillMaxWidth,
  padding,
  paddingAll,
  weight,
} from '@expo/ui/jetpack-compose/modifiers';
import AddIcon from '@expo/material-symbols/add.xml';
import CalendarMonthIcon from '@expo/material-symbols/calendar_month.xml';
import PieChartIcon from '@expo/material-symbols/pie_chart.xml';
import SettingsIcon from '@expo/material-symbols/settings.xml';
import { useRouter } from 'expo-router';
import { BrandIcon, CategoryIcon } from '@/components/BrandIcon';
import { AndroidHost, AndroidSectionHeader, useAndroidPalette } from '@/components/native/android';
import { SpendBarChart } from '@/components/SpendBarChart';
import { useApp } from '@/lib/app-context';
import { todayISO } from '@/lib/billing';
import { formatMoney } from '@/lib/money';
import { useResponsiveLayout } from '@/lib/responsive';
import {
  activeSubscriptions,
  categoryTotals,
  forecastMonths,
  monthlyRanking,
  monthlyTotalCents,
} from '@/lib/subscriptions';

export function ChartsScreen() {
  const router = useRouter();
  const palette = useAndroidPalette();
  const { subscriptions, settings } = useApp();
  const layout = useResponsiveLayout();
  const side = Math.max(layout.gutter, (layout.width - layout.contentWidth) / 2);
  const rows = subscriptions.filter((row) => row.currency === settings.currency);
  const categories = categoryTotals(rows);
  const forecast = forecastMonths(rows, todayISO(), 6);
  const active = activeSubscriptions(rows);
  const monthly = monthlyTotalCents(rows);
  const yearly = monthly * 12;
  const average = active.length > 0 ? Math.round(monthly / active.length) : 0;
  const ranking = monthlyRanking(rows).slice(0, 5);
  const shortMoney = (cents: number) => {
    const value = cents / 100;
    return value >= 1000 ? `$${(value / 1000).toFixed(1)}k` : `$${Math.round(value)}`;
  };

  return (
    <AndroidHost forceTopInset>
      <Column modifiers={[fillMaxSize()]}>
        <Row
          verticalAlignment="center"
          modifiers={[fillMaxWidth(), padding(side, 4, side, 8)]}
        >
          <IconButton onClick={() => router.push('/settings')}>
            <Icon source={SettingsIcon} size={22} tint={palette.ink} contentDescription="Settings" />
          </IconButton>
          <Text
            color={palette.ink}
            style={{ fontSize: 20, fontWeight: '700', textAlign: 'center' }}
            modifiers={[weight(1)]}
          >
            Glimbo
          </Text>
          <IconButton onClick={() => router.push('/subscription/new')}>
            <Icon source={AddIcon} size={24} tint={palette.ink} contentDescription="Add subscription" />
          </IconButton>
        </Row>

        <LazyColumn
          contentPadding={{ start: side, top: 8, end: side, bottom: 100 }}
          verticalArrangement={{ spacedBy: 12 }}
          modifiers={[weight(1), fillMaxWidth()]}
        >
          <Row horizontalArrangement={{ spacedBy: 10 }} modifiers={[fillMaxWidth()]}>
            <StatCard label="Monthly spend" value={formatMoney(monthly, settings.currency)} />
            <StatCard label="Yearly projection" value={formatMoney(yearly, settings.currency)} />
          </Row>
          <Row horizontalArrangement={{ spacedBy: 10 }} modifiers={[fillMaxWidth()]}>
            <StatCard label="Active subscriptions" value={String(active.length)} />
            <StatCard label="Average each" value={formatMoney(average, settings.currency)} />
          </Row>

          {categories.length === 0 ? (
            <Card colors={{ containerColor: palette.surface }} modifiers={[fillMaxWidth()]}>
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
              <Card colors={{ containerColor: palette.surface }} modifiers={[fillMaxWidth()]}>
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

              <Card colors={{ containerColor: palette.surface }} modifiers={[fillMaxWidth()]}>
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

              {ranking.length > 0 ? (
                <Card colors={{ containerColor: palette.surface }} modifiers={[fillMaxWidth()]}>
                  <Column modifiers={[paddingAll(16)]} verticalArrangement={{ spacedBy: 2 }}>
                    <Text color={palette.ink} style={{ fontSize: 16, fontWeight: '600' }}>
                      Largest subscriptions
                    </Text>
                    {ranking.map((item, index) => (
                      <Row
                        key={item.subscription.id}
                        verticalAlignment="center"
                        horizontalArrangement={{ spacedBy: 10 }}
                        modifiers={[fillMaxWidth(), padding(0, 8, 0, 8)]}
                      >
                        <Text color={palette.muted} style={{ fontSize: 12, fontWeight: '600' }}>
                          {String(index + 1)}
                        </Text>
                        <RNHostView matchContents>
                          <BrandIcon
                            name={item.subscription.name}
                            brandId={item.subscription.brandId}
                            brandImage={item.subscription.brandImage}
                            brandColor={item.subscription.brandColor}
                            category={item.subscription.category}
                            size={36}
                          />
                        </RNHostView>
                        <Column modifiers={[weight(1)]} verticalArrangement={{ spacedBy: 1 }}>
                          <Text color={palette.ink} style={{ fontSize: 14, fontWeight: '600' }}>
                            {item.subscription.name}
                          </Text>
                          <Text color={palette.muted} style={{ fontSize: 11 }}>
                            {item.subscription.category}
                          </Text>
                        </Column>
                        <Column horizontalAlignment="end" verticalArrangement={{ spacedBy: 1 }}>
                          <Text color={palette.ink} style={{ fontSize: 14, fontWeight: '600' }}>
                            {formatMoney(item.monthlyCents, settings.currency)}
                          </Text>
                          <Text color={palette.muted} style={{ fontSize: 11 }}>
                            {monthly > 0 ? `${Math.round((item.monthlyCents / monthly) * 100)}% of spend` : ''}
                          </Text>
                        </Column>
                      </Row>
                    ))}
                  </Column>
                </Card>
              ) : null}
            </>
          )}
        </LazyColumn>
      </Column>
    </AndroidHost>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  const palette = useAndroidPalette();
  return (
    <Surface
      color={palette.surface}
      shape={Shape.RoundedCorner({ cornerRadii: { topStart: 20, topEnd: 20, bottomStart: 20, bottomEnd: 20 } })}
      border={{ width: 1, color: palette.hairline }}
      modifiers={[weight(1)]}
    >
      <Column modifiers={[paddingAll(14)]} verticalArrangement={{ spacedBy: 4 }}>
        <Text color={palette.muted} style={{ fontSize: 12, fontWeight: '500' }}>
          {label}
        </Text>
        <Text color={palette.ink} style={{ fontSize: 20, fontWeight: 'bold' }}>
          {value}
        </Text>
      </Column>
    </Surface>
  );
}
