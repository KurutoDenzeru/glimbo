import {
  Button,
  Column,
  DropdownMenu,
  DropdownMenuItem,
  Icon,
  RNHostView,
  Row,
  Shape,
} from '@expo/ui/jetpack-compose';
import { AppText as Text } from '@/components/native/AppText.android';
import {
  clickable,
  fillMaxWidth,
  padding,
  weight,
} from '@expo/ui/jetpack-compose/modifiers';
import ArrowDropDownIcon from '@expo/material-symbols/arrow_drop_down.xml';
import CheckIcon from '@expo/material-symbols/check.xml';
import { useState } from 'react';
import { BrandIcon } from '@/components/BrandIcon';
import { useAndroidPalette } from '@/components/native/android';
import { useApp } from '@/lib/app-context';
import type { Subscription } from '@/db/schema';
import {
  formatRenewalDay,
  monthOf,
  monthSchedule,
  sortUpcoming,
  upcomingSchedule,
  type MonthCursor,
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
  month?: MonthCursor;
}

export function UpcomingList({
  subscriptions,
  today,
  onOpen,
  limit,
  showSort = true,
  title,
  cancelled = [],
  month,
}: UpcomingListProps) {
  const palette = useAndroidPalette();
  const { settings } = useApp();
  const [sort, setSort] = useState<UpcomingSort>(settings.defaultSort);
  const [menuOpen, setMenuOpen] = useState(false);
  const source = month ? monthSchedule(subscriptions, today, month) : upcomingSchedule(subscriptions, today);
  const sorted = sortUpcoming(source, sort);
  const current = monthOf(today);
  const isPast = month
    ? month.year < current.year || (month.year === current.year && month.month < current.month)
    : false;
  const heading = title ?? (isPast ? 'Scheduled' : 'Upcoming');
  const visible = limit === undefined ? sorted : sorted.slice(0, limit);

  return (
    <Column modifiers={[fillMaxWidth()]}>
      <Row
        verticalAlignment="center"
        modifiers={[fillMaxWidth(), padding(0, 0, 0, 6)]}
      >
        <Text
          color={palette.ink}
          style={{ fontSize: 20, fontWeight: '700', letterSpacing: -0.4 }}
          modifiers={[weight(1)]}
        >
          {heading}
        </Text>
        {showSort ? (
          <DropdownMenu
            expanded={menuOpen}
            onDismissRequest={() => setMenuOpen(false)}
            cornerRadius={16}
          >
            <DropdownMenu.Trigger>
              <Button
                onClick={() => setMenuOpen(true)}
                shape={Shape.Pill({})}
                colors={{ containerColor: palette.surfaceAlt, contentColor: palette.muted }}
                contentPadding={{ start: 12, top: 6, end: 8, bottom: 6 }}
              >
                <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 2 }}>
                  <Text color={palette.muted} style={{ fontSize: 13, fontWeight: '500' }}>
                    {SORT_LABELS[sort]}
                  </Text>
                  <Icon source={ArrowDropDownIcon} size={18} tint={palette.muted} contentDescription="" />
                </Row>
              </Button>
            </DropdownMenu.Trigger>
            <DropdownMenu.Items>
              {SORT_OPTIONS.map((option) => (
                <DropdownMenuItem
                  key={option}
                  onClick={() => {
                    setMenuOpen(false);
                    setSort(option);
                  }}
                >
                  {option === sort ? (
                    <DropdownMenuItem.LeadingIcon>
                      <Icon source={CheckIcon} size={18} tint={palette.accent} contentDescription="" />
                    </DropdownMenuItem.LeadingIcon>
                  ) : null}
                  <DropdownMenuItem.Text>
                    <Text>{SORT_LABELS[option]}</Text>
                  </DropdownMenuItem.Text>
                </DropdownMenuItem>
              ))}
            </DropdownMenu.Items>
          </DropdownMenu>
        ) : null}
      </Row>

      {visible.length === 0 ? (
        <Text color={palette.muted} style={{ fontSize: 14 }} modifiers={[padding(0, 8, 0, 8)]}>
          No upcoming renewals.
        </Text>
      ) : (
        visible.map(({ subscription, date }) => (
          <Row
            key={subscription.id}
            verticalAlignment="center"
            horizontalArrangement={{ spacedBy: 12 }}
            modifiers={[
              fillMaxWidth(),
              clickable(() => onOpen(subscription.id)),
              padding(0, 10, 0, 10),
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
            <Column modifiers={[weight(1)]} verticalArrangement={{ spacedBy: 2 }}>
              <Text color={palette.ink} style={{ fontSize: 16, fontWeight: '600' }}>
                {subscription.name}
              </Text>
              <Text color={palette.muted} style={{ fontSize: 13 }}>
                {formatRenewalDay(date, today)}
              </Text>
            </Column>
            <Text color={palette.ink} style={{ fontSize: 16, fontWeight: '600' }}>
              {formatMoney(subscription.amountCents, subscription.currency)}
            </Text>
          </Row>
        ))
      )}

      {cancelled.length > 0 ? (
        <Column modifiers={[fillMaxWidth(), padding(0, 14, 0, 0)]} verticalArrangement={{ spacedBy: 0 }}>
          <Text
            color={palette.muted}
            style={{ fontSize: 14, fontWeight: '600' }}
            modifiers={[padding(0, 0, 0, 2)]}
          >
            Cancelled
          </Text>
          {cancelled.map((subscription) => (
            <Row
              key={subscription.id}
              verticalAlignment="center"
              horizontalArrangement={{ spacedBy: 12 }}
              modifiers={[
                fillMaxWidth(),
                clickable(() => onOpen(subscription.id)),
                padding(0, 10, 0, 10),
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
              <Column modifiers={[weight(1)]} verticalArrangement={{ spacedBy: 2 }}>
                <Text color={palette.muted} style={{ fontSize: 16, fontWeight: '600' }}>
                  {subscription.name}
                </Text>
                <Text color={palette.muted} style={{ fontSize: 13 }}>
                  Cancelled
                </Text>
              </Column>
              <Text color={palette.muted} style={{ fontSize: 16, fontWeight: '600' }}>
                {formatMoney(subscription.amountCents, subscription.currency)}
              </Text>
            </Row>
          ))}
        </Column>
      ) : null}
    </Column>
  );
}
