import {
  Button,
  Card,
  Column,
  Icon,
  IconButton,
  LazyColumn,
  RNHostView,
  Row,
  SegmentedButton,
  SingleChoiceSegmentedButtonRow,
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
import CancelIcon from '@expo/material-symbols/cancel.xml';
import DeleteIcon from '@expo/material-symbols/delete.xml';
import RefreshIcon from '@expo/material-symbols/refresh.xml';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';
import { BrandIcon } from '@/components/BrandIcon';
import { AndroidHost, useAndroidPalette } from '@/components/native/android';
import { useApp } from '@/lib/app-context';
import { formatShortDate, monthlyEquivalentCents, renewalLabel, todayISO } from '@/lib/billing';
import { tapHaptic } from '@/lib/haptics';
import { formatMoney } from '@/lib/money';
import type { Subscription } from '@/db/schema';

type Filter = 'active' | 'all' | 'cancelled';

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'active', label: 'Active' },
  { value: 'all', label: 'All' },
  { value: 'cancelled', label: 'Cancelled' },
];

export function SubscriptionsScreen() {
  const router = useRouter();
  const palette = useAndroidPalette();
  const { subscriptions, cancelSubscription, reactivateSubscription, removeSubscription } = useApp();
  const [filter, setFilter] = useState<Filter>('active');
  const today = todayISO();

  const visible = subscriptions.filter((row) => {
    if (filter === 'all') return true;
    return row.status === filter;
  });

  function confirmDelete(row: Subscription) {
    Alert.alert('Delete subscription?', 'This removes its price history and calendar event.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          removeSubscription(row.id);
        },
      },
    ]);
  }

  function cancel(row: Subscription) {
    cancelSubscription(row.id).then(() => tapHaptic());
  }

  return (
    <AndroidHost forceTopInset>
      <LazyColumn
        contentPadding={{ start: 16, top: 16, end: 16, bottom: 96 }}
        verticalArrangement={{ spacedBy: 12 }}
        modifiers={[fillMaxWidth()]}
      >
        <Button onClick={() => router.push('/subscription/new')} modifiers={[fillMaxWidth()]}>
          <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 8 }}>
            <Icon source={AddIcon} size={18} tint={palette.onAccent} contentDescription="Add" />
            <Text color={palette.onAccent} style={{ fontSize: 14, fontWeight: '600' }}>
              Add subscription
            </Text>
          </Row>
        </Button>

        <SingleChoiceSegmentedButtonRow modifiers={[fillMaxWidth()]}>
          {FILTERS.map((item) => (
            <SegmentedButton
              key={item.value}
              selected={filter === item.value}
              onClick={() => setFilter(item.value)}
              modifiers={[weight(1)]}
            >
              <SegmentedButton.Label>
                <Text style={{ fontSize: 12 }}>{item.label}</Text>
              </SegmentedButton.Label>
            </SegmentedButton>
          ))}
        </SingleChoiceSegmentedButtonRow>

        {visible.length === 0 ? (
          <Card modifiers={[fillMaxWidth()]}>
            <Column modifiers={[paddingAll(20)]} verticalArrangement={{ spacedBy: 8 }}>
              <Text color={palette.ink} style={{ fontSize: 16, fontWeight: '600' }}>
                {filter === 'cancelled' ? 'No cancelled subscriptions' : 'No subscriptions yet'}
              </Text>
              <Text color={palette.muted} style={{ fontSize: 13 }}>
                Add a subscription to track its renewal and calendar reminder.
              </Text>
            </Column>
          </Card>
        ) : (
          visible.map((row) => (
            <Card key={row.id} modifiers={[fillMaxWidth()]}>
              <Row
                verticalAlignment="center"
                horizontalArrangement={{ spacedBy: 8 }}
                modifiers={[
                  fillMaxWidth(),
                  clickable(() => router.push(`/subscription/${row.id}`)),
                  padding(16, 12, 4, 12),
                ]}
              >
                <RNHostView matchContents>
                  <BrandIcon
                    name={row.name}
                    brandId={row.brandId}
                    brandImage={row.brandImage}
                    brandColor={row.brandColor}
                    category={row.category}
                    size={40}
                  />
                </RNHostView>
                <Column modifiers={[weight(1)]} verticalArrangement={{ spacedBy: 2 }}>
                  <Text color={palette.ink} style={{ fontSize: 15, fontWeight: '600' }}>
                    {row.name}
                  </Text>
                  <Text color={palette.muted} style={{ fontSize: 12 }}>
                    {row.category} · {row.billingCycle}
                    {row.status === 'active'
                      ? ` · ${renewalLabel(row.nextRenewalDate, today)}`
                      : ` · ended ${formatShortDate(row.nextRenewalDate)}`}
                  </Text>
                  <Text color={palette.ink} style={{ fontSize: 14, fontWeight: '600' }}>
                    {formatMoney(row.amountCents, row.currency)}
                    <Text color={palette.muted} style={{ fontSize: 11 }}>
                      {' '}
                      / {row.billingCycle === 'monthly' ? 'mo' : formatMoney(monthlyEquivalentCents(row.amountCents, row.billingCycle), row.currency) + ' / mo'}
                    </Text>
                  </Text>
                </Column>
                {row.status === 'active' ? (
                  <IconButton onClick={() => cancel(row)}>
                    <Icon source={CancelIcon} size={20} tint={palette.muted} contentDescription="Cancel subscription" />
                  </IconButton>
                ) : (
                  <IconButton onClick={() => reactivateSubscription(row.id).then(() => tapHaptic())}>
                    <Icon source={RefreshIcon} size={20} tint={palette.accent} contentDescription="Reactivate subscription" />
                  </IconButton>
                )}
                <IconButton onClick={() => confirmDelete(row)}>
                  <Icon source={DeleteIcon} size={20} tint={palette.danger} contentDescription="Delete subscription" />
                </IconButton>
              </Row>
            </Card>
          ))
        )}
      </LazyColumn>
    </AndroidHost>
  );
}
