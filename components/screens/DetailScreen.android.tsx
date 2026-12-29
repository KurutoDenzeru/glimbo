import {
  Button,
  Card,
  Column,
  Icon,
  LazyColumn,
  RNHostView,
  Row,
  Text,
} from '@expo/ui/jetpack-compose';
import {
  fillMaxWidth,
  paddingAll,
  weight,
} from '@expo/ui/jetpack-compose/modifiers';
import EditIcon from '@expo/material-symbols/edit.xml';
import EventRepeatIcon from '@expo/material-symbols/event_repeat.xml';
import HistoryIcon from '@expo/material-symbols/history.xml';
import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, Pressable } from 'react-native';
import { BrandIcon } from '@/components/BrandIcon';
import { AndroidHost, AndroidSectionHeader, useAndroidPalette } from '@/components/native/android';
import { useApp } from '@/lib/app-context';
import { listPriceHistory } from '@/db/queries';
import { formatLongDate, monthlyEquivalentCents, renewalLabel, todayISO } from '@/lib/billing';
import { saveHaptic, tapHaptic } from '@/lib/haptics';
import { formatMoney } from '@/lib/money';
import { priceChange } from '@/lib/subscriptions';
import { REMINDER_MODE_LABELS } from '@/lib/validation';

export function DetailScreen() {
  const router = useRouter();
  const palette = useAndroidPalette();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { subscriptions, settings, cancelSubscription, reactivateSubscription, removeSubscription } = useApp();
  const subscription = subscriptions.find((row) => row.id === Number(id));

  if (!subscription) {
    return (
      <AndroidHost>
        <Column modifiers={[paddingAll(20)]} verticalArrangement={{ spacedBy: 12 }}>
          <Text color={palette.ink} style={{ fontSize: 18, fontWeight: '600' }}>
            Subscription not found
          </Text>
          <Text color={palette.muted} style={{ fontSize: 14 }}>
            It may have been deleted.
          </Text>
          <Button onClick={() => router.replace('/subscriptions')}>
            <Text color={palette.onAccent} style={{ fontSize: 14, fontWeight: '600' }}>
              Back to subscriptions
            </Text>
          </Button>
        </Column>
      </AndroidHost>
    );
  }

  const sub = subscription;
  const today = todayISO();
  const history = listPriceHistory(sub.id);
  const change = priceChange(sub.amountCents, history);
  const active = sub.status === 'active';

  function handleCancel() {
    cancelSubscription(sub.id).then(() => tapHaptic());
  }

  function handleReactivate() {
    reactivateSubscription(sub.id).then(() => saveHaptic());
  }

  function handleDelete() {
    Alert.alert('Delete subscription?', 'This removes the subscription, price history, and calendar event.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          removeSubscription(sub.id).then(() => {
            saveHaptic();
            router.replace('/subscriptions');
          });
        },
      },
    ]);
  }

  function openMenu() {
    Alert.alert(sub.name, undefined, [
      active
        ? { text: 'Cancel subscription', style: 'destructive', onPress: handleCancel }
        : { text: 'Reactivate', onPress: handleReactivate },
      { text: 'Delete', style: 'destructive', onPress: handleDelete },
      { text: 'Close', style: 'cancel' },
    ]);
  }

  const rows: { label: string; value: string }[] = [
    {
      label: 'Next renewal',
      value: active
        ? `${formatLongDate(subscription.nextRenewalDate)} · ${renewalLabel(subscription.nextRenewalDate, today)}`
        : 'Cancelled',
    },
    { label: 'Billing cycle', value: subscription.billingCycle },
    ...(subscription.plan ? [{ label: 'Plan or tag', value: subscription.plan }] : []),
    { label: 'Reminder', value: REMINDER_MODE_LABELS[subscription.reminderMode] },
    {
      label: 'Calendar',
      value: subscription.calendarEventId
        ? 'Event synced'
        : settings.calendarId
          ? 'No event yet'
          : 'Calendar not connected',
    },
  ];
  if (subscription.notes) rows.push({ label: 'Notes', value: subscription.notes });

  return (
    <>
      <Stack.Screen
        options={{
          headerRight: () => (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Subscription options"
              hitSlop={12}
              onPress={openMenu}
            >
              <Ionicons name="ellipsis-horizontal" size={22} color={palette.accent} />
            </Pressable>
          ),
        }}
      />
      <AndroidHost>
        <LazyColumn
        contentPadding={{ start: 16, top: 16, end: 16, bottom: 32 }}
        verticalArrangement={{ spacedBy: 12 }}
        modifiers={[fillMaxWidth()]}
      >
        <Card modifiers={[fillMaxWidth()]}>
          <Column modifiers={[paddingAll(20)]} verticalArrangement={{ spacedBy: 6 }}>
            <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 12 }}>
              <RNHostView matchContents>
                <BrandIcon
                  name={subscription.name}
                  brandId={subscription.brandId}
                  brandImage={subscription.brandImage}
                  brandColor={subscription.brandColor}
                  category={subscription.category}
                  size={48}
                />
              </RNHostView>
              <Column modifiers={[weight(1)]} verticalArrangement={{ spacedBy: 2 }}>
                <Text color={palette.ink} style={{ fontSize: 18, fontWeight: '700' }}>
                  {subscription.name}
                </Text>
                <Text color={palette.muted} style={{ fontSize: 13 }}>
                  {subscription.category}
                </Text>
              </Column>
            </Row>
            <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 10 }}>
              <Text color={palette.ink} style={{ fontSize: 32, fontWeight: 'bold' }} modifiers={[weight(1)]}>
                {formatMoney(subscription.amountCents, subscription.currency)}
              </Text>
              <Text
                color={active ? palette.success : palette.danger}
                style={{ fontSize: 12, fontWeight: '600' }}
              >
                {active ? 'Active' : 'Cancelled'}
              </Text>
            </Row>
            <Text color={palette.muted} style={{ fontSize: 14 }}>
              {formatMoney(
                monthlyEquivalentCents(subscription.amountCents, subscription.billingCycle),
                subscription.currency,
              )}{' '}
              per month
            </Text>
            {change.increased && change.previousCents !== null ? (
              <Text color={palette.warning} style={{ fontSize: 13, fontWeight: '600' }}>
                Price increased from {formatMoney(change.previousCents, subscription.currency)} (+
                {formatMoney(change.deltaCents, subscription.currency)}).
              </Text>
            ) : null}
            <Row>
              <Button onClick={() => router.push(`/subscription/${subscription.id}/edit`)}>
                <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 8 }}>
                  <Icon source={EditIcon} size={16} tint={palette.onAccent} contentDescription="" />
                  <Text color={palette.onAccent} style={{ fontSize: 14, fontWeight: '600' }}>
                    Edit
                  </Text>
                </Row>
              </Button>
            </Row>
          </Column>
        </Card>

        <Card modifiers={[fillMaxWidth()]}>
          <Column modifiers={[paddingAll(16)]} verticalArrangement={{ spacedBy: 10 }}>
            <AndroidSectionHeader icon={EventRepeatIcon} title="Renewal" color={palette.ink} />
            {rows.map((row) => (
              <Row
                key={row.label}
                verticalAlignment="top"
                horizontalArrangement={{ spacedBy: 12 }}
                modifiers={[fillMaxWidth()]}
              >
                <Text color={palette.muted} style={{ fontSize: 13 }} modifiers={[weight(1)]}>
                  {row.label}
                </Text>
                <Text color={palette.ink} style={{ fontSize: 13, textAlign: 'right' }} modifiers={[weight(2)]}>
                  {row.value}
                </Text>
              </Row>
            ))}
          </Column>
        </Card>

        <Card modifiers={[fillMaxWidth()]}>
          <Column modifiers={[paddingAll(16)]} verticalArrangement={{ spacedBy: 8 }}>
            <AndroidSectionHeader icon={HistoryIcon} title="Price history" color={palette.ink} />
            {history.length === 0 ? (
              <Text color={palette.muted} style={{ fontSize: 13 }}>
                No price changes recorded.
              </Text>
            ) : (
              history.map((entry) => (
                <Row
                  key={entry.id}
                  verticalAlignment="center"
                  horizontalArrangement={{ spacedBy: 12 }}
                  modifiers={[fillMaxWidth()]}
                >
                  <Text color={palette.muted} style={{ fontSize: 13 }} modifiers={[weight(1)]}>
                    {formatLongDate(entry.effectiveDate)}
                  </Text>
                  <Text color={palette.ink} style={{ fontSize: 13 }}>
                    {formatMoney(entry.amountCents, subscription.currency)}
                  </Text>
                </Row>
              ))
            )}
          </Column>
        </Card>

        </LazyColumn>
      </AndroidHost>
    </>
  );
}
