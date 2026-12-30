import {
  Box,
  Button,
  Card,
  Column,
  Icon,
  IconButton,
  LazyColumn,
  Row,
} from '@expo/ui/jetpack-compose';
import { AppText as Text } from '@/components/native/AppText.android';
import {
  fillMaxSize,
  fillMaxWidth,
  clickable,
  onGloballyPositioned,
  padding,
  paddingAll,
  weight,
} from '@expo/ui/jetpack-compose/modifiers';
import AddIcon from '@expo/material-symbols/add.xml';
import SettingsIcon from '@expo/material-symbols/settings.xml';
import { useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { RenewalCalendar } from '@/components/RenewalCalendar';
import { UpcomingList } from '@/components/UpcomingList';
import { AndroidHost, useAndroidPalette } from '@/components/native/android';
import { useApp } from '@/lib/app-context';
import { todayISO } from '@/lib/billing';
import { monthOf, monthSummary, monthTitle, type MonthCursor } from '@/lib/calendar-view';
import { formatMoney } from '@/lib/money';
import { useResponsiveLayout } from '@/lib/responsive';
import { useAnimatedNumber } from '@/lib/use-animated-number';

export function DashboardScreen() {
  const router = useRouter();
  const palette = useAndroidPalette();
  const { subscriptions, settings, rescheduleSubscription } = useApp();
  const today = todayISO();
  const [cursor, setCursor] = useState<MonthCursor>(() => monthOf(today));
  const [scrolled, setScrolled] = useState(false);
  const layout = useResponsiveLayout();
  const side = Math.max(layout.gutter, (layout.width - layout.contentWidth) / 2);
  const scrollThreshold = Math.min(layout.height * 0.62, 560);
  const inCurrency = subscriptions.filter((row) => row.currency === settings.currency);
  const summary = monthSummary(inCurrency, today, cursor);
  const animatedAmount = useAnimatedNumber(summary.amountCents);
  const month = monthTitle(cursor);
  const headerTitle = scrolled ? `${month.month} ${month.year}` : 'Dashboard';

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
            {headerTitle}
          </Text>
          <IconButton onClick={() => router.push('/subscription/new')}>
            <Icon source={AddIcon} size={24} tint={palette.ink} contentDescription="Add subscription" />
          </IconButton>
        </Row>

        <LazyColumn
          contentPadding={{ start: side, top: 8, end: side, bottom: 100 }}
          verticalArrangement={{ spacedBy: 18 }}
          modifiers={[weight(1), fillMaxWidth()]}
        >
          <Column
            horizontalAlignment="center"
            verticalArrangement={{ spacedBy: 18 }}
            modifiers={[fillMaxWidth()]}
          >
            <Column
              horizontalAlignment="center"
              verticalArrangement={{ spacedBy: 2 }}
              modifiers={[
                fillMaxWidth(),
                clickable(() =>
                  router.push(`/month-summary?year=${cursor.year}&month=${cursor.month}` as Href),
                ),
              ]}
            >
              <Text
                color={palette.ink}
                style={{ fontSize: 44, fontWeight: 'bold', textAlign: 'center' }}
                modifiers={[fillMaxWidth()]}
              >
                {formatMoney(animatedAmount, settings.currency)}
              </Text>
              <Text color={palette.muted} style={{ fontSize: 14 }}>
                {summary.label}
              </Text>
            </Column>

            <RenewalCalendar
              subscriptions={subscriptions}
              today={today}
              cursor={cursor}
              onChangeCursor={setCursor}
              onOpen={(id) => router.push(`/subscription/${id}`)}
              onMove={(id, dateISO) => void rescheduleSubscription(id, dateISO)}
              onAddAtDate={(dateISO) =>
                router.push({ pathname: '/subscription/new', params: { date: dateISO } })
              }
              onOpenDay={(dateISO) => router.push(`/day/${dateISO}` as Href)}
            />
          </Column>

          <Box
            modifiers={[
              fillMaxWidth(),
              onGloballyPositioned((layout) => {
                const next = layout.y < scrollThreshold;
                setScrolled((previous) => (previous === next ? previous : next));
              }),
            ]}
          >
          {subscriptions.length === 0 ? (
            <Card colors={{ containerColor: palette.surface }} modifiers={[fillMaxWidth()]}>
              <Column
                horizontalAlignment="center"
                verticalArrangement={{ spacedBy: 8 }}
                modifiers={[paddingAll(20), fillMaxWidth()]}
              >
                <Text color={palette.ink} style={{ fontSize: 17, fontWeight: '600' }}>
                  Start with one subscription
                </Text>
                <Text color={palette.muted} style={{ fontSize: 13, textAlign: 'center' }}>
                  Track renewals, spending, and reminders in one place.
                </Text>
                <Button onClick={() => router.push('/subscription/new')}>
                  <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 8 }}>
                    <Icon source={AddIcon} size={18} tint={palette.onAccent} contentDescription="" />
                    <Text color={palette.onAccent} style={{ fontSize: 14, fontWeight: '600' }}>
                      Add subscription
                    </Text>
                  </Row>
                </Button>
              </Column>
            </Card>
          ) : (
            <UpcomingList
              subscriptions={subscriptions}
              today={today}
              limit={5}
              month={cursor}
              onOpen={(id) => router.push(`/subscription/${id}`)}
            />
          )}
          </Box>
        </LazyColumn>
      </Column>
    </AndroidHost>
  );
}
