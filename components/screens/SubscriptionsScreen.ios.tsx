import { Ionicons } from '@expo/vector-icons';
import {
  Button,
  HStack,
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
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet } from 'react-native';
import { RenewalCalendar } from '@/components/RenewalCalendar';
import { UpcomingList } from '@/components/UpcomingList';
import { IosHost, iosSecondary, useIosPalette } from '@/components/native/ios';
import { useApp } from '@/lib/app-context';
import { todayISO } from '@/lib/billing';
import { monthOf, monthSummary, type MonthCursor } from '@/lib/calendar-view';
import { formatMoney } from '@/lib/money';

export function SubscriptionsScreen() {
  const router = useRouter();
  const palette = useIosPalette();
  const { subscriptions, settings } = useApp();
  const today = todayISO();
  const [cursor, setCursor] = useState<MonthCursor>(() => monthOf(today));
  const inCurrency = subscriptions.filter((row) => row.currency === settings.currency);
  const summary = monthSummary(inCurrency, today, cursor);
  const cancelled = subscriptions.filter((row) => row.status === 'cancelled');

  return (
    <IosHost>
      <ScrollView>
        <VStack
          spacing={18}
          alignment="center"
          modifiers={[padding({ top: 4, leading: 20, trailing: 20, bottom: 100 })]}
        >
          <HStack spacing={8} modifiers={[frame({ maxWidth: 9999 })]}>
            <RNHostView matchContents>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Settings"
                hitSlop={10}
                onPress={() => router.push('/settings')}
                style={styles.headerButton}
              >
                <Ionicons name="settings-outline" size={21} color={palette.ink} />
              </Pressable>
            </RNHostView>
            <Spacer />
            <Text
              modifiers={[
                font({ size: 20, weight: 'bold', design: 'rounded' }),
                foregroundStyle(palette.ink),
              ]}
            >
              Subscriptions
            </Text>
            <Spacer />
            <RNHostView matchContents>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Add subscription"
                hitSlop={10}
                onPress={() => router.push('/subscription/new')}
                style={styles.headerButton}
              >
                <Ionicons name="add" size={25} color={palette.ink} />
              </Pressable>
            </RNHostView>
          </HStack>

          <VStack spacing={2} alignment="center" modifiers={[frame({ maxWidth: 9999 })]}>
            <Text
              modifiers={[
                font({ size: 46, weight: 'bold', design: 'rounded' }),
                foregroundStyle(palette.ink),
              ]}
            >
              {formatMoney(summary.amountCents, settings.currency)}
            </Text>
            <Text modifiers={[font({ size: 15, weight: 'medium' }), foregroundStyle(iosSecondary)]}>
              {summary.label}
            </Text>
          </VStack>

          <VStack spacing={0} alignment="center" modifiers={[frame({ maxWidth: 9999 })]}>
            <RNHostView matchContents={{ vertical: true }}>
              <RenewalCalendar
                subscriptions={subscriptions}
                today={today}
                cursor={cursor}
                onChangeCursor={setCursor}
                onOpen={(id) => router.push(`/subscription/${id}`)}
              />
            </RNHostView>
          </VStack>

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
              <Button
                label="Add subscription"
                systemImage="plus"
                onPress={() => router.push('/subscription/new')}
                modifiers={[buttonStyle('borderedProminent')]}
              />
            </VStack>
          ) : (
            <VStack spacing={0} alignment="center" modifiers={[frame({ maxWidth: 9999 })]}>
              <RNHostView matchContents={{ vertical: true }}>
                <UpcomingList
                  subscriptions={subscriptions}
                  today={today}
                  cancelled={cancelled}
                  onOpen={(id) => router.push(`/subscription/${id}`)}
                />
              </RNHostView>
            </VStack>
          )}
        </VStack>
      </ScrollView>
    </IosHost>
  );
}

const styles = StyleSheet.create({
  headerButton: {
    width: 38,
    height: 38,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
