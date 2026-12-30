import {
  Button,
  HStack,
  Image,
  ScrollView,
  Spacer,
  VStack,
} from '@expo/ui/swift-ui';
import { AppText as Text } from '@/components/native/AppText.ios';
import {
  Animation,
  animation,
  background,
  buttonStyle,
  contentTransition,
  font,
  foregroundStyle,
  frame,
  glassEffect,
  monospacedDigit,
  onTapGesture,
  padding,
  shapes,
  useScrollGeometryChange,
} from '@expo/ui/swift-ui/modifiers';
import { useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { RenewalCalendar } from '@/components/RenewalCalendar';
import { UpcomingList } from '@/components/UpcomingList';
import { IosPrimaryButton } from '@/components/native/IosPrimaryButton';
import { IosHost, iosSecondary, useIosPalette } from '@/components/native/ios';
import { useApp } from '@/lib/app-context';
import { todayISO } from '@/lib/billing';
import { monthOf, monthSummary, monthTitle, type MonthCursor } from '@/lib/calendar-view';
import { formatMoney } from '@/lib/money';
import { useResponsiveLayout } from '@/lib/responsive';

export function DashboardScreen() {
  const router = useRouter();
  const palette = useIosPalette();
  const layout = useResponsiveLayout();
  const { subscriptions, settings, rescheduleSubscription } = useApp();
  const today = todayISO();
  const [cursor, setCursor] = useState<MonthCursor>(() => monthOf(today));
  const [scrolled, setScrolled] = useState(false);
  const scrollGeometry = useScrollGeometryChange((geometry) => {
    const next = geometry.contentOffsetY > 16;
    setScrolled((previous) => (previous === next ? previous : next));
  });
  const inCurrency = subscriptions.filter((row) => row.currency === settings.currency);
  const summary = monthSummary(inCurrency, today, cursor);
  const month = monthTitle(cursor);
  const headerTitle = scrolled ? `${month.month} ${month.year}` : 'Dashboard';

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
            {headerTitle}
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

        <ScrollView modifiers={scrollGeometry ? [scrollGeometry] : []}>
          <VStack
            spacing={18}
            alignment="center"
            modifiers={[
              padding({ top: 8, leading: layout.gutter, trailing: layout.gutter, bottom: 100 }),
              frame({ maxWidth: layout.isWide ? 760 : 9999 }),
            ]}
          >
            <VStack
              spacing={2}
              alignment="center"
              modifiers={[
                frame({ maxWidth: 9999 }),
                onTapGesture(() =>
                  router.push(`/month-summary?year=${cursor.year}&month=${cursor.month}` as Href),
                ),
              ]}
            >
              <Text
                modifiers={[
                  font({ size: 46, weight: 'bold', design: 'rounded' }),
                  foregroundStyle(palette.ink),
                  monospacedDigit(),
                  contentTransition('numericText'),
                  animation(Animation.spring({ duration: 0.45 }), summary.amountCents),
                ]}
              >
                {formatMoney(summary.amountCents, settings.currency)}
              </Text>
              <Text modifiers={[font({ size: 15, weight: 'medium' }), foregroundStyle(iosSecondary)]}>
                {summary.label}
              </Text>
            </VStack>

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
            {subscriptions.length === 0 ? (
              <VStack
                spacing={10}
                alignment="center"
                modifiers={[
                  frame({ maxWidth: 9999 }),
                  padding({ all: 20 }),
                  background(palette.surface, shapes.roundedRectangle({ cornerRadius: 24 })),
                ]}
              >
                <Text
                  modifiers={[
                    font({ size: 17, weight: 'semibold' }),
                    foregroundStyle(palette.ink),
                  ]}
                >
                  Start with one subscription
                </Text>
                <Text modifiers={[font({ size: 14 }), foregroundStyle(iosSecondary)]}>
                  Track renewals, spending, and reminders in one place.
                </Text>
                <IosPrimaryButton
                  label="Add subscription"
                  systemImage="plus"
                  onPress={() => router.push('/subscription/new')}
                />
              </VStack>
            ) : (
              <UpcomingList
                subscriptions={subscriptions}
                today={today}
                limit={5}
                month={cursor}
                onOpen={(id) => router.push(`/subscription/${id}`)}
              />
            )}
          </VStack>
        </ScrollView>
      </VStack>
    </IosHost>
  );
}
