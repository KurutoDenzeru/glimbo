import { isRunningInExpoGo } from 'expo';
import type * as NotificationsModule from 'expo-notifications';
import { Platform } from 'react-native';
import { parseISODate } from './billing';
import { formatMoney } from './money';
import type { Subscription } from '@/db/schema';

type NotificationsApi = typeof NotificationsModule;
let cachedNotifications: NotificationsApi | null | undefined;

function notifications(): NotificationsApi | null {
  if (Platform.OS === 'web' || isRunningInExpoGo()) return null;
  if (cachedNotifications === undefined) {
    try {
      cachedNotifications = require('expo-notifications') as NotificationsApi;
    } catch {
      cachedNotifications = null;
    }
  }
  return cachedNotifications;
}

export function configureNotificationHandler(): void {
  const api = notifications();
  if (!api) return;
  api.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

configureNotificationHandler();

export function notificationIdentifier(subscriptionId: number): string {
  return `renewal-${subscriptionId}`;
}

export function reminderDateFor(
  nextRenewalDate: string,
  reminderDays: number,
  hour: number,
  minute: number,
): Date {
  const date = parseISODate(nextRenewalDate);
  date.setDate(date.getDate() - Math.max(0, reminderDays));
  date.setHours(hour, minute, 0, 0);
  return date;
}

export async function ensureNotificationPermission(): Promise<boolean> {
  const api = notifications();
  if (!api) return false;
  const current = await api.getPermissionsAsync();
  if (current.granted) return true;
  const requested = await api.requestPermissionsAsync();
  return requested.granted;
}

export async function cancelSubscriptionNotification(subscriptionId: number): Promise<void> {
  const api = notifications();
  if (!api) return;
  try {
    await api.cancelScheduledNotificationAsync(notificationIdentifier(subscriptionId));
  } catch {
    // No scheduled notification for this subscription.
  }
}

export async function scheduleSubscriptionNotification(
  subscription: Subscription,
  reminderDays: number,
  hour: number,
  minute: number,
): Promise<boolean> {
  const api = notifications();
  if (!api) return false;
  await cancelSubscriptionNotification(subscription.id);
  if (subscription.status !== 'active') return false;
  if (subscription.reminderMode !== 'notification' && subscription.reminderMode !== 'both') return false;
  const triggerDate = reminderDateFor(subscription.nextRenewalDate, reminderDays, hour, minute);
  if (triggerDate.getTime() <= Date.now()) return false;
  const granted = await ensureNotificationPermission();
  if (!granted) return false;
  if (Platform.OS === 'android') {
    await api.setNotificationChannelAsync('renewals', {
      name: 'Renewal reminders',
      importance: api.AndroidImportance.DEFAULT,
    });
  }
  await api.scheduleNotificationAsync({
    identifier: notificationIdentifier(subscription.id),
    content: {
      title: 'Upcoming renewal',
      body: `${subscription.name} renews ${subscription.nextRenewalDate} for ${formatMoney(
        subscription.amountCents,
        subscription.currency,
      )}.`,
      data: { subscriptionId: subscription.id },
    },
    trigger: {
      type: api.SchedulableTriggerInputTypes.DATE,
      date: triggerDate,
      channelId: Platform.OS === 'android' ? 'renewals' : undefined,
    },
  });
  return true;
}

export async function syncAllNotifications(
  rows: Subscription[],
  reminderDays: number,
  hour: number,
  minute: number,
): Promise<void> {
  if (!notifications()) return;
  for (const row of rows) {
    await scheduleSubscriptionNotification(row, reminderDays, hour, minute);
  }
}
