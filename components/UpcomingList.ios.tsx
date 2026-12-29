import {
  Button,
  HStack,
  Image,
  Menu,
  RNHostView,
  Spacer,
  Text,
  VStack,
} from '@expo/ui/swift-ui';
import {
  background,
  font,
  foregroundStyle,
  frame,
  lineLimit,
  onTapGesture,
  opacity,
  padding,
  shapes,
} from '@expo/ui/swift-ui/modifiers';
import { useState } from 'react';
import { BrandIcon } from '@/components/BrandIcon';
import { iosSecondary, useIosPalette } from '@/components/native/ios';
import type { Subscription } from '@/db/schema';
import {
  formatRenewalDay,
  sortUpcoming,
  upcomingSchedule,
  type UpcomingSort,
} from '@/lib/calendar-view';
import { formatMoney } from '@/lib/money';

const SORT_LABELS: Record<UpcomingSort, string> = {
  date: 'By date',
  price: 'By price',
  name: 'By name',
};

const SORT_OPTIONS: UpcomingSort[] = ['date', 'price', 'name'];

interface UpcomingListProps {
  subscriptions: Subscription[];
  today: string;
  onOpen: (id: number) => void;
  limit?: number;
  showSort?: boolean;
  title?: string;
  cancelled?: Subscription[];
}

export function UpcomingList({
  subscriptions,
  today,
  onOpen,
  limit,
  showSort = true,
  title = 'Upcoming',
  cancelled = [],
}: UpcomingListProps) {
  const palette = useIosPalette();
  const [sort, setSort] = useState<UpcomingSort>('date');
  const sorted = sortUpcoming(upcomingSchedule(subscriptions, today), sort);
  const visible = limit === undefined ? sorted : sorted.slice(0, limit);

  return (
    <VStack spacing={0} alignment="leading" modifiers={[frame({ maxWidth: 9999 })]}>
      <HStack spacing={0} modifiers={[frame({ maxWidth: 9999 }), padding({ bottom: 6 })]}>
        <Text
          modifiers={[
            font({ size: 20, weight: 'bold', design: 'rounded' }),
            foregroundStyle(palette.ink),
          ]}
        >
          {title}
        </Text>
        <Spacer />
        {showSort ? (
          <Menu
            label={
              <HStack
                spacing={4}
                modifiers={[
                  padding({ horizontal: 12, vertical: 6 }),
                  background(palette.surfaceAlt, shapes.capsule()),
                ]}
              >
                <Text modifiers={[font({ size: 13, weight: 'medium' }), foregroundStyle(palette.muted)]}>
                  {SORT_LABELS[sort]}
                </Text>
                <Image systemName="chevron.down" size={12} color={palette.muted} />
              </HStack>
            }
          >
            {SORT_OPTIONS.map((option) => (
              <Button
                key={option}
                label={SORT_LABELS[option]}
                onPress={() => setSort(option)}
              />
            ))}
          </Menu>
        ) : null}
      </HStack>

      {visible.length === 0 ? (
        <Text
          modifiers={[
            font({ size: 14 }),
            foregroundStyle(iosSecondary),
            padding({ vertical: 8 }),
          ]}
        >
          No upcoming renewals.
        </Text>
      ) : (
        visible.map(({ subscription, date }) => (
          <HStack
            key={subscription.id}
            spacing={12}
            modifiers={[
              frame({ maxWidth: 9999 }),
              padding({ vertical: 10 }),
              onTapGesture(() => onOpen(subscription.id)),
            ]}
          >
            <RNHostView matchContents>
              <BrandIcon
                name={subscription.name}
                brandId={subscription.brandId}
                brandImage={subscription.brandImage}
                brandColor={subscription.brandColor}
                category={subscription.category}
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
                {subscription.name}
              </Text>
              <Text
                modifiers={[
                  font({ size: 13 }),
                  foregroundStyle(iosSecondary),
                  lineLimit(1),
                ]}
              >
                {formatRenewalDay(date, today)}
              </Text>
            </VStack>
            <Spacer />
            <Text modifiers={[font({ size: 16, weight: 'semibold' }), foregroundStyle(palette.ink)]}>
              {formatMoney(subscription.amountCents, subscription.currency)}
            </Text>
          </HStack>
        ))
      )}

      {cancelled.length > 0 ? (
        <VStack spacing={0} alignment="leading" modifiers={[frame({ maxWidth: 9999 }), padding({ top: 14 })]}>
          <Text
            modifiers={[
              font({ size: 14, weight: 'semibold' }),
              foregroundStyle(iosSecondary),
              padding({ bottom: 2 }),
            ]}
          >
            Cancelled
          </Text>
          {cancelled.map((subscription) => (
            <HStack
              key={subscription.id}
              spacing={12}
              modifiers={[
                frame({ maxWidth: 9999 }),
                padding({ vertical: 10 }),
                opacity(0.62),
                onTapGesture(() => onOpen(subscription.id)),
              ]}
            >
              <RNHostView matchContents>
                <BrandIcon
                  name={subscription.name}
                  brandId={subscription.brandId}
                  brandImage={subscription.brandImage}
                  brandColor={subscription.brandColor}
                  category={subscription.category}
                  size={40}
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
                  {subscription.name}
                </Text>
                <Text modifiers={[font({ size: 13 }), foregroundStyle(iosSecondary)]}>Cancelled</Text>
              </VStack>
              <Spacer />
              <Text modifiers={[font({ size: 16, weight: 'semibold' }), foregroundStyle(palette.ink)]}>
                {formatMoney(subscription.amountCents, subscription.currency)}
              </Text>
            </HStack>
          ))}
        </VStack>
      ) : null}
    </VStack>
  );
}
