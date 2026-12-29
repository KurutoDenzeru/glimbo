import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { parseISODate } from './billing';
import { formatMoney } from './money';
import type { Subscription } from '@/db/schema';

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
  if (Platform.OS === 'web') return false;
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export async function cancelSubscriptionNotification(subscriptionId: number): Promise<void> {
  if (Platform.OS === 'web') return;
  try {
    await Notifications.cancelScheduledNotificationAsync(notificationIdentifier(subscriptionId));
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
  await cancelSubscriptionNotification(subscription.id);
  if (Platform.OS === 'web' || subscription.status !== 'active') return false;
  if (subscription.reminderMode !== 'notification' && subscription.reminderMode !== 'both') return false;
  const triggerDate = reminderDateFor(subscription.nextRenewalDate, reminderDays, hour, minute);
  if (triggerDate.getTime() <= Date.now()) return false;
  const granted = await ensureNotificationPermission();
  if (!granted) return false;
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('renewals', {
      name: 'Renewal reminders',
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  await Notifications.scheduleNotificationAsync({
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
      type: Notifications.SchedulableTriggerInputTypes.DATE,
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
  if (Platform.OS === 'web') return;
  for (const row of rows) {
    await scheduleSubscriptionNotification(row, reminderDays, hour, minute);
  }
}

