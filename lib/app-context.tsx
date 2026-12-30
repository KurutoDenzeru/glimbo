import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { Appearance, AppState, Platform, useColorScheme } from 'react-native';
import { runMigrations } from '@/db/client';
import {
  addPriceHistory,
  clearAllData,
  createSubscription,
  deleteSubscription,
  getSettings,
  getSubscription,
  listAllPriceHistory,
  listSubscriptions,
  listTrashedSubscriptions,
  moveSubscriptionToTrash,
  purgeExpiredTrash,
  replaceAllData,
  restoreSubscriptionRow,
  setSetting,
  updateSubscription,
} from '@/db/queries';
import { createBackup, parseBackup, serializeBackup } from './backup';
import type { Subscription } from '@/db/schema';
import { authenticateAppLock } from './app-lock';
import {
  calendarPermissionGranted,
  connectCalendar as connectDeviceCalendar,
  deleteCalendarEvent,
  listWritableCalendars,
  syncSubscriptionCalendar,
  type CalendarOption,
  type CalendarSyncStatus,
} from './calendar';
import { rollForwardRenewal, todayISO, type BillingCycle } from './billing';
import {
  cancelSubscriptionNotification,
  ensureNotificationPermission,
  scheduleSubscriptionNotification,
  syncAllNotifications,
} from './notifications';
import { detectLocaleDefaults } from './locale';
import { setHapticsEnabled } from './haptics';
import { syncRenewalWidget } from './widget-sync';
import { DEFAULT_SETTINGS, parseSettings, settingsToRows, type AppSettings } from './settings';
import { subscriptionInputSchema, type SubscriptionInput } from './validation';

interface SaveResult {
  id: number | null;
  error: string | null;
}

interface AppContextValue {
  ready: boolean;
  error: string | null;
  settings: AppSettings;
  scheme: 'light' | 'dark';
  subscriptions: Subscription[];
  trashedSubscriptions: Subscription[];
  calendarStatus: CalendarSyncStatus;
  calendarMessage: string | null;
  calendars: CalendarOption[];
  locked: boolean;
  onboardingVisible: boolean;
  completeOnboarding: () => Promise<void>;
  openOnboarding: () => void;
  updateSettings: (patch: Partial<AppSettings>) => Promise<void>;
  saveSubscription: (input: SubscriptionInput, existing?: Subscription) => Promise<SaveResult>;
  rescheduleSubscription: (id: number, nextRenewalDate: string) => Promise<void>;
  cancelSubscription: (id: number) => Promise<void>;
  reactivateSubscription: (id: number) => Promise<void>;
  removeSubscription: (id: number) => Promise<void>;
  restoreSubscription: (id: number) => Promise<void>;
  deleteForever: (id: number) => Promise<void>;
  emptyTrash: () => Promise<void>;
  createBackupJson: () => string;
  importBackup: (text: string) => Promise<{ ok: boolean; error: string | null }>;
  deleteAllData: () => Promise<void>;
  connectCalendar: (preferredId?: string) => Promise<void>;
  disconnectCalendar: () => Promise<void>;
  refreshCalendars: () => Promise<void>;
  syncCalendars: () => Promise<void>;
  unlock: () => Promise<void>;
  refreshNotifications: () => Promise<boolean>;
}

const AppContext = createContext<AppContextValue | null>(null);

function rollForwardPastRenewals(): void {
  const today = todayISO();
  for (const row of listSubscriptions()) {
    if (row.status !== 'active') continue;
    const result = rollForwardRenewal(row.nextRenewalDate, row.billingCycle as BillingCycle, today);
    if (result.rolled) updateSubscription(row.id, { nextRenewalDate: result.date });
  }
}

export function AppProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [settings, setSettings] = useState<AppSettings>(DEFAULT_SETTINGS);
  const [subscriptions, setSubscriptions] = useState<Subscription[]>([]);
  const [trashedSubscriptions, setTrashedSubscriptions] = useState<Subscription[]>([]);
  const [calendarStatus, setCalendarStatus] = useState<CalendarSyncStatus>('not_connected');
  const [calendarMessage, setCalendarMessage] = useState<string | null>(null);
  const [calendars, setCalendars] = useState<CalendarOption[]>([]);
  const [locked, setLocked] = useState(false);
  const [onboardingVisible, setOnboardingVisible] = useState(false);

  const reloadSubscriptions = useCallback(() => {
    setSubscriptions(listSubscriptions());
    setTrashedSubscriptions(listTrashedSubscriptions());
  }, []);

  const syncCalendarsWith = useCallback(
    async (currentSettings: AppSettings, rows: Subscription[]) => {
      if (!currentSettings.calendarId) {
        setCalendarStatus('not_connected');
        setCalendarMessage(null);
        return;
      }
      const granted = await calendarPermissionGranted();
      if (!granted) {
        setCalendarStatus('denied');
        setCalendarMessage('Calendar access was revoked. Local data is safe.');
        return;
      }
      let recreated = 0;
      let synced = 0;
      let failure: string | null = null;
      for (const row of rows) {
        if (row.status !== 'active') continue;
        const result = await syncSubscriptionCalendar(
          row,
          currentSettings.calendarId,
          currentSettings.reminderDays,
        );
        if (result.eventId !== row.calendarEventId) {
          updateSubscription(row.id, { calendarEventId: result.eventId });
        }
        if (result.status === 'recreated') recreated += 1;
        if (result.status === 'synced') synced += 1;
        if (result.status === 'missing_calendar') {
          failure = result.message ?? 'The selected calendar is no longer available.';
        }
      }
      reloadSubscriptions();
      if (failure) {
        setCalendarStatus('error');
        setCalendarMessage(failure);
      } else {
        setCalendarStatus('connected');
        setCalendarMessage(
          recreated > 0
            ? `Recreated ${recreated} missing calendar event${recreated === 1 ? '' : 's'}.`
            : `Synced ${synced} renewal${synced === 1 ? '' : 's'} with your calendar.`,
        );
      }
    },
    [reloadSubscriptions],
  );

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await runMigrations();
        rollForwardPastRenewals();
        const rawSettings = getSettings();
        const localeDefaults = detectLocaleDefaults();
        if (rawSettings.currency === undefined) {
          rawSettings.currency = localeDefaults.currency;
          setSetting('currency', localeDefaults.currency);
        }
        if (rawSettings.time_format === undefined) {
          rawSettings.time_format = localeDefaults.timeFormat;
          setSetting('time_format', localeDefaults.timeFormat);
        }
        const loaded = parseSettings(rawSettings);
        const cutoff = new Date(
          Date.now() - loaded.trashRetentionDays * 86_400_000,
        ).toISOString();
        purgeExpiredTrash(cutoff);
        const rows = listSubscriptions();
        if (cancelled) return;
        setSettings(loaded);
        setSubscriptions(rows);
        setTrashedSubscriptions(listTrashedSubscriptions());
        setLocked(loaded.appLock);
        setOnboardingVisible(!loaded.onboardingComplete);
        setReady(true);
        await syncAllNotifications(
          rows,
          loaded.reminderDays,
          loaded.reminderHour,
          loaded.reminderMinute,
        );
        if (loaded.calendarId) {
          await syncCalendarsWith(loaded, rows);
        }
      } catch (cause) {
        if (!cancelled) {
          setError(cause instanceof Error ? cause.message : 'Could not open the local database.');
        }
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [syncCalendarsWith]);

  const persistSettings = useCallback(async (patch: Partial<AppSettings>) => {
    const next = { ...settings, ...patch };
    const rows = settingsToRows(patch);
    for (const [key, value] of Object.entries(rows)) {
      setSetting(key, value);
    }
    setSettings(next);
    return next;
  }, [settings]);

  const completeOnboarding = useCallback(async () => {
    await persistSettings({ onboardingComplete: true });
    setOnboardingVisible(false);
  }, [persistSettings]);

  const openOnboarding = useCallback(() => setOnboardingVisible(true), []);

  const updateSettings = useCallback(
    async (patch: Partial<AppSettings>) => {
      const previous = settings;
      const next = await persistSettings(patch);
      const reminderChanged =
        next.reminderDays !== previous.reminderDays ||
        next.reminderHour !== previous.reminderHour ||
        next.reminderMinute !== previous.reminderMinute;
      if (reminderChanged) {
        const rows = listSubscriptions();
        await syncAllNotifications(rows, next.reminderDays, next.reminderHour, next.reminderMinute);
        if (next.calendarId) await syncCalendarsWith(next, rows);
      }
      if (patch.appLock !== undefined) {
        setLocked(false);
      }
    },
    [persistSettings, settings, syncCalendarsWith],
  );

  const syncOne = useCallback(
    async (row: Subscription, currentSettings: AppSettings) => {
      if (currentSettings.calendarId) {
        const result = await syncSubscriptionCalendar(
          row,
          currentSettings.calendarId,
          currentSettings.reminderDays,
        );
        if (result.eventId !== row.calendarEventId) {
          updateSubscription(row.id, { calendarEventId: result.eventId });
        }
        if (result.status === 'missing_calendar') {
          setCalendarStatus('error');
          setCalendarMessage(result.message ?? 'Could not update the calendar event.');
        }
      }
      await scheduleSubscriptionNotification(
        row,
        currentSettings.reminderDays,
        currentSettings.reminderHour,
        currentSettings.reminderMinute,
      );
    },
    [],
  );

  const saveSubscription = useCallback(
    async (input: SubscriptionInput, existing?: Subscription): Promise<SaveResult> => {
      const parsed = subscriptionInputSchema.safeParse(input);
      if (!parsed.success) {
        return { id: null, error: parsed.error.issues[0]?.message ?? 'Check the form.' };
      }
      const values = parsed.data;
      const today = todayISO();
      let id: number;
      if (existing) {
        updateSubscription(existing.id, {
          name: values.name,
          amountCents: values.amountCents,
          currency: values.currency,
          billingCycle: values.billingCycle,
          nextRenewalDate: values.nextRenewalDate,
          category: values.category,
          plan: values.plan ?? null,
          brandId: values.brandId ?? null,
          brandImage: values.brandImage ?? null,
          brandColor: values.brandColor ?? null,
          notes: values.notes,
          reminderMode: values.reminderMode,
        });
        if (values.amountCents !== existing.amountCents) {
          addPriceHistory(existing.id, values.amountCents, today);
        }
        id = existing.id;
      } else {
        id = createSubscription({
          ...values,
          status: 'active',
          createdAt: today,
        });
        addPriceHistory(id, values.amountCents, today);
      }
      reloadSubscriptions();
      const row = getSubscription(id);
      if (row) await syncOne(row, settings);
      return { id, error: null };
    },
    [reloadSubscriptions, settings, syncOne],
  );

  const rescheduleSubscription = useCallback(
    async (id: number, nextRenewalDate: string) => {
      const row = getSubscription(id);
      if (!row) return;
      const today = todayISO();
      const normalized =
        nextRenewalDate < today
          ? rollForwardRenewal(nextRenewalDate, row.billingCycle as BillingCycle, today).date
          : nextRenewalDate;
      if (row.nextRenewalDate === normalized) return;
      updateSubscription(id, { nextRenewalDate: normalized });
      reloadSubscriptions();
      const updated = getSubscription(id);
      if (updated) await syncOne(updated, settings);
    },
    [reloadSubscriptions, settings, syncOne],
  );

  const createBackupJson = useCallback(() => {
    return serializeBackup(createBackup(listSubscriptions(), listAllPriceHistory(), getSettings()));
  }, []);

  const importBackup = useCallback(
    async (text: string): Promise<{ ok: boolean; error: string | null }> => {
      const parsed = parseBackup(text);
      if (!parsed.ok) return { ok: false, error: parsed.error };

      for (const row of listSubscriptions()) {
        if (row.calendarEventId) await deleteCalendarEvent(row.calendarEventId);
        await cancelSubscriptionNotification(row.id);
      }

      replaceAllData({
        subscriptions: parsed.data.subscriptions.map((row) => ({
          ...row,
          calendarEventId: null,
        })),
        priceHistory: parsed.data.priceHistory,
        settings: parsed.data.settings,
      });
      rollForwardPastRenewals();

      const loaded = parseSettings(getSettings());
      const rows = listSubscriptions();
      setSettings(loaded);
      setSubscriptions(rows);
      setTrashedSubscriptions(listTrashedSubscriptions());
      setOnboardingVisible(!loaded.onboardingComplete);
      setLocked(false);
      await syncAllNotifications(rows, loaded.reminderDays, loaded.reminderHour, loaded.reminderMinute);
      if (loaded.calendarId) {
        await syncCalendarsWith(loaded, rows);
      } else {
        setCalendarStatus('not_connected');
        setCalendarMessage(null);
      }
      return { ok: true, error: null };
    },
    [syncCalendarsWith],
  );

  const deleteAllData = useCallback(async () => {
    for (const row of listSubscriptions()) {
      if (row.calendarEventId) await deleteCalendarEvent(row.calendarEventId);
      await cancelSubscriptionNotification(row.id);
    }
    clearAllData();
    setSettings(DEFAULT_SETTINGS);
    setSubscriptions([]);
    setTrashedSubscriptions([]);
    setCalendarStatus('not_connected');
    setCalendarMessage(null);
    setLocked(false);
    setOnboardingVisible(true);
  }, []);

  const cancelSubscription = useCallback(
    async (id: number) => {
      const row = getSubscription(id);
      if (!row) return;
      if (row.calendarEventId) await deleteCalendarEvent(row.calendarEventId);
      await cancelSubscriptionNotification(id);
      updateSubscription(id, { status: 'cancelled', calendarEventId: null });
      reloadSubscriptions();
    },
    [reloadSubscriptions],
  );

  const reactivateSubscription = useCallback(
    async (id: number) => {
      const row = getSubscription(id);
      if (!row) return;
      const rolled = rollForwardRenewal(row.nextRenewalDate, row.billingCycle as BillingCycle, todayISO());
      updateSubscription(id, { status: 'active', nextRenewalDate: rolled.date });
      reloadSubscriptions();
      const updated = getSubscription(id);
      if (updated) await syncOne(updated, settings);
    },
    [reloadSubscriptions, settings, syncOne],
  );

  const removeSubscription = useCallback(
    async (id: number) => {
      const row = getSubscription(id);
      if (row?.calendarEventId) await deleteCalendarEvent(row.calendarEventId);
      await cancelSubscriptionNotification(id);
      moveSubscriptionToTrash(id, new Date().toISOString());
      reloadSubscriptions();
    },
    [reloadSubscriptions],
  );

  const restoreSubscription = useCallback(
    async (id: number) => {
      const row = getSubscription(id);
      if (!row) return;
      restoreSubscriptionRow(id);
      reloadSubscriptions();
      const restored = getSubscription(id);
      if (restored && restored.status === 'active') {
        await syncOne(restored, settings);
      }
    },
    [reloadSubscriptions, settings, syncOne],
  );

  const deleteForever = useCallback(
    async (id: number) => {
      const row = getSubscription(id);
      if (row?.calendarEventId) await deleteCalendarEvent(row.calendarEventId);
      await cancelSubscriptionNotification(id);
      deleteSubscription(id);
      reloadSubscriptions();
    },
    [reloadSubscriptions],
  );

  const emptyTrash = useCallback(async () => {
    for (const row of listTrashedSubscriptions()) {
      deleteSubscription(row.id);
    }
    reloadSubscriptions();
  }, [reloadSubscriptions]);

  const purgeTrash = useCallback(() => {
    const cutoff = new Date(
      Date.now() - settings.trashRetentionDays * 86_400_000,
    ).toISOString();
    if (purgeExpiredTrash(cutoff) > 0) reloadSubscriptions();
  }, [reloadSubscriptions, settings.trashRetentionDays]);

  useEffect(() => {
    if (ready) purgeTrash();
  }, [purgeTrash, ready]);

  const refreshCalendars = useCallback(async () => {
    if (!(await calendarPermissionGranted())) {
      setCalendars([]);
      return;
    }
    setCalendars(await listWritableCalendars());
  }, []);

  const syncCalendars = useCallback(async () => {
    await syncCalendarsWith(settings, listSubscriptions());
  }, [settings, syncCalendarsWith]);

  const connectCalendar = useCallback(
    async (preferredId?: string) => {
      try {
        const connection = await connectDeviceCalendar(preferredId ?? settings.calendarId);
        const next = await persistSettings({ calendarId: connection.id });
        await refreshCalendars();
        await syncCalendarsWith(next, listSubscriptions());
        if (connection.created) {
          setCalendarMessage(`Created the "${connection.title}" calendar and synced renewals.`);
        }
      } catch (cause) {
        setCalendarStatus('denied');
        setCalendarMessage(cause instanceof Error ? cause.message : 'Could not connect the calendar.');
      }
    },
    [persistSettings, refreshCalendars, settings.calendarId, syncCalendarsWith],
  );

  const disconnectCalendar = useCallback(async () => {
    await persistSettings({ calendarId: '' });
    setCalendarStatus('not_connected');
    setCalendarMessage(null);
  }, [persistSettings]);

  const unlock = useCallback(async () => {
    const success = await authenticateAppLock();
    if (success) setLocked(false);
  }, []);

  const refreshNotifications = useCallback(async () => {
    const granted = await ensureNotificationPermission();
    if (granted) {
      await syncAllNotifications(
        listSubscriptions(),
        settings.reminderDays,
        settings.reminderHour,
        settings.reminderMinute,
      );
    }
    return granted;
  }, [settings.reminderDays, settings.reminderHour, settings.reminderMinute]);

  useEffect(() => {
    syncRenewalWidget(subscriptions, settings.currency);
  }, [subscriptions, settings.currency]);

  useEffect(() => {
    setHapticsEnabled(settings.haptics);
  }, [settings.haptics]);

  useEffect(() => {
    if (!settings.appLock) return;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'background') setLocked(true);
    });
    return () => subscription.remove();
  }, [settings.appLock]);

  const scheme = useMemo<'light' | 'dark'>(() => {
    if (settings.appearance === 'system') return systemScheme === 'dark' ? 'dark' : 'light';
    return settings.appearance;
  }, [settings.appearance, systemScheme]);

  useEffect(() => {
    if (Platform.OS === 'web') return;
    Appearance.setColorScheme(scheme);
  }, [scheme]);

  const value = useMemo<AppContextValue>(
    () => ({
      ready,
      error,
      settings,
      scheme,
      subscriptions,
      trashedSubscriptions,
      calendarStatus,
      calendarMessage,
      calendars,
      locked,
      onboardingVisible,
      completeOnboarding,
      openOnboarding,
      updateSettings,
      saveSubscription,
      rescheduleSubscription,
      cancelSubscription,
      reactivateSubscription,
      removeSubscription,
      restoreSubscription,
      deleteForever,
      emptyTrash,
      createBackupJson,
      importBackup,
      deleteAllData,
      connectCalendar,
      disconnectCalendar,
      refreshCalendars,
      syncCalendars,
      unlock,
      refreshNotifications,
    }),
    [
      ready,
      error,
      settings,
      scheme,
      subscriptions,
      trashedSubscriptions,
      calendarStatus,
      calendarMessage,
      calendars,
      locked,
      onboardingVisible,
      completeOnboarding,
      openOnboarding,
      updateSettings,
      saveSubscription,
      rescheduleSubscription,
      cancelSubscription,
      reactivateSubscription,
      removeSubscription,
      restoreSubscription,
      deleteForever,
      emptyTrash,
      createBackupJson,
      importBackup,
      deleteAllData,
      connectCalendar,
      disconnectCalendar,
      refreshCalendars,
      syncCalendars,
      unlock,
      refreshNotifications,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const value = useContext(AppContext);
  if (!value) throw new Error('useApp must be used inside AppProvider.');
  return value;
}
