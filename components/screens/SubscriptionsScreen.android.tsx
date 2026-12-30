import {
  Column,
  Icon,
  IconButton,
  LazyColumn,
  RNHostView,
  Row,
  SegmentedButton,
  Shape,
  SingleChoiceSegmentedButtonRow,
  Surface,
} from '@expo/ui/jetpack-compose';
import { AppText as Text } from '@/components/native/AppText.android';
import {
  alpha,
  fillMaxSize,
  fillMaxWidth,
  padding,
  paddingAll,
  weight,
} from '@expo/ui/jetpack-compose/modifiers';
import AddIcon from '@expo/material-symbols/add.xml';
import ChevronRightIcon from '@expo/material-symbols/chevron_right.xml';
import SettingsIcon from '@expo/material-symbols/settings.xml';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { BrandIcon } from '@/components/BrandIcon';
import { AndroidHost, useAndroidPalette } from '@/components/native/android';
import type { Subscription } from '@/db/schema';
import { useApp } from '@/lib/app-context';
import { formatShortDate, monthlyEquivalentCents, renewalLabel, todayISO } from '@/lib/billing';
import { formatMoney } from '@/lib/money';
import { useResponsiveLayout } from '@/lib/responsive';
import { activeSubscriptions, monthlyTotalCents } from '@/lib/subscriptions';
import { useAnimatedNumber } from '@/lib/use-animated-number';

type Filter = 'all' | 'active' | 'cancelled';

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'cancelled', label: 'Cancelled' },
];

export function SubscriptionsScreen() {
  const router = useRouter();
  const palette = useAndroidPalette();
  const { subscriptions, settings } = useApp();
  const [filter, setFilter] = useState<Filter>('all');
  const layout = useResponsiveLayout();
  const side = Math.max(layout.gutter, (layout.width - layout.contentWidth) / 2);
  const today = todayISO();
  const active = activeSubscriptions(subscriptions);
  const cancelled = subscriptions.filter((row) => row.status === 'cancelled');
  const inCurrency = subscriptions.filter((row) => row.currency === settings.currency);
  const total = monthlyTotalCents(inCurrency);
  const animatedTotal = useAnimatedNumber(total);
  const visible = subscriptions.filter((row) => {
    if (filter === 'all') return true;
    return row.status === filter;
  });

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
            Glimbo
          </Text>
          <IconButton onClick={() => router.push('/subscription/new')}>
            <Icon source={AddIcon} size={24} tint={palette.ink} contentDescription="Add subscription" />
          </IconButton>
        </Row>

        <LazyColumn
          contentPadding={{ start: side, top: 8, end: side, bottom: 100 }}
          verticalArrangement={{ spacedBy: 14 }}
          modifiers={[weight(1), fillMaxWidth()]}
        >
          <Column
            horizontalAlignment="center"
            verticalArrangement={{ spacedBy: 2 }}
            modifiers={[fillMaxWidth()]}
          >
            <Text
              color={palette.ink}
              style={{ fontSize: 40, fontWeight: 'bold', textAlign: 'center' }}
              modifiers={[fillMaxWidth()]}
            >
              {formatMoney(animatedTotal, settings.currency)}
            </Text>
            <Text color={palette.muted} style={{ fontSize: 14 }}>
              Monthly total
            </Text>
            <Text color={palette.muted} style={{ fontSize: 12 }}>
              {active.length} active · {cancelled.length} cancelled
            </Text>
          </Column>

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
            <Surface
              color={palette.surface}
              shape={Shape.RoundedCorner({ cornerRadii: { topStart: 24, topEnd: 24, bottomStart: 24, bottomEnd: 24 } })}
              border={{ width: 1, color: palette.hairline }}
              modifiers={[fillMaxWidth()]}
            >
              <Column
                horizontalAlignment="center"
                verticalArrangement={{ spacedBy: 8 }}
                modifiers={[paddingAll(20), fillMaxWidth()]}
              >
                <Text color={palette.ink} style={{ fontSize: 16, fontWeight: '600' }}>
                  {filter === 'cancelled' ? 'No cancelled subscriptions' : 'No subscriptions yet'}
                </Text>
                <Text color={palette.muted} style={{ fontSize: 13, textAlign: 'center' }}>
                  Add a subscription to track its renewal and calendar reminder.
                </Text>
              </Column>
            </Surface>
          ) : (
            visible.map((row) => (
              <SubscriptionRow
                key={row.id}
                row={row}
                today={today}
                onOpen={() => router.push(`/subscription/${row.id}`)}
              />
            ))
          )}
        </LazyColumn>
      </Column>
    </AndroidHost>
  );
}

function SubscriptionRow({
  row,
  today,
  onOpen,
}: {
  row: Subscription;
  today: string;
  onOpen: () => void;
}) {
  const palette = useAndroidPalette();
  const active = row.status === 'active';
  const subtitle = `${row.category}${row.plan ? ` · ${row.plan}` : ''} · ${
    active ? renewalLabel(row.nextRenewalDate, today) : `Cancelled ${formatShortDate(row.nextRenewalDate)}`
  }`;

  return (
    <Surface
      color={palette.surface}
      shape={Shape.RoundedCorner({ cornerRadii: { topStart: 20, topEnd: 20, bottomStart: 20, bottomEnd: 20 } })}
      border={{ width: 1, color: palette.hairline }}
      onClick={onOpen}
      modifiers={[fillMaxWidth(), alpha(active ? 1 : 0.62)]}
    >
      <Row
        verticalAlignment="center"
        horizontalArrangement={{ spacedBy: 12 }}
        modifiers={[fillMaxWidth(), padding(14, 12, 14, 12)]}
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
        <Column modifiers={[weight(1)]} verticalArrangement={{ spacedBy: 2 }}>
          <Text color={palette.ink} style={{ fontSize: 16, fontWeight: '600' }}>
            {row.name}
          </Text>
          <Text color={palette.muted} style={{ fontSize: 12 }}>
            {subtitle}
          </Text>
        </Column>
        <Column horizontalAlignment="end" verticalArrangement={{ spacedBy: 2 }}>
          <Text color={palette.ink} style={{ fontSize: 15, fontWeight: '600' }}>
            {formatMoney(row.amountCents, row.currency)}
          </Text>
          <Text color={palette.muted} style={{ fontSize: 11 }}>
            {row.billingCycle === 'monthly'
              ? 'per month'
              : `${formatMoney(monthlyEquivalentCents(row.amountCents, row.billingCycle), row.currency)} / mo`}
          </Text>
        </Column>
        <Icon source={ChevronRightIcon} size={18} tint={palette.muted} contentDescription="Open" />
      </Row>
    </Surface>
  );
}
