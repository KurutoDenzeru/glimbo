import { useRouter, type Href } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Linking, Modal, StyleSheet, Switch, Text, View } from 'react-native';
import { AppLogo } from '@/components/AppLogo';
import { BodyText, Button, Card, Chip, IconButton, Page, SectionTitle, Segmented, Select } from '@/components/WebUI';
import { useApp } from '@/lib/app-context';
import { backupFilename } from '@/lib/backup';
import { pickBackup, shareBackup } from '@/lib/data-transfer';
import { BILLING_CYCLES, CYCLE_LABELS, type BillingCycle } from '@/lib/billing';
import type { UpcomingSort } from '@/lib/calendar-view';
import { CURRENCIES, CURRENCY_LABELS } from '@/lib/money';
import { TRASH_RETENTION_DAYS, reminderTimeLabel, trashRetentionLabel } from '@/lib/settings';
import { settingsSection, type SettingsSectionId } from '@/lib/settings-sections';
import { REMINDER_MODE_VALUES } from '@/db/schema';
import {
  APPEARANCE_VALUES,
  CATEGORIES,
  FONT_SIZE_LABELS,
  FONT_SIZE_VALUES,
  REMINDER_MODE_LABELS,
  TIME_FORMAT_LABELS,
  TIME_FORMAT_VALUES,
  WEEK_START_LABELS,
  WEEK_START_VALUES,
  type Appearance,
  type TimeFormat,
  type WeekStart,
} from '@/lib/validation';
import { appBuildVersion, appManifestId, appRuntimeVersion, appVersion } from '@/lib/version';
import { useWebColors } from '@/lib/web-theme';
import { spacing, type ThemeColors } from '@/lib/theme';

const REPO_URL = 'https://github.com/KurutoDenzeru/glimbo';
const INSTAGRAM_URL = 'https://www.instagram.com/krtclcdy/';
const LINKEDIN_URL = 'https://www.linkedin.com/in/kurtcalacday/';

const APPEARANCE_LABELS: Record<Appearance, string> = {
  system: 'System',
  light: 'Light',
  dark: 'Dark',
};

const REMINDER_DAY_OPTIONS = [0, 1, 3, 7, 14];
const REMINDER_HOURS = [8, 9, 12, 18, 20];

export function SettingsScreen({ section }: { section: SettingsSectionId }) {
  const router = useRouter();
  const colors = useWebColors();
  const meta = settingsSection(section);
  const {
    settings,
    trashedSubscriptions,
    calendarStatus,
    calendarMessage,
    calendars,
    updateSettings,
    connectCalendar,
    disconnectCalendar,
    refreshCalendars,
    openOnboarding,
    createBackupJson,
    importBackup,
    deleteAllData,
    refreshNotifications,
  } = useApp();
  const [dataMessage, setDataMessage] = useState<string | null>(null);
  const [notificationMessage, setNotificationMessage] = useState<string | null>(null);
  const [pendingConfirm, setPendingConfirm] = useState<{
    title: string;
    message: string;
    confirmLabel: string;
    destructive: boolean;
    onConfirm: () => void;
  } | null>(null);
  const styles = createStyles(colors);
  const slide = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (settings.reduceMotion) {
      slide.setValue(0);
      return undefined;
    }
    slide.setValue(1);
    const animation = Animated.timing(slide, {
      toValue: 0,
      duration: 220,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    });
    animation.start();
    return () => animation.stop();
  }, [section, settings.reduceMotion, slide]);

  const translateX = slide.interpolate({ inputRange: [0, 1], outputRange: [0, 28] });

  function askConfirm(
    title: string,
    message: string,
    confirmLabel: string,
    destructive: boolean,
    onConfirm: () => void,
  ) {
    setPendingConfirm({ title, message, confirmLabel, destructive, onConfirm });
  }

  useEffect(() => {
    if (settings.calendarId) refreshCalendars();
  }, [settings.calendarId, refreshCalendars]);

  async function handleExport() {
    try {
      await shareBackup(createBackupJson(), backupFilename());
      setDataMessage('Backup exported.');
    } catch (cause) {
      setDataMessage(cause instanceof Error ? cause.message : 'Could not export data.');
    }
  }

  async function handleImport() {
    try {
      const text = await pickBackup();
      if (!text) return;
      askConfirm(
        'Import backup?',
        'This replaces all subscriptions, price history, and settings on this device.',
        'Import',
        false,
        () => {
          void (async () => {
            const result = await importBackup(text);
            setDataMessage(result.ok ? 'Backup imported.' : (result.error ?? 'Could not import backup.'));
          })();
        },
      );
    } catch (cause) {
      setDataMessage(cause instanceof Error ? cause.message : 'Could not open the backup file.');
    }
  }

  function handleDeleteAll() {
    askConfirm(
      'Delete all data?',
      'This removes every subscription, price history, and setting from this device.',
      'Delete',
      true,
      () => {
        void (async () => {
          await deleteAllData();
          setDataMessage('All data deleted.');
        })();
      },
    );
  }

  return (
    <Animated.View style={{ flex: 1, transform: [{ translateX }] }}>
    <Page
      title={meta.title}
      subtitle={meta.subtitle}
      onBack={() => router.back()}
    >
      <Card style={section === 'appearance' ? undefined : styles.hidden}>
        <SectionTitle icon="color-palette-outline">Appearance</SectionTitle>
        <BodyText muted size={13}>
          Theme and contrast for every screen.
        </BodyText>
        <Segmented
          value={settings.appearance}
          options={APPEARANCE_VALUES.map((value) => ({
            value,
            label: APPEARANCE_LABELS[value],
          }))}
          onChange={(value) => updateSettings({ appearance: value })}
        />
        <View style={styles.switchRow}>
          <View style={{ flex: 1, gap: 2 }}>
            <BodyText weight="500">High contrast</BodyText>
            <BodyText muted size={12}>
              Stronger text and borders for easier reading.
            </BodyText>
          </View>
          <Switch
            accessibilityLabel="High contrast"
            value={settings.highContrast}
            onValueChange={(value) => updateSettings({ highContrast: value })}
            trackColor={{ false: colors.hairline, true: colors.accent }}
            thumbColor="#FFFFFF"
          />
        </View>
      </Card>

      <Card style={section === 'appearance' ? undefined : styles.hidden}>
        <SectionTitle icon="text-outline">Typography</SectionTitle>
        <BodyText muted size={13}>
          Choose a clearer font and text size.
        </BodyText>
        <View style={styles.switchRow}>
          <View style={{ flex: 1, gap: 2 }}>
            <BodyText weight="500">Dyslexic font</BodyText>
            <BodyText muted size={12}>
              Use OpenDyslexic across the app.
            </BodyText>
          </View>
          <Switch
            accessibilityLabel="Dyslexic font"
            value={settings.dyslexicFont}
            onValueChange={(value) => updateSettings({ dyslexicFont: value })}
            trackColor={{ false: colors.hairline, true: colors.accent }}
            thumbColor="#FFFFFF"
          />
        </View>
        <BodyText weight="500" size={13}>
          Font size
        </BodyText>
        <Segmented
          value={settings.fontSize}
          options={FONT_SIZE_VALUES.map((value) => ({
            value,
            label: FONT_SIZE_LABELS[value],
          }))}
          onChange={(value) => updateSettings({ fontSize: value })}
        />
      </Card>

      <Card style={section === 'appearance' ? undefined : styles.hidden}>
        <SectionTitle icon="accessibility-outline">Motion</SectionTitle>
        <BodyText muted size={13}>
          Control animation across the app.
        </BodyText>
        <View style={styles.switchRow}>
          <View style={{ flex: 1, gap: 2 }}>
            <BodyText weight="500">Reduce motion</BodyText>
            <BodyText muted size={12}>
              Turn off page flips, counters, and bouncing motion.
            </BodyText>
          </View>
          <Switch
            accessibilityLabel="Reduce motion"
            value={settings.reduceMotion}
            onValueChange={(value) => updateSettings({ reduceMotion: value })}
            trackColor={{ false: colors.hairline, true: colors.accent }}
            thumbColor="#FFFFFF"
          />
        </View>
        <View style={styles.switchRow}>
          <View style={{ flex: 1, gap: 2 }}>
            <BodyText weight="500">Haptics</BodyText>
            <BodyText muted size={12}>
              Use light taps and save feedback on supported devices.
            </BodyText>
          </View>
          <Switch
            accessibilityLabel="Haptics"
            value={settings.haptics}
            onValueChange={(value) => updateSettings({ haptics: value })}
            trackColor={{ false: colors.hairline, true: colors.accent }}
            thumbColor="#FFFFFF"
          />
        </View>
      </Card>

      <Card style={section === 'security' ? undefined : styles.hidden}>
        <SectionTitle icon="shield-checkmark-outline">Privacy and security</SectionTitle>
        <View style={styles.switchRow}>
          <View style={{ flex: 1, gap: 2 }}>
            <BodyText weight="500">App lock</BodyText>
            <BodyText muted size={12}>
              Ask for Face ID, Touch ID, or passcode when the app opens.
            </BodyText>
          </View>
          <Switch
            accessibilityLabel="App lock"
            value={settings.appLock}
            onValueChange={(value) => updateSettings({ appLock: value })}
            trackColor={{ false: colors.hairline, true: colors.accent }}
            thumbColor="#FFFFFF"
          />
        </View>
      </Card>

      <Card style={section === 'preferences' ? undefined : styles.hidden}>
        <SectionTitle icon="add-circle-outline">New subscriptions</SectionTitle>
        <BodyText muted size={13}>
          Defaults for the Add subscription form.
        </BodyText>
        <BodyText weight="500" size={13}>
          Billing cycle
        </BodyText>
        <Select
          value={settings.defaultBillingCycle}
          options={BILLING_CYCLES.map((cycle) => ({
            value: cycle,
            label: CYCLE_LABELS[cycle],
          }))}
          onChange={(value) =>
            updateSettings({ defaultBillingCycle: value as BillingCycle })
          }
          accessibilityLabel="Default billing cycle"
        />
        <BodyText weight="500" size={13}>
          Category
        </BodyText>
        <Select
          value={settings.defaultCategory}
          options={CATEGORIES.map((category) => ({
            value: category,
            label: category,
          }))}
          onChange={(value) => updateSettings({ defaultCategory: value })}
          accessibilityLabel="Default category"
        />
        <BodyText weight="500" size={13}>
          Reminder mode
        </BodyText>
        <Select
          value={settings.defaultReminderMode}
          options={REMINDER_MODE_VALUES.map((mode) => ({
            value: mode,
            label: REMINDER_MODE_LABELS[mode],
          }))}
          onChange={(value) =>
            updateSettings({ defaultReminderMode: value as typeof settings.defaultReminderMode })
          }
          accessibilityLabel="Default reminder mode"
        />
        <BodyText weight="500" size={13}>
          Upcoming sort
        </BodyText>
        <Select
          value={settings.defaultSort}
          options={[
            { value: 'date', label: 'By date' },
            { value: 'price', label: 'By price' },
            { value: 'name', label: 'By name' },
          ]}
          onChange={(value) => updateSettings({ defaultSort: value as UpcomingSort })}
          accessibilityLabel="Default sort order"
        />
      </Card>

      <Card style={section === 'preferences' ? undefined : styles.hidden}>
        <SectionTitle icon="cash-outline">Currency</SectionTitle>
        <BodyText muted size={13}>
          Used for totals and charts.
        </BodyText>
        <Select
          value={settings.currency}
          options={CURRENCIES.map((currency) => ({
            value: currency,
            label: CURRENCY_LABELS[currency],
          }))}
          onChange={(value) => updateSettings({ currency: value as typeof settings.currency })}
          accessibilityLabel="Currency"
        />
      </Card>

      <Card style={section === 'preferences' ? undefined : styles.hidden}>
        <SectionTitle icon="notifications-outline">Renewal reminders</SectionTitle>
        <BodyText muted size={13}>
          Days before a renewal for notifications and calendar alarms.
        </BodyText>
        <View style={styles.chips}>
          {REMINDER_DAY_OPTIONS.map((days) => (
            <Chip
              key={days}
              label={days === 0 ? 'On the day' : `${days} day${days === 1 ? '' : 's'} before`}
              selected={settings.reminderDays === days}
              onPress={() => updateSettings({ reminderDays: days })}
            />
          ))}
        </View>
        <BodyText weight="500" size={13}>
          Notification time
        </BodyText>
        <View style={styles.chips}>
          {REMINDER_HOURS.map((hour) => (
            <Chip
              key={hour}
              label={reminderTimeLabel(hour, 0, settings.timeFormat)}
              selected={settings.reminderHour === hour}
              onPress={() => updateSettings({ reminderHour: hour, reminderMinute: 0 })}
            />
          ))}
        </View>
        <View style={styles.chips}>
          <Button
            label="Enable notifications"
            icon="notifications-outline"
            variant="secondary"
            onPress={() => {
              void refreshNotifications().then((granted) =>
                setNotificationMessage(
                  granted
                    ? 'Notifications enabled.'
                    : 'Permission denied. Allow notifications in device settings.',
                ),
              );
            }}
          />
        </View>
        {notificationMessage ? (
          <BodyText muted size={13}>
            {notificationMessage}
          </BodyText>
        ) : null}
      </Card>

      <Card style={section === 'preferences' ? undefined : styles.hidden}>
        <SectionTitle icon="time-outline">Time format</SectionTitle>
        <BodyText muted size={13}>
          Use 12-hour or 24-hour labels for reminder times.
        </BodyText>
        <Segmented
          value={settings.timeFormat}
          options={TIME_FORMAT_VALUES.map((value) => ({
            value,
            label: TIME_FORMAT_LABELS[value],
          }))}
          onChange={(value) => updateSettings({ timeFormat: value as TimeFormat })}
        />
      </Card>

      <Card style={section === 'preferences' ? undefined : styles.hidden}>
        <SectionTitle icon="calendar-outline">Calendar</SectionTitle>
        <BodyText muted size={13}>
          One-way sync: Glimbo writes renewal events to the calendar you pick.
        </BodyText>
        <BodyText weight="500" size={13}>
          First day of week
        </BodyText>
        <Segmented
          value={settings.weekStartsOn}
          options={WEEK_START_VALUES.map((value) => ({
            value,
            label: WEEK_START_LABELS[value],
          }))}
          onChange={(value) => updateSettings({ weekStartsOn: value as WeekStart })}
        />
        <BodyText size={13}>
          {settings.calendarId
            ? calendarStatus === 'connected'
              ? `Connected${calendarMessage ? ` · ${calendarMessage}` : ''}`
              : calendarMessage ?? 'Connected'
            : 'Not connected'}
        </BodyText>
        {calendarStatus === 'denied' ? (
          <BodyText size={13} color={colors.danger}>
            {calendarMessage ?? 'Calendar permission was denied. Local data is safe.'}
          </BodyText>
        ) : null}
        <View style={styles.chips}>
          <Button
            label={settings.calendarId ? 'Reconnect calendar' : 'Connect calendar'}
            icon="calendar-outline"
            onPress={() => connectCalendar()}
          />
          {settings.calendarId ? (
            <Button label="Disconnect" variant="secondary" onPress={disconnectCalendar} />
          ) : null}
        </View>
        {settings.calendarId && calendars.length > 0 ? (
          <View style={{ gap: spacing.sm }}>
            <BodyText weight="500" size={13}>
              Calendar for new events
            </BodyText>
            <View style={styles.chips}>
              {calendars.map((calendar) => (
                <Chip
                  key={calendar.id}
                  label={calendar.title}
                  selected={settings.calendarId === calendar.id}
                  onPress={() => connectCalendar(calendar.id)}
                />
              ))}
            </View>
          </View>
        ) : null}
      </Card>

      <Card style={section === 'data' ? undefined : styles.hidden}>
        <SectionTitle icon="trash-outline">Trash</SectionTitle>
        <BodyText muted size={13}>
          Deleted subscriptions stay here until auto delete. Restore them or remove them forever.
        </BodyText>
        <BodyText weight="500" size={13}>
          Auto delete after
        </BodyText>
        <Segmented
          value={String(settings.trashRetentionDays)}
          options={TRASH_RETENTION_DAYS.map((days) => ({
            value: String(days),
            label: trashRetentionLabel(days),
          }))}
          onChange={(value) => void updateSettings({ trashRetentionDays: Number(value) })}
        />
        <View style={styles.chips}>
          <Button
            label={`Open Trash${trashedSubscriptions.length ? ` (${trashedSubscriptions.length})` : ''}`}
            icon="trash-outline"
            variant="secondary"
            onPress={() => router.push('/trash' as Href)}
          />
        </View>
      </Card>

      <Card style={section === 'data' ? undefined : styles.hidden}>
        <SectionTitle icon="server-outline">Backup</SectionTitle>
        <BodyText muted size={13}>
          Backups include subscriptions, price history, and settings.
        </BodyText>
        <View style={styles.chips}>
          <Button
            label="Export data"
            icon="share-outline"
            variant="secondary"
            onPress={handleExport}
          />
          <Button
            label="Import data"
            icon="download-outline"
            variant="secondary"
            onPress={handleImport}
          />
        </View>
        {dataMessage ? (
          <BodyText muted size={13}>
            {dataMessage}
          </BodyText>
        ) : null}
      </Card>

      <Card style={section === 'data' ? undefined : styles.hidden}>
        <SectionTitle icon="refresh-outline">Reset</SectionTitle>
        <BodyText muted size={13}>
          Replay the first-launch tour or erase everything on this device.
        </BodyText>
        <View style={styles.chips}>
          <Button
            label="Show onboarding"
            icon="sparkles-outline"
            variant="secondary"
            onPress={openOnboarding}
          />
          <Button
            label="Delete all data"
            icon="trash-outline"
            variant="danger"
            onPress={handleDeleteAll}
          />
        </View>
      </Card>

      <Card style={section === 'about' ? undefined : styles.hidden}>
        <SectionTitle icon="information-circle-outline">About</SectionTitle>
        <View style={styles.brandRow}>
          <AppLogo size={64} />
          <View style={{ flex: 1, gap: 3 }}>
            <Text style={styles.brandName}>Glimbo</Text>
            <BodyText muted size={13}>
              Local-first subscription tracker for iOS, Android, and web.
            </BodyText>
          </View>
        </View>
        <View style={styles.chips}>
          <IconButton icon="logo-github" label="GitHub" onPress={() => Linking.openURL(REPO_URL)} />
          <IconButton
            icon="logo-instagram"
            label="Instagram"
            onPress={() => Linking.openURL(INSTAGRAM_URL)}
          />
          <IconButton
            icon="logo-linkedin"
            label="LinkedIn"
            onPress={() => Linking.openURL(LINKEDIN_URL)}
          />
        </View>
      </Card>

      <Card style={section === 'about' ? undefined : styles.hidden}>
        <SectionTitle icon="pricetag-outline">Version</SectionTitle>
        <BodyText size={13}>Glimbo {appVersion()}</BodyText>
        {appBuildVersion() ? (
          <BodyText muted size={12}>
            Build {appBuildVersion()}
          </BodyText>
        ) : null}
        {appRuntimeVersion() ? (
          <BodyText muted size={12}>
            Runtime {appRuntimeVersion()}
          </BodyText>
        ) : null}
        {appManifestId() ? (
          <BodyText muted size={12}>
            Manifest {appManifestId()?.slice(0, 8)}
          </BodyText>
        ) : null}
      </Card>

      <Card style={section === 'about' ? undefined : styles.hidden}>
        <SectionTitle icon="document-text-outline">Open source licenses</SectionTitle>
        <BodyText muted size={13}>
          Libraries and tools that power Glimbo.
        </BodyText>
        <View style={styles.chips}>
          <Button
            label="View licenses"
            icon="document-text-outline"
            variant="secondary"
            onPress={() => router.push('/licenses' as Href)}
          />
        </View>
      </Card>
      <Modal
        visible={pendingConfirm !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setPendingConfirm(null)}
      >
        <View style={styles.dialogScrim}>
          <View
            style={[
              styles.dialog,
              { backgroundColor: colors.surface, borderColor: colors.hairline },
            ]}
          >
            <Text style={[styles.dialogTitle, { color: colors.ink }]}>
              {pendingConfirm?.title}
            </Text>
            <Text style={[styles.dialogBody, { color: colors.muted }]}>
              {pendingConfirm?.message}
            </Text>
            <View style={styles.dialogActions}>
              <Button
                label="Cancel"
                variant="secondary"
                onPress={() => setPendingConfirm(null)}
              />
              <Button
                label={pendingConfirm?.confirmLabel ?? 'Confirm'}
                variant={pendingConfirm?.destructive ? 'danger' : 'primary'}
                onPress={() => {
                  const action = pendingConfirm?.onConfirm;
                  setPendingConfirm(null);
                  action?.();
                }}
              />
            </View>
          </View>
        </View>
      </Modal>
    </Page>
    </Animated.View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, alignItems: 'center' },
    switchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    brandRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    brandName: { color: colors.ink, fontSize: 20, fontWeight: '700' },
    dialogScrim: {
      flex: 1,
      backgroundColor: 'rgba(15, 21, 18, 0.45)',
      alignItems: 'center',
      justifyContent: 'center',
      padding: spacing.xl,
    },
    dialog: {
      width: '100%',
      maxWidth: 380,
      borderWidth: 1,
      borderRadius: 20,
      padding: spacing.lg,
      gap: spacing.md,
      shadowColor: '#000000',
      shadowOpacity: 0.2,
      shadowRadius: 20,
      shadowOffset: { width: 0, height: 10 },
    },
    dialogTitle: { fontSize: 19, fontWeight: '700' },
    dialogBody: { fontSize: 14, lineHeight: 20 },
    dialogActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: spacing.sm },
    hidden: { display: 'none' },
  });
}
