import {
  Button,
  HStack,
  Image,
  RNHostView,
  ScrollView,
  Spacer,
  Text,
  VStack,
} from '@expo/ui/swift-ui';
import {
  background,
  buttonStyle,
  font,
  foregroundStyle,
  frame,
  padding,
  shapes,
} from '@expo/ui/swift-ui/modifiers';
import { Ionicons } from '@expo/vector-icons';
import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { Alert, Pressable } from 'react-native';
import { BrandIcon } from '@/components/BrandIcon';
import { IosHost, iosSecondary, useIosPalette } from '@/components/native/ios';
import { useApp } from '@/lib/app-context';
import { listPriceHistory } from '@/db/queries';
import { formatLongDate, monthlyEquivalentCents, renewalLabel, todayISO } from '@/lib/billing';
import { saveHaptic, tapHaptic } from '@/lib/haptics';
import { formatMoney } from '@/lib/money';
import { priceChange } from '@/lib/subscriptions';
import { REMINDER_MODE_LABELS } from '@/lib/validation';

export function DetailScreen() {
  const router = useRouter();
  const palette = useIosPalette();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { subscriptions, settings, cancelSubscription, reactivateSubscription, removeSubscription } = useApp();
  const subscription = subscriptions.find((row) => row.id === Number(id));

  if (!subscription) {
    return (
      <IosHost>
        <VStack spacing={12} alignment="leading" modifiers={[padding({ all: 20 })]}>
          <Text modifiers={[font({ size: 18, weight: 'semibold' }), foregroundStyle(palette.ink)]}>
            Subscription not found
          </Text>
          <Text modifiers={[font({ size: 14 }), foregroundStyle(iosSecondary)]}>
            It may have been deleted.
          </Text>
          <Button
            label="Back to subscriptions"
            onPress={() => router.replace('/subscriptions')}
            modifiers={[buttonStyle('borderedProminent')]}
          />
        </VStack>
      </IosHost>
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
      <IosHost>
        <ScrollView>
        <VStack
          spacing={16}
          alignment="leading"
          modifiers={[padding({ top: 16, leading: 16, trailing: 16, bottom: 96 })]}
        >
          <VStack
            spacing={6}
            alignment="leading"
            modifiers={[
              frame({ maxWidth: 9999, alignment: 'leading' }),
              padding({ all: 20 }),
              background(palette.surface, shapes.roundedRectangle({ cornerRadius: 20 })),
            ]}
          >
            <HStack spacing={12}>
              <RNHostView matchContents>
                <BrandIcon
                  name={subscription.name}
                  brandId={subscription.brandId}
                  brandImage={subscription.brandImage}
                  brandColor={subscription.brandColor}
                  category={subscription.category}
                  size={52}
                />
              </RNHostView>
              <VStack spacing={2} alignment="leading">
                <Text modifiers={[font({ size: 20, weight: 'bold' }), foregroundStyle(palette.ink)]}>
                  {subscription.name}
                </Text>
                <Text modifiers={[font({ size: 13 }), foregroundStyle(iosSecondary)]}>
                  {subscription.category}
                </Text>
              </VStack>
            </HStack>
            <HStack spacing={10}>
              <Text modifiers={[font({ size: 32, weight: 'bold', design: 'rounded' }), foregroundStyle(palette.ink)]}>
                {formatMoney(subscription.amountCents, subscription.currency)}
              </Text>
              <Spacer />
              <Text
                modifiers={[
                  font({ size: 12, weight: 'semibold' }),
                  foregroundStyle(active ? palette.success : palette.danger),
                ]}
              >
                {active ? 'Active' : 'Cancelled'}
              </Text>
            </HStack>
            <Text modifiers={[font({ size: 14 }), foregroundStyle(iosSecondary)]}>
              {formatMoney(
                monthlyEquivalentCents(subscription.amountCents, subscription.billingCycle),
                subscription.currency,
              )}{' '}
              per month
            </Text>
            {change.increased && change.previousCents !== null ? (
              <Text modifiers={[font({ size: 13, weight: 'semibold' }), foregroundStyle(palette.warning)]}>
                Price increased from {formatMoney(change.previousCents, subscription.currency)} (+
                {formatMoney(change.deltaCents, subscription.currency)}).
              </Text>
            ) : null}
            <HStack spacing={8} modifiers={[padding({ top: 8 })]}>
              <Button
                label="Edit"
                systemImage="pencil"
                onPress={() => router.push(`/subscription/${subscription.id}/edit`)}
                modifiers={[buttonStyle('borderedProminent')]}
              />
            </HStack>
          </VStack>

          <VStack
            spacing={0}
            alignment="leading"
            modifiers={[
              frame({ maxWidth: 9999, alignment: 'leading' }),
              padding({ all: 16 }),
              background(palette.surface, shapes.roundedRectangle({ cornerRadius: 20 })),
            ]}
          >
            <HStack spacing={8}>
              <Image systemName="arrow.triangle.2.circlepath" size={16} color={palette.accent} />
              <Text modifiers={[font({ size: 16, weight: 'semibold' }), foregroundStyle(palette.ink)]}>
                Renewal
              </Text>
            </HStack>
            {rows.map((row) => (
              <HStack
                key={row.label}
                spacing={12}
                modifiers={[frame({ maxWidth: 9999 }), padding({ vertical: 8 })]}
              >
                <Text modifiers={[font({ size: 13 }), foregroundStyle(iosSecondary)]}>{row.label}</Text>
                <Spacer />
                <Text modifiers={[font({ size: 13 }), foregroundStyle(palette.ink)]}>{row.value}</Text>
              </HStack>
            ))}
          </VStack>

          <VStack
            spacing={8}
            alignment="leading"
            modifiers={[
              frame({ maxWidth: 9999, alignment: 'leading' }),
              padding({ all: 16 }),
              background(palette.surface, shapes.roundedRectangle({ cornerRadius: 20 })),
            ]}
          >
            <HStack spacing={8}>
              <Image systemName="clock.arrow.circlepath" size={16} color={palette.accent} />
              <Text modifiers={[font({ size: 16, weight: 'semibold' }), foregroundStyle(palette.ink)]}>
                Price history
              </Text>
            </HStack>
            {history.length === 0 ? (
              <Text modifiers={[font({ size: 13 }), foregroundStyle(iosSecondary)]}>
                No price changes recorded.
              </Text>
            ) : (
              history.map((entry) => (
                <HStack key={entry.id} spacing={12} modifiers={[frame({ maxWidth: 9999 })]}>
                  <Text modifiers={[font({ size: 13 }), foregroundStyle(iosSecondary)]}>
                    {formatLongDate(entry.effectiveDate)}
                  </Text>
                  <Spacer />
                  <Text modifiers={[font({ size: 13 }), foregroundStyle(palette.ink)]}>
                    {formatMoney(entry.amountCents, subscription.currency)}
                  </Text>
                </HStack>
              ))
            )}
          </VStack>

        </VStack>
      </ScrollView>
    </IosHost>
    </>
  );
}
