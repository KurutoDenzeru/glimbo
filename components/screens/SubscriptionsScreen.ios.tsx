import {
  Divider,
  HStack,
  Image,
  Picker,
  RNHostView,
  ScrollView,
  Spacer,
  VStack,
} from '@expo/ui/swift-ui';
import { AppText as Text } from '@/components/native/AppText.ios';
import {
  Animation,
  animation,
  background,
  contentTransition,
  font,
  foregroundStyle,
  frame,
  glassEffect,
  lineLimit,
  monospacedDigit,
  onTapGesture,
  opacity,
  padding,
  pickerStyle,
  shapes,
  strokeBorder,
  tag,
} from '@expo/ui/swift-ui/modifiers';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { BrandIcon } from '@/components/BrandIcon';
import { IosHost, iosSecondary, useIosPalette, type IosPalette } from '@/components/native/ios';
import type { Subscription } from '@/db/schema';
import { useApp } from '@/lib/app-context';
import { formatShortDate, monthlyEquivalentCents, renewalLabel, todayISO } from '@/lib/billing';
import { formatMoney } from '@/lib/money';
import { useResponsiveLayout } from '@/lib/responsive';
import { activeSubscriptions, monthlyTotalCents } from '@/lib/subscriptions';

type Filter = 'all' | 'active' | 'cancelled';

export function SubscriptionsScreen() {
  const router = useRouter();
  const palette = useIosPalette();
  const layout = useResponsiveLayout();
  const { subscriptions, settings } = useApp();
  const [filter, setFilter] = useState<Filter>('all');
  const today = todayISO();
  const active = activeSubscriptions(subscriptions);
  const cancelled = subscriptions.filter((row) => row.status === 'cancelled');
  const inCurrency = subscriptions.filter((row) => row.currency === settings.currency);
  const total = monthlyTotalCents(inCurrency);
  const visible = subscriptions.filter((row) => {
    if (filter === 'all') return true;
    return row.status === filter;
  });

  return (
    <IosHost>
      <VStack spacing={0} modifiers={[frame({ maxWidth: 9999, maxHeight: 9999 })]}>
        <HStack
          spacing={0}
          modifiers={[
            frame({ maxWidth: 9999 }),
            padding({ top: 4 + layout.foldableTopPadding, leading: layout.gutter, trailing: layout.gutter, bottom: 8 }),
          ]}
        >
          <Image
            systemName="gearshape"
            size={21}
            color={palette.ink}
            onPress={() => router.push('/settings')}
            modifiers={[
              frame({ width: 38, height: 38 }),
              glassEffect({ glass: { variant: 'regular', interactive: true }, shape: 'circle' }),
            ]}
          />
          <Spacer />
          <Text
            modifiers={[
              font({ size: 20, weight: 'bold', design: 'rounded' }),
              foregroundStyle(palette.ink),
            ]}
          >
            Glimbo
          </Text>
          <Spacer />
          <Image
            systemName="plus"
            size={25}
            color={palette.ink}
            onPress={() => router.push('/subscription/new')}
            modifiers={[
              frame({ width: 38, height: 38 }),
              glassEffect({ glass: { variant: 'regular', interactive: true }, shape: 'circle' }),
            ]}
          />
        </HStack>

        <ScrollView>
          <VStack
            spacing={16}
            alignment="center"
            modifiers={[
              padding({ top: 8, leading: layout.gutter, trailing: layout.gutter, bottom: 100 }),
              frame({ maxWidth: layout.isWide ? 760 : 9999 }),
            ]}
          >
            <VStack spacing={2} alignment="center" modifiers={[frame({ maxWidth: 9999 })]}>
              <Text
                modifiers={[
                  font({ size: 40, weight: 'bold', design: 'rounded' }),
                  foregroundStyle(palette.ink),
                  monospacedDigit(),
                  contentTransition('numericText'),
                  animation(Animation.spring({ duration: 0.45 }), total),
                ]}
              >
                {formatMoney(total, settings.currency)}
              </Text>
              <Text modifiers={[font({ size: 15, weight: 'medium' }), foregroundStyle(iosSecondary)]}>
                Monthly total
              </Text>
              <Text modifiers={[font({ size: 13 }), foregroundStyle(iosSecondary)]}>
                {active.length} active · {cancelled.length} cancelled
              </Text>
            </VStack>

            <VStack spacing={0} modifiers={[frame({ maxWidth: 9999 })]}>
              <Picker
                label="Filter"
                selection={filter}
                onSelectionChange={(value) => setFilter(value as Filter)}
                modifiers={[pickerStyle('segmented'), frame({ maxWidth: 9999 })]}
              >
                <Text modifiers={[tag('all')]}>All</Text>
                <Text modifiers={[tag('active')]}>Active</Text>
                <Text modifiers={[tag('cancelled')]}>Cancelled</Text>
              </Picker>
            </VStack>

            {visible.length === 0 ? (
              <VStack
                spacing={8}
                alignment="center"
                modifiers={[
                  frame({ maxWidth: 9999 }),
                  padding({ all: 20 }),
                  background(palette.surface, shapes.roundedRectangle({ cornerRadius: 24 })),
                ]}
              >
                <Text modifiers={[font({ size: 16, weight: 'semibold' }), foregroundStyle(palette.ink)]}>
                  {filter === 'cancelled' ? 'No cancelled subscriptions' : 'No subscriptions yet'}
                </Text>
                <Text modifiers={[font({ size: 13 }), foregroundStyle(iosSecondary)]}>
                  Add a subscription to track its renewal and calendar reminder.
                </Text>
              </VStack>
            ) : (
              <VStack
                spacing={0}
                alignment="leading"
                modifiers={[
                  frame({ maxWidth: 9999 }),
                  background(palette.surface, shapes.roundedRectangle({ cornerRadius: 24 })),
                  strokeBorder({
                    content: palette.hairline,
                    shape: 'roundedRectangle',
                    cornerRadius: 24,
                  }),
                ]}
              >
                {visible.map((row, index) => (
                  <SubscriptionRow
                    key={row.id}
                    row={row}
                    today={today}
                    palette={palette}
                    showDivider={index > 0}
                    onOpen={() => router.push(`/subscription/${row.id}`)}
                  />
                ))}
              </VStack>
            )}
          </VStack>
        </ScrollView>
      </VStack>
    </IosHost>
  );
}

function SubscriptionRow({
  row,
  today,
  palette,
  showDivider,
  onOpen,
}: {
  row: Subscription;
  today: string;
  palette: IosPalette;
  showDivider: boolean;
  onOpen: () => void;
}) {
  const active = row.status === 'active';
  const subtitle = `${row.category}${row.plan ? ` · ${row.plan}` : ''} · ${
    active ? renewalLabel(row.nextRenewalDate, today) : `Cancelled ${formatShortDate(row.nextRenewalDate)}`
  }`;

  return (
    <VStack spacing={0} alignment="leading" modifiers={[frame({ maxWidth: 9999 })]}>
      {showDivider ? <Divider /> : null}
      <HStack
        spacing={12}
        modifiers={[
          frame({ maxWidth: 9999 }),
          padding({ horizontal: 14, vertical: 12 }),
          opacity(active ? 1 : 0.62),
          onTapGesture(onOpen),
        ]}
      >
        <RNHostView matchContents>
          <BrandIcon
            name={row.name}
            brandId={row.brandId}
            brandImage={row.brandImage}
            brandColor={row.brandColor}
            category={row.category}
            size={44}
          />
        </RNHostView>
        <VStack spacing={2} alignment="leading">
          <Text
            modifiers={[
              font({ size: 16, weight: 'semibold' }),
              foregroundStyle(palette.ink),
              lineLimit(1),
            ]}
          >
            {row.name}
          </Text>
          <Text
            modifiers={[
              font({ size: 12 }),
              foregroundStyle(iosSecondary),
              lineLimit(1),
            ]}
          >
            {subtitle}
          </Text>
        </VStack>
        <Spacer />
        <VStack spacing={2} alignment="trailing">
          <Text modifiers={[font({ size: 15, weight: 'semibold' }), foregroundStyle(palette.ink)]}>
            {formatMoney(row.amountCents, row.currency)}
          </Text>
          <Text modifiers={[font({ size: 11 }), foregroundStyle(iosSecondary)]}>
            {row.billingCycle === 'monthly'
              ? 'per month'
              : `${formatMoney(monthlyEquivalentCents(row.amountCents, row.billingCycle), row.currency)} / mo`}
          </Text>
        </VStack>
        <Image systemName="chevron.right" size={14} color={palette.muted} />
      </HStack>
    </VStack>
  );
}
