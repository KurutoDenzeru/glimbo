import * as Calendar from 'expo-calendar';
import { Platform } from 'react-native';
import { buildRenewalEventPayload } from './calendar-payload';
import type { Subscription } from '@/db/schema';
import type { BillingCycle } from './billing';

export const APP_CALENDAR_TITLE = 'Glimbo';
export const APP_CALENDAR_COLOR = '#0E7C66';

export type CalendarSyncStatus = 'not_connected' | 'connected' | 'denied' | 'error';

export interface CalendarOption {
  id: string;
  title: string;
  color: string;
}

export interface CalendarConnection {
  id: string;
  title: string;
  created: boolean;
}

export class CalendarUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'CalendarUnavailableError';
  }
}

export function calendarUnavailable(): boolean {
  return Platform.OS === 'web';
}

export async function calendarPermissionGranted(): Promise<boolean> {
  if (calendarUnavailable()) return false;
  const permission = await Calendar.getCalendarPermissions();
  return permission.granted;
}

export async function requestCalendarAccess(): Promise<boolean> {
  if (calendarUnavailable()) return false;
  const permission = await Calendar.requestCalendarPermissions();
  return permission.granted;
}

export async function listWritableCalendars(): Promise<CalendarOption[]> {
  if (calendarUnavailable()) return [];
  const calendars = await Calendar.getCalendars(Calendar.EntityTypes.EVENT);
  return calendars
    .filter((calendar) => calendar.allowsModifications)
    .map((calendar) => ({
      id: calendar.id,
      title: calendar.title,
      color: calendar.color ?? APP_CALENDAR_COLOR,
    }));
}

export async function connectCalendar(preferredId?: string): Promise<CalendarConnection> {
  if (calendarUnavailable()) throw new CalendarUnavailableError('Calendar sync is not available on web.');
  if (!(await requestCalendarAccess())) {
    throw new CalendarUnavailableError('Calendar permission was denied.');
  }
  const calendars = await Calendar.getCalendars(Calendar.EntityTypes.EVENT);
  const writable = calendars.filter((calendar) => calendar.allowsModifications);
  if (preferredId) {
    const chosen = writable.find((calendar) => calendar.id === preferredId);
    if (chosen) return { id: chosen.id, title: chosen.title, created: false };
  }
  const existing = writable.find((calendar) => calendar.title === APP_CALENDAR_TITLE);
  if (existing) return { id: existing.id, title: existing.title, created: false };
  const created = await Calendar.createCalendar({
    title: APP_CALENDAR_TITLE,
    color: APP_CALENDAR_COLOR,
    entityType: Calendar.EntityTypes.EVENT,
  });
  return { id: created.id, title: created.title, created: true };
}

function includesCalendar(mode: string): boolean {
  return mode === 'calendar' || mode === 'both';
}

export async function deleteCalendarEvent(eventId: string): Promise<void> {
  if (calendarUnavailable()) return;
  try {
    const event = await Calendar.ExpoCalendarEvent.get(eventId);
    await event.delete();
  } catch {
    // Event is already gone from the calendar.
  }
}

export interface CalendarSyncResult {
  eventId: string | null;
  status: 'synced' | 'skipped' | 'recreated' | 'missing_calendar';
  message?: string;
}

export async function syncSubscriptionCalendar(
  subscription: Subscription,
  calendarId: string,
  reminderDays: number,
): Promise<CalendarSyncResult> {
  if (calendarUnavailable()) return { eventId: null, status: 'skipped' };
  if (!includesCalendar(subscription.reminderMode) || subscription.status !== 'active') {
    if (subscription.calendarEventId) {
      await deleteCalendarEvent(subscription.calendarEventId);
    }
    return { eventId: null, status: 'skipped' };
  }
  if (!calendarId) return { eventId: subscription.calendarEventId, status: 'missing_calendar' };

  const payload = buildRenewalEventPayload({
    subscriptionId: subscription.id,
    name: subscription.name,
    amountCents: subscription.amountCents,
    currency: subscription.currency,
    billingCycle: subscription.billingCycle as BillingCycle,
    nextRenewalDate: subscription.nextRenewalDate,
    reminderDays,
  });
  const details = {
    title: payload.title,
    notes: payload.notes,
    url: payload.url,
    startDate: payload.startDate,
    endDate: payload.endDate,
    allDay: payload.allDay,
    alarms: payload.alarms.map((alarm) => ({
      relativeOffset: alarm.relativeOffset,
      method: Calendar.AlarmMethod.DEFAULT,
    })),
  };

  if (subscription.calendarEventId) {
    try {
      const event = await Calendar.ExpoCalendarEvent.get(subscription.calendarEventId);
      await event.update(details);
      return { eventId: subscription.calendarEventId, status: 'synced' };
    } catch {
      // Event was deleted outside the app. Recreate it below.
    }
  }

  try {
    const calendar = await Calendar.ExpoCalendar.get(calendarId);
    const event = await calendar.createEvent(details);
    return {
      eventId: event.id,
      status: subscription.calendarEventId ? 'recreated' : 'synced',
    };
  } catch (error) {
    return {
      eventId: subscription.calendarEventId,
      status: 'missing_calendar',
      message: error instanceof Error ? error.message : 'Could not create calendar event.',
    };
  }
}
