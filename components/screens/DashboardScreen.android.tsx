import {
  Button,
  Card,
  Column,
  Icon,
  IconButton,
  LazyColumn,
  RNHostView,
  Row,
  Text,
} from '@expo/ui/jetpack-compose';
import {
  clickable,
  fillMaxWidth,
  padding,
  paddingAll,
  weight,
} from '@expo/ui/jetpack-compose/modifiers';
import AddIcon from '@expo/material-symbols/add.xml';
import BarChartIcon from '@expo/material-symbols/bar_chart.xml';
import CalendarMonthIcon from '@expo/material-symbols/calendar_month.xml';
import ChevronRightIcon from '@expo/material-symbols/chevron_right.xml';
import CreditCardIcon from '@expo/material-symbols/credit_card.xml';
import SettingsIcon from '@expo/material-symbols/settings.xml';
import { useRouter } from 'expo-router';
import { BrandIcon } from '@/components/BrandIcon';
import { AndroidHost, AndroidSectionHeader, useAndroidPalette } from '@/components/native/android';
import { useApp } from '@/lib/app-context';
import { daysUntil, formatShortDate, monthlyEquivalentCents, renewalLabel, todayISO } from '@/lib/billing';
import { formatMoney } from '@/lib/money';
import { activeSubscriptions, categoryTotals, monthlyTotalCents, nextRenewal, upcomingRenewals } from '@/lib/subscriptions';

export function DashboardScreen() {
  const router = useRouter();
  const palette = useAndroidPalette();
  const { subscriptions, settings } = useApp();
  const today = todayISO();
  const active = activeSubscriptions(subscriptions);
  const sameCurrency = subscriptions.filter((row) => row.currency === settings.currency);
  const total = monthlyTotalCents(sameCurrency);
  const categories = categoryTotals(sameCurrency).slice(0, 4);
  const next = nextRenewal(subscriptions, today);
  const upcoming = upcomingRenewals(subscriptions, 5);

  return (
    <AndroidHost forceTopInset>
      <LazyColumn
        contentPadding={{ start: 16, top: 12, end: 16, bottom: 96 }}
        verticalArrangement={{ spacedBy: 12 }}
        modifiers={[fillMaxWidth()]}
      >
        <Row
          verticalAlignment="center"
          horizontalArrangement={{ spacedBy: 12 }}
          modifiers={[fillMaxWidth()]}
        >
          <Column modifiers={[weight(1)]} verticalArrangement={{ spacedBy: 2 }}>
            <Text color={palette.ink} style={{ fontSize: 26, fontWeight: '700' }}>
              Dashboard
            </Text>
            <Text color={palette.muted} style={{ fontSize: 13 }}>
              Your subscriptions at a glance
            </Text>
          </Column>
          <IconButton onClick={() => router.push('/settings')}>
            <Icon source={SettingsIcon} size={22} tint={palette.ink} contentDescription="Settings" />
          </IconButton>
        </Row>

        {subscriptions.length === 0 ? (
          <Card modifiers={[fillMaxWidth()]}>
            <Column
              horizontalAlignment="center"
              verticalArrangement={{ spacedBy: 10 }}
              modifiers={[paddingAll(24)]}
            >
              <Text color={palette.ink} style={{ fontSize: 18, fontWeight: '600' }}>
                Start with one subscription
              </Text>
              <Text color={palette.muted} style={{ fontSize: 13 }}>
                Track renewals, spending, and reminders in one place.
              </Text>
              <Button onClick={() => router.push('/subscription/new')}>
                <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 8 }}>
                  <Icon source={AddIcon} size={18} tint={palette.onAccent} contentDescription="Add" />
                  <Text color={palette.onAccent} style={{ fontSize: 14, fontWeight: '600' }}>
                    Add subscription
                  </Text>
                </Row>
              </Button>
            </Column>
          </Card>
        ) : (
          <>
            <Card colors={{ containerColor: palette.accentSoft }} modifiers={[fillMaxWidth()]}>
              <Column verticalArrangement={{ spacedBy: 6 }} modifiers={[paddingAll(20)]}>
                <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 6 }}>
                  <Icon source={CreditCardIcon} size={14} tint={palette.accent} contentDescription="" />
                  <Text color={palette.accent} style={{ fontSize: 11, fontWeight: '700', letterSpacing: 0.8 }}>
                    MONTHLY TOTAL
                  </Text>
                </Row>
                <Text color={palette.ink} style={{ fontSize: 40, fontWeight: 'bold' }}>
                  {formatMoney(total, settings.currency)}
                </Text>
                <Text color={palette.muted} style={{ fontSize: 13 }}>
                  {active.length} active subscription{active.length === 1 ? '' : 's'} ·{' '}
                  {formatMoney(total * 12, settings.currency)} per year
                </Text>
                <Row modifiers={[padding(0, 10, 0, 0)]}>
                  <Button onClick={() => router.push('/subscription/new')}>
                    <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 8 }}>
                      <Icon source={AddIcon} size={18} tint={palette.onAccent} contentDescription="Add" />
                      <Text color={palette.onAccent} style={{ fontSize: 14, fontWeight: '600' }}>
                        Add subscription
                      </Text>
                    </Row>
                  </Button>
                </Row>
              </Column>
            </Card>

            <Card modifiers={[fillMaxWidth()]}>
              <Column verticalArrangement={{ spacedBy: 8 }} modifiers={[paddingAll(16)]}>
                <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 6 }}>
                  <Icon source={CalendarMonthIcon} size={14} tint={palette.accent} contentDescription="" />
                  <Text color={palette.muted} style={{ fontSize: 11, fontWeight: '700', letterSpacing: 0.8 }}>
                    NEXT RENEWAL
                  </Text>
                </Row>
                {next ? (
                  <Row
                    verticalAlignment="center"
                    horizontalArrangement={{ spacedBy: 12 }}
                    modifiers={[
                      fillMaxWidth(),
                      clickable(() => router.push(`/subscription/${next.id}`)),
                    ]}
                  >
                    <RNHostView matchContents>
                      <BrandIcon
                        name={next.name}
                        brandId={next.brandId}
                        brandImage={next.brandImage}
                        brandColor={next.brandColor}
                        category={next.category}
                        size={40}
                      />
                    </RNHostView>
                    <Column modifiers={[weight(1)]} verticalArrangement={{ spacedBy: 2 }}>
                      <Text color={palette.ink} style={{ fontSize: 17, fontWeight: '600' }}>
                        {next.name}
                      </Text>
                      <Text color={palette.muted} style={{ fontSize: 12 }}>
                        {formatShortDate(next.nextRenewalDate)} · {formatMoney(next.amountCents, next.currency)} /{' '}
                        {next.billingCycle}
                      </Text>
                    </Column>
                    <Text
                      color={daysUntil(next.nextRenewalDate, today) <= 3 ? palette.warning : palette.success}
                      style={{ fontSize: 11, fontWeight: '700' }}
                    >
                      {renewalLabel(next.nextRenewalDate, today)}
                    </Text>
                  </Row>
                ) : (
                  <Text color={palette.muted} style={{ fontSize: 14 }}>
                    No upcoming renewals.
                  </Text>
                )}
              </Column>
            </Card>

            <Card modifiers={[fillMaxWidth()]}>
              <Column modifiers={[paddingAll(16)]}>
                <AndroidSectionHeader icon={CalendarMonthIcon} title="Upcoming renewals" color={palette.ink} />
                {upcoming.length === 0 ? (
                  <Text color={palette.muted} style={{ fontSize: 14 }} modifiers={[padding(0, 8, 0, 0)]}>
                    Nothing scheduled yet.
                  </Text>
                ) : (
                  upcoming.map((row) => (
                    <Row
                      key={row.id}
                      verticalAlignment="center"
                      horizontalArrangement={{ spacedBy: 12 }}
                      modifiers={[
                        fillMaxWidth(),
                        clickable(() => router.push(`/subscription/${row.id}`)),
                        padding(0, 12, 0, 12),
                      ]}
                    >
                      <RNHostView matchContents>
                        <BrandIcon
                          name={row.name}
                          brandId={row.brandId}
                          brandImage={row.brandImage}
                          brandColor={row.brandColor}
                          category={row.category}
                          size={36}
                        />
                      </RNHostView>
                      <Column modifiers={[weight(1)]} verticalArrangement={{ spacedBy: 2 }}>
                        <Text color={palette.ink} style={{ fontSize: 15, fontWeight: '600' }}>
                          {row.name}
                        </Text>
                        <Text color={palette.muted} style={{ fontSize: 12 }}>
                          {row.category} · {renewalLabel(row.nextRenewalDate, today)}
                        </Text>
                      </Column>
                      <Column horizontalAlignment="end" verticalArrangement={{ spacedBy: 2 }}>
                        <Text color={palette.ink} style={{ fontSize: 14, fontWeight: '600' }}>
                          {formatMoney(row.amountCents, row.currency)}
                        </Text>
                        <Text color={palette.muted} style={{ fontSize: 11 }}>
                          {formatMoney(
                            monthlyEquivalentCents(row.amountCents, row.billingCycle),
                            row.currency,
                          )}{' '}
                          / mo
                        </Text>
                      </Column>
                      <Icon source={ChevronRightIcon} size={18} tint={palette.muted} contentDescription="Open" />
                    </Row>
                  ))
                )}
              </Column>
            </Card>

            {categories.length > 0 ? (
              <Card modifiers={[fillMaxWidth()]}>
                <Column verticalArrangement={{ spacedBy: 12 }} modifiers={[paddingAll(16)]}>
                  <AndroidSectionHeader icon={BarChartIcon} title="Top categories" color={palette.ink} />
                  {categories.map((item, index) => (
                    <Row
                      key={item.category}
                      verticalAlignment="center"
                      horizontalArrangement={{ spacedBy: 8 }}
                      modifiers={[fillMaxWidth()]}
                    >
                      <Text color={palette.ink} style={{ fontSize: 14 }} modifiers={[weight(1)]}>
                        {item.category}
                      </Text>
                      <Text color={palette.muted} style={{ fontSize: 13 }}>
                        {formatMoney(item.monthlyCents, settings.currency)} / mo
                      </Text>
                      <Text
                        color={palette.chart[index % palette.chart.length]}
                        style={{ fontSize: 12, fontWeight: '700' }}
                      >
                        {Math.round(item.share * 100)}%
                      </Text>
                    </Row>
                  ))}
                </Column>
              </Card>
            ) : null}
          </>
        )}
      </LazyColumn>
    </AndroidHost>
  );
}
