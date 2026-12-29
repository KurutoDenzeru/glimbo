import {
  Button,
  HStack,
  List,
  Picker,
  RNHostView,
  Section,
  Spacer,
  SwipeActions,
  Text,
  VStack,
} from '@expo/ui/swift-ui';
import {
  buttonStyle,
  font,
  foregroundStyle,
  listStyle,
  onTapGesture,
  pickerStyle,
  tag,
} from '@expo/ui/swift-ui/modifiers';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Alert } from 'react-native';
import { BrandIcon } from '@/components/BrandIcon';
import { IosHost, iosSecondary, useIosPalette } from '@/components/native/ios';
import { useApp } from '@/lib/app-context';
import { formatShortDate, monthlyEquivalentCents, renewalLabel, todayISO } from '@/lib/billing';
import { tapHaptic } from '@/lib/haptics';
import { formatMoney } from '@/lib/money';
import type { Subscription } from '@/db/schema';

type Filter = 'active' | 'all' | 'cancelled';

export function SubscriptionsScreen() {
  const router = useRouter();
  const palette = useIosPalette();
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
    <IosHost>
      <List modifiers={[listStyle('insetGrouped')]}>
        <Section>
          <Button
            label="Add subscription"
            systemImage="plus"
            onPress={() => router.push('/subscription/new')}
            modifiers={[buttonStyle('borderedProminent')]}
          />
        </Section>
        <Section>
          <Picker
            label="Show"
            selection={filter}
            onSelectionChange={(value) => setFilter(value as Filter)}
            modifiers={[pickerStyle('segmented')]}
          >
            <Text modifiers={[tag('active')]}>Active</Text>
            <Text modifiers={[tag('all')]}>All</Text>
            <Text modifiers={[tag('cancelled')]}>Cancelled</Text>
          </Picker>
        </Section>
        <Section title={`${visible.length} subscription${visible.length === 1 ? '' : 's'}`}>
          {visible.length === 0 ? (
            <Text modifiers={[font({ size: 14 }), foregroundStyle(iosSecondary)]}>
              {filter === 'cancelled' ? 'No cancelled subscriptions.' : 'No subscriptions yet.'}
            </Text>
          ) : (
            <List.ForEach
              data={visible}
              keyExtractor={(row) => String(row.id)}
              recycling={false}
            >
              {({ item: row }) => (
                <SwipeActions>
                  <HStack
                    spacing={12}
                    modifiers={[onTapGesture(() => router.push(`/subscription/${row.id}`))]}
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
                    <VStack spacing={2} alignment="leading">
                      <Text modifiers={[font({ size: 15, weight: 'semibold' }), foregroundStyle(palette.ink)]}>
                        {row.name}
                      </Text>
                      <Text modifiers={[font({ size: 12 }), foregroundStyle(iosSecondary)]}>
                        {row.category} · {row.billingCycle}
                        {row.status === 'active'
                          ? ` · ${renewalLabel(row.nextRenewalDate, today)}`
                          : ` · ended ${formatShortDate(row.nextRenewalDate)}`}
                      </Text>
                    </VStack>
                    <Spacer />
                    <VStack spacing={2} alignment="trailing">
                      <Text modifiers={[font({ size: 14, weight: 'semibold' }), foregroundStyle(palette.ink)]}>
                        {formatMoney(row.amountCents, row.currency)}
                      </Text>
                      <Text modifiers={[font({ size: 11 }), foregroundStyle(iosSecondary)]}>
                        {row.billingCycle === 'monthly'
                          ? 'per month'
                          : `${formatMoney(monthlyEquivalentCents(row.amountCents, row.billingCycle), row.currency)} / mo`}
                      </Text>
                    </VStack>
                  </HStack>
                  <SwipeActions.Actions edge="trailing" allowsFullSwipe={false}>
                    {row.status === 'active' ? (
                      <Button
                        label="Cancel"
                        role="destructive"
                        onPress={() => cancel(row)}
                      />
                    ) : (
                      <Button
                        label="Reactivate"
                        onPress={() => {
                          reactivateSubscription(row.id).then(() => tapHaptic());
                        }}
                      />
                    )}
                    <Button
                      label="Delete"
                      systemImage="trash"
                      role="destructive"
                      onPress={() => confirmDelete(row)}
                    />
                  </SwipeActions.Actions>
                </SwipeActions>
              )}
            </List.ForEach>
          )}
        </Section>
      </List>
    </IosHost>
  );
}
