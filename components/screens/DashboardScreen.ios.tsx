import {
  Button,
  HStack,
  Image,
  ScrollView,
  Spacer,
  Text,
  VStack,
} from '@expo/ui/swift-ui';
import {
  Animation,
  animation,
  background,
  buttonStyle,
  contentTransition,
  font,
  foregroundStyle,
  frame,
  monospacedDigit,
  padding,
  shapes,
} from '@expo/ui/swift-ui/modifiers';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { RenewalCalendar } from '@/components/RenewalCalendar';
import { UpcomingList } from '@/components/UpcomingList';
import { IosPrimaryButton } from '@/components/native/IosPrimaryButton';
import { IosHost, iosSecondary, useIosPalette } from '@/components/native/ios';
import { useApp } from '@/lib/app-context';
import { todayISO } from '@/lib/billing';
import { monthOf, monthSummary, type MonthCursor } from '@/lib/calendar-view';
import { formatMoney } from '@/lib/money';

export function DashboardScreen() {
  const router = useRouter();
  const palette = useIosPalette();
  const { subscriptions, settings, rescheduleSubscription } = useApp();
  const today = todayISO();
  const [cursor, setCursor] = useState<MonthCursor>(() => monthOf(today));
  const inCurrency = subscriptions.filter((row) => row.currency === settings.currency);
  const summary = monthSummary(inCurrency, today, cursor);

  return (
    <IosHost>
      <VStack spacing={0} modifiers={[frame({ maxWidth: 9999, maxHeight: 9999 })]}>
        <HStack
          spacing={0}
          modifiers={[
            frame({ maxWidth: 9999 }),
            padding({ top: 4, leading: 20, trailing: 20, bottom: 8 }),
          ]}
        >
          <Image
            systemName="gearshape"
            size={21}
            color={palette.ink}
            onPress={() => router.push('/settings')}
            modifiers={[frame({ width: 38, height: 38 })]}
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
            modifiers={[frame({ width: 38, height: 38 })]}
          />
        </HStack>

        <VStack
          spacing={18}
          alignment="center"
          modifiers={[
            padding({ top: 8, leading: 20, trailing: 20, bottom: 10 }),
            frame({ maxWidth: 9999 }),
          ]}
        >
          <VStack spacing={2} alignment="center" modifiers={[frame({ maxWidth: 9999 })]}>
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
          />
        </VStack>

        <ScrollView>
          <VStack
            spacing={18}
            alignment="center"
            modifiers={[padding({ top: 8, leading: 20, trailing: 20, bottom: 100 })]}
          >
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
                onOpen={(id) => router.push(`/subscription/${id}`)}
              />
            )}
          </VStack>
        </ScrollView>
      </VStack>
    </IosHost>
  );
}
