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
import { fillMaxWidth, paddingAll, weight } from '@expo/ui/jetpack-compose/modifiers';
import AddIcon from '@expo/material-symbols/add.xml';
import SettingsIcon from '@expo/material-symbols/settings.xml';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { RenewalCalendar } from '@/components/RenewalCalendar';
import { UpcomingList } from '@/components/UpcomingList';
import { AndroidHost, useAndroidPalette } from '@/components/native/android';
import { useApp } from '@/lib/app-context';
import { todayISO } from '@/lib/billing';
import { monthOf, monthSummary, type MonthCursor } from '@/lib/calendar-view';
import { formatMoney } from '@/lib/money';

export function SubscriptionsScreen() {
  const router = useRouter();
  const palette = useAndroidPalette();
  const { subscriptions, settings } = useApp();
  const today = todayISO();
  const [cursor, setCursor] = useState<MonthCursor>(() => monthOf(today));
  const inCurrency = subscriptions.filter((row) => row.currency === settings.currency);
  const summary = monthSummary(inCurrency, today, cursor);
  const cancelled = subscriptions.filter((row) => row.status === 'cancelled');

  return (
    <AndroidHost forceTopInset>
      <LazyColumn
        contentPadding={{ start: 20, top: 4, end: 20, bottom: 100 }}
        verticalArrangement={{ spacedBy: 18 }}
        modifiers={[fillMaxWidth()]}
      >
        <Row
          verticalAlignment="center"
          horizontalArrangement={{ spacedBy: 8 }}
          modifiers={[fillMaxWidth()]}
        >
          <IconButton onClick={() => router.push('/settings')}>
            <Icon source={SettingsIcon} size={22} tint={palette.ink} contentDescription="Settings" />
          </IconButton>
          <Text
            color={palette.ink}
            style={{ fontSize: 20, fontWeight: '700', textAlign: 'center' }}
            modifiers={[weight(1)]}
          >
            Subscriptions
          </Text>
          <IconButton onClick={() => router.push('/subscription/new')}>
            <Icon source={AddIcon} size={24} tint={palette.ink} contentDescription="Add subscription" />
          </IconButton>
        </Row>

        <Column
          horizontalAlignment="center"
          verticalArrangement={{ spacedBy: 2 }}
          modifiers={[fillMaxWidth()]}
        >
          <Text
            color={palette.ink}
            style={{ fontSize: 44, fontWeight: 'bold', textAlign: 'center' }}
            modifiers={[fillMaxWidth()]}
          >
            {formatMoney(summary.amountCents, settings.currency)}
          </Text>
          <Text color={palette.muted} style={{ fontSize: 14 }}>
            {summary.label}
          </Text>
        </Column>

        <RNHostView matchContents={{ vertical: true }} modifiers={[fillMaxWidth()]}>
          <RenewalCalendar
            subscriptions={subscriptions}
            today={today}
            cursor={cursor}
            onChangeCursor={setCursor}
            onOpen={(id) => router.push(`/subscription/${id}`)}
          />
        </RNHostView>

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
          <RNHostView matchContents={{ vertical: true }} modifiers={[fillMaxWidth()]}>
            <UpcomingList
              subscriptions={subscriptions}
              today={today}
              cancelled={cancelled}
              onOpen={(id) => router.push(`/subscription/${id}`)}
            />
          </RNHostView>
        )}
      </LazyColumn>
    </AndroidHost>
  );
}
