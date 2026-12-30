import {
  Button,
  Card,
  Column,
  DropdownMenu,
  DropdownMenuItem,
  Icon,
  IconButton,
  LazyColumn,
  OutlinedButton,
  OutlinedIconButton,
  RNHostView,
  Row,
  Switch,
  TimePickerDialog,
} from '@expo/ui/jetpack-compose';
import { AppText as Text } from '@/components/native/AppText.android';
import { fillMaxSize, fillMaxWidth, paddingAll, semantics, weight } from '@expo/ui/jetpack-compose/modifiers';
import AnimationIcon from '@expo/material-symbols/animation.xml';
import ArrowBackIcon from '@expo/material-symbols/arrow_back.xml';
import ArrowDropDownIcon from '@expo/material-symbols/arrow_drop_down.xml';
import CalendarMonthIcon from '@expo/material-symbols/calendar_month.xml';
import CheckIcon from '@expo/material-symbols/check.xml';
import FolderIcon from '@expo/material-symbols/folder.xml';
import FormatSizeIcon from '@expo/material-symbols/format_size.xml';
import InfoIcon from '@expo/material-symbols/info.xml';
import LockIcon from '@expo/material-symbols/lock.xml';
import NotificationsIcon from '@expo/material-symbols/notifications.xml';
import PaletteIcon from '@expo/material-symbols/palette.xml';
import PaymentsIcon from '@expo/material-symbols/payments.xml';
import RestartAltIcon from '@expo/material-symbols/restart_alt.xml';
import ScheduleIcon from '@expo/material-symbols/schedule.xml';
import { useRouter, type Href } from 'expo-router';
import { useEffect, useState } from 'react';
import { Linking } from 'react-native';
import { AppLogo } from '@/components/AppLogo';
import { SocialIcon } from '@/components/SocialIcon';
import { ThemeSegmentedControl } from '@/components/ThemeSegmentedControl';
import { AndroidHost, AndroidSectionHeader, useAndroidPalette } from '@/components/native/android';
import { useApp } from '@/lib/app-context';
import { backupFilename } from '@/lib/backup';
import { confirmAction } from '@/lib/confirm';
import { pickBackup, shareBackup } from '@/lib/data-transfer';
import { BILLING_CYCLES, CYCLE_LABELS, type BillingCycle } from '@/lib/billing';
import type { UpcomingSort } from '@/lib/calendar-view';
import { CURRENCIES, CURRENCY_LABELS } from '@/lib/money';
import { useResponsiveLayout } from '@/lib/responsive';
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

const REPO_URL = 'https://github.com/KurutoDenzeru/glimbo';
const INSTAGRAM_URL = 'https://www.instagram.com/krtclcdy/';
const LINKEDIN_URL = 'https://www.linkedin.com/in/kurtcalacday/';

const APPEARANCE_LABELS: Record<Appearance, string> = {
  system: 'System',
  light: 'Light',
  dark: 'Dark',
};

const REMINDER_DAY_OPTIONS = [0, 1, 3, 7, 14];

export function SettingsScreen({ section }: { section: SettingsSectionId }) {
  const router = useRouter();
  const palette = useAndroidPalette();
  const layout = useResponsiveLayout();
  const side = Math.max(layout.gutter, (layout.width - layout.contentWidth) / 2);
  const meta = settingsSection(section);
  const {
    settings,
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
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [timeFormatOpen, setTimeFormatOpen] = useState(false);
  const [reminderDaysOpen, setReminderDaysOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [timePickerOpen, setTimePickerOpen] = useState(false);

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
      confirmAction(
        'Import backup?',
        'This replaces all subscriptions, price history, and settings on this device.',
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
    confirmAction(
      'Delete all data?',
      'This removes every subscription, price history, and setting from this device.',
      () => {
        void deleteAllData();
      },
    );
  }

  const calendarStatusText = settings.calendarId
    ? calendarStatus === 'connected'
      ? `Connected${calendarMessage ? ` · ${calendarMessage}` : ''}`
      : calendarMessage ?? 'Connected'
    : 'Not connected';
  const selectedCalendar = calendars.find((calendar) => calendar.id === settings.calendarId);
  const reminderDaysLabel =
    settings.reminderDays === 0
      ? 'On the day'
      : `${settings.reminderDays} day${settings.reminderDays === 1 ? '' : 's'} before`;
  const timeDate = new Date(2000, 0, 1, settings.reminderHour, settings.reminderMinute);

  return (
    <AndroidHost forceTopInset>
      <Column modifiers={[fillMaxSize()]}>
        <LazyColumn
          contentPadding={{ start: side, top: 24, end: side, bottom: 96 }}
          verticalArrangement={{ spacedBy: 12 }}
          modifiers={[fillMaxWidth()]}
        >
          <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 12 }} modifiers={[fillMaxWidth()]}>
            <IconButton onClick={() => router.back()}>
              <Icon source={ArrowBackIcon} size={22} tint={palette.ink} contentDescription="Back" />
            </IconButton>
            <Column modifiers={[weight(1)]} verticalArrangement={{ spacedBy: 2 }}>
              <Text color={palette.ink} style={{ fontSize: 22, fontWeight: '700' }}>
                {meta.title}
              </Text>
              <Text color={palette.muted} style={{ fontSize: 12 }}>
                {meta.subtitle}
              </Text>
            </Column>
          </Row>
          {section === 'appearance' ? (
          <Card modifiers={[fillMaxWidth()]}>
            <Column modifiers={[paddingAll(16)]} verticalArrangement={{ spacedBy: 12 }}>
              <AndroidSectionHeader icon={PaletteIcon} title="Appearance" color={palette.ink} />
              <Text color={palette.muted} style={{ fontSize: 12 }}>
                Theme and contrast for every screen.
              </Text>
              <RNHostView matchContents={{ vertical: true }} modifiers={[fillMaxWidth()]}>
                <ThemeSegmentedControl
                  value={settings.appearance}
                  options={APPEARANCE_VALUES.map((value) => ({
                    value,
                    label: APPEARANCE_LABELS[value],
                  }))}
                  onChange={(value) => updateSettings({ appearance: value })}
                  accessibilityLabel="Appearance"
                />
              </RNHostView>
              <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 12 }} modifiers={[fillMaxWidth()]}>
                <Column modifiers={[weight(1)]} verticalArrangement={{ spacedBy: 2 }}>
                  <Text color={palette.ink} style={{ fontSize: 14, fontWeight: '500' }}>
                    High contrast
                  </Text>
                  <Text color={palette.muted} style={{ fontSize: 12 }}>
                    Stronger text and borders for easier reading.
                  </Text>
                </Column>
                <Switch
                  value={settings.highContrast}
                  onCheckedChange={(value) => updateSettings({ highContrast: value })}
                />
              </Row>
            </Column>
          </Card>
          ) : null}

          {section === 'appearance' ? (
          <Card modifiers={[fillMaxWidth()]}>
            <Column modifiers={[paddingAll(16)]} verticalArrangement={{ spacedBy: 12 }}>
              <AndroidSectionHeader icon={FormatSizeIcon} title="Typography" color={palette.ink} />
              <Text color={palette.muted} style={{ fontSize: 12 }}>
                Choose a clearer font and text size.
              </Text>
              <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 12 }} modifiers={[fillMaxWidth()]}>
                <Column modifiers={[weight(1)]} verticalArrangement={{ spacedBy: 2 }}>
                  <Text color={palette.ink} style={{ fontSize: 14, fontWeight: '500' }}>
                    Dyslexic font
                  </Text>
                  <Text color={palette.muted} style={{ fontSize: 12 }}>
                    Use OpenDyslexic across the app.
                  </Text>
                </Column>
                <Switch
                  value={settings.dyslexicFont}
                  onCheckedChange={(value) => updateSettings({ dyslexicFont: value })}
                />
              </Row>
              <Text color={palette.ink} style={{ fontSize: 13, fontWeight: '500' }}>
                Font size
              </Text>
              <RNHostView matchContents={{ vertical: true }} modifiers={[fillMaxWidth()]}>
                <ThemeSegmentedControl
                  value={settings.fontSize}
                  options={FONT_SIZE_VALUES.map((value) => ({
                    value,
                    label: FONT_SIZE_LABELS[value],
                  }))}
                  onChange={(value) => updateSettings({ fontSize: value })}
                  accessibilityLabel="Font size"
                />
              </RNHostView>
            </Column>
          </Card>
          ) : null}

          {section === 'appearance' ? (
          <Card modifiers={[fillMaxWidth()]}>
            <Column modifiers={[paddingAll(16)]} verticalArrangement={{ spacedBy: 12 }}>
              <AndroidSectionHeader icon={AnimationIcon} title="Motion" color={palette.ink} />
              <Text color={palette.muted} style={{ fontSize: 12 }}>
                Control animation across the app.
              </Text>
              <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 12 }} modifiers={[fillMaxWidth()]}>
                <Column modifiers={[weight(1)]} verticalArrangement={{ spacedBy: 2 }}>
                  <Text color={palette.ink} style={{ fontSize: 14, fontWeight: '500' }}>
                    Reduce motion
                  </Text>
                  <Text color={palette.muted} style={{ fontSize: 12 }}>
                    Turn off page flips, counters, and bouncing motion.
                  </Text>
                </Column>
                <Switch
                  value={settings.reduceMotion}
                  onCheckedChange={(value) => updateSettings({ reduceMotion: value })}
                />
              </Row>
              <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 12 }} modifiers={[fillMaxWidth()]}>
                <Column modifiers={[weight(1)]} verticalArrangement={{ spacedBy: 2 }}>
                  <Text color={palette.ink} style={{ fontSize: 14, fontWeight: '500' }}>
                    Haptics
                  </Text>
                  <Text color={palette.muted} style={{ fontSize: 12 }}>
                    Use light taps and save feedback on supported devices.
                  </Text>
                </Column>
                <Switch
                  value={settings.haptics}
                  onCheckedChange={(value) => updateSettings({ haptics: value })}
                />
              </Row>
            </Column>
          </Card>
          ) : null}

          {section === 'security' ? (
          <Card modifiers={[fillMaxWidth()]}>
            <Column modifiers={[paddingAll(16)]} verticalArrangement={{ spacedBy: 12 }}>
              <AndroidSectionHeader icon={LockIcon} title="Privacy and security" color={palette.ink} />
              <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 12 }} modifiers={[fillMaxWidth()]}>
                <Column modifiers={[weight(1)]} verticalArrangement={{ spacedBy: 2 }}>
                  <Text color={palette.ink} style={{ fontSize: 14, fontWeight: '500' }}>
                    App lock
                  </Text>
                  <Text color={palette.muted} style={{ fontSize: 12 }}>
                    Ask for biometrics or passcode when the app opens.
                  </Text>
                </Column>
                <Switch
                  value={settings.appLock}
                  onCheckedChange={(value) => updateSettings({ appLock: value })}
                />
              </Row>
            </Column>
          </Card>
          ) : null}

          {section === 'preferences' ? (
          <Card modifiers={[fillMaxWidth()]}>
            <Column modifiers={[paddingAll(16)]} verticalArrangement={{ spacedBy: 12 }}>
              <AndroidSectionHeader icon={RestartAltIcon} title="New subscriptions" color={palette.ink} />
              <Text color={palette.muted} style={{ fontSize: 12 }}>
                Defaults for the Add subscription form.
              </Text>
              <SettingDropdown
                label="Billing cycle"
                value={CYCLE_LABELS[settings.defaultBillingCycle]}
                options={BILLING_CYCLES.map((cycle) => ({ value: cycle, label: CYCLE_LABELS[cycle] }))}
                selected={settings.defaultBillingCycle}
                onSelect={(value) =>
                  updateSettings({ defaultBillingCycle: value as BillingCycle })
                }
              />
              <SettingDropdown
                label="Category"
                value={settings.defaultCategory}
                options={CATEGORIES.map((category) => ({ value: category, label: category }))}
                selected={settings.defaultCategory}
                onSelect={(value) => updateSettings({ defaultCategory: value })}
              />
              <SettingDropdown
                label="Reminder mode"
                value={REMINDER_MODE_LABELS[settings.defaultReminderMode]}
                options={REMINDER_MODE_VALUES.map((mode) => ({
                  value: mode,
                  label: REMINDER_MODE_LABELS[mode],
                }))}
                selected={settings.defaultReminderMode}
                onSelect={(value) =>
                  updateSettings({
                    defaultReminderMode: value as typeof settings.defaultReminderMode,
                  })
                }
              />
              <SettingDropdown
                label="Upcoming sort"
                value={
                  settings.defaultSort === 'date'
                    ? 'By date'
                    : settings.defaultSort === 'price'
                      ? 'By price'
                      : 'By name'
                }
                options={[
                  { value: 'date', label: 'By date' },
                  { value: 'price', label: 'By price' },
                  { value: 'name', label: 'By name' },
                ]}
                selected={settings.defaultSort}
                onSelect={(value) => updateSettings({ defaultSort: value as UpcomingSort })}
              />
            </Column>
          </Card>
          ) : null}

          {section === 'preferences' ? (
          <Card modifiers={[fillMaxWidth()]}>
            <Column modifiers={[paddingAll(16)]} verticalArrangement={{ spacedBy: 12 }}>
              <AndroidSectionHeader icon={PaymentsIcon} title="Currency" color={palette.ink} />
              <Text color={palette.muted} style={{ fontSize: 12 }}>
                Used for totals and charts.
              </Text>
              <DropdownMenu
                expanded={currencyOpen}
                onDismissRequest={() => setCurrencyOpen(false)}
                cornerRadius={16}
              >
                <DropdownMenu.Trigger>
                  <OutlinedButton onClick={() => setCurrencyOpen(true)} modifiers={[fillMaxWidth()]}>
                    <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 8 }} modifiers={[fillMaxWidth()]}>
                      <Text color={palette.ink} style={{ fontSize: 14, fontWeight: '500' }} modifiers={[weight(1)]}>
                        {CURRENCY_LABELS[settings.currency]}
                      </Text>
                      <Icon source={ArrowDropDownIcon} size={20} tint={palette.muted} contentDescription="" />
                    </Row>
                  </OutlinedButton>
                </DropdownMenu.Trigger>
                <DropdownMenu.Items>
                  {CURRENCIES.map((currency) => (
                    <DropdownMenuItem
                      key={currency}
                      onClick={() => {
                        setCurrencyOpen(false);
                        if (currency !== settings.currency) updateSettings({ currency });
                      }}
                    >
                      {currency === settings.currency ? (
                        <DropdownMenuItem.LeadingIcon>
                          <Icon source={CheckIcon} size={18} tint={palette.accent} contentDescription="" />
                        </DropdownMenuItem.LeadingIcon>
                      ) : null}
                      <DropdownMenuItem.Text>
                        <Text>{CURRENCY_LABELS[currency]}</Text>
                      </DropdownMenuItem.Text>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenu.Items>
              </DropdownMenu>
            </Column>
          </Card>
          ) : null}

          {section === 'preferences' ? (
          <Card modifiers={[fillMaxWidth()]}>
            <Column modifiers={[paddingAll(16)]} verticalArrangement={{ spacedBy: 12 }}>
              <AndroidSectionHeader icon={NotificationsIcon} title="Renewal reminders" color={palette.ink} />
              <Text color={palette.muted} style={{ fontSize: 12 }}>
                Days before a renewal for notifications and calendar alarms.
              </Text>
              <DropdownMenu
                expanded={reminderDaysOpen}
                onDismissRequest={() => setReminderDaysOpen(false)}
                cornerRadius={16}
              >
                <DropdownMenu.Trigger>
                  <OutlinedButton onClick={() => setReminderDaysOpen(true)} modifiers={[fillMaxWidth()]}>
                    <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 8 }} modifiers={[fillMaxWidth()]}>
                      <Text color={palette.ink} style={{ fontSize: 14, fontWeight: '500' }} modifiers={[weight(1)]}>
                        Remind me · {reminderDaysLabel}
                      </Text>
                      <Icon source={ArrowDropDownIcon} size={20} tint={palette.muted} contentDescription="" />
                    </Row>
                  </OutlinedButton>
                </DropdownMenu.Trigger>
                <DropdownMenu.Items>
                  {REMINDER_DAY_OPTIONS.map((days) => (
                    <DropdownMenuItem
                      key={days}
                      onClick={() => {
                        setReminderDaysOpen(false);
                        if (days !== settings.reminderDays) updateSettings({ reminderDays: days });
                      }}
                    >
                      {days === settings.reminderDays ? (
                        <DropdownMenuItem.LeadingIcon>
                          <Icon source={CheckIcon} size={18} tint={palette.accent} contentDescription="" />
                        </DropdownMenuItem.LeadingIcon>
                      ) : null}
                      <DropdownMenuItem.Text>
                        <Text>{days === 0 ? 'On the day' : `${days} day${days === 1 ? '' : 's'} before`}</Text>
                      </DropdownMenuItem.Text>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenu.Items>
              </DropdownMenu>

              <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 12 }} modifiers={[fillMaxWidth()]}>
                <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 8 }} modifiers={[weight(1)]}>
                  <Icon source={ScheduleIcon} size={20} tint={palette.accent} contentDescription="" />
                  <Text color={palette.ink} style={{ fontSize: 14, fontWeight: '500' }}>
                    Notification time
                  </Text>
                </Row>
                <OutlinedButton onClick={() => setTimePickerOpen(true)}>
                  <Text color={palette.accent} style={{ fontSize: 14, fontWeight: '600' }}>
                    {reminderTimeLabel(settings.reminderHour, settings.reminderMinute, settings.timeFormat)}
                  </Text>
                </OutlinedButton>
              </Row>
              <OutlinedButton
                onClick={() => {
                  void refreshNotifications().then((granted) =>
                    setNotificationMessage(
                      granted
                        ? 'Notifications enabled.'
                        : 'Permission denied. Allow notifications in device settings.',
                    ),
                  );
                }}
                modifiers={[fillMaxWidth()]}
              >
                <Text color={palette.accent} style={{ fontSize: 13, fontWeight: '600' }}>
                  Enable notifications
                </Text>
              </OutlinedButton>
              {notificationMessage ? (
                <Text color={palette.muted} style={{ fontSize: 12 }}>
                  {notificationMessage}
                </Text>
              ) : null}
            </Column>
          </Card>
          ) : null}

          {section === 'preferences' ? (
          <Card modifiers={[fillMaxWidth()]}>
            <Column modifiers={[paddingAll(16)]} verticalArrangement={{ spacedBy: 12 }}>
              <AndroidSectionHeader icon={ScheduleIcon} title="Time format" color={palette.ink} />
              <Text color={palette.muted} style={{ fontSize: 12 }}>
                Use 12-hour or 24-hour labels for reminder times.
              </Text>
              <DropdownMenu
                expanded={timeFormatOpen}
                onDismissRequest={() => setTimeFormatOpen(false)}
                cornerRadius={16}
              >
                <DropdownMenu.Trigger>
                  <OutlinedButton onClick={() => setTimeFormatOpen(true)} modifiers={[fillMaxWidth()]}>
                    <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 8 }} modifiers={[fillMaxWidth()]}>
                      <Text color={palette.ink} style={{ fontSize: 14, fontWeight: '500' }} modifiers={[weight(1)]}>
                        {TIME_FORMAT_LABELS[settings.timeFormat]}
                      </Text>
                      <Icon source={ArrowDropDownIcon} size={20} tint={palette.muted} contentDescription="" />
                    </Row>
                  </OutlinedButton>
                </DropdownMenu.Trigger>
                <DropdownMenu.Items>
                  {TIME_FORMAT_VALUES.map((format) => (
                    <DropdownMenuItem
                      key={format}
                      onClick={() => {
                        setTimeFormatOpen(false);
                        if (format !== settings.timeFormat) {
                          updateSettings({ timeFormat: format as TimeFormat });
                        }
                      }}
                    >
                      {format === settings.timeFormat ? (
                        <DropdownMenuItem.LeadingIcon>
                          <Icon source={CheckIcon} size={18} tint={palette.accent} contentDescription="" />
                        </DropdownMenuItem.LeadingIcon>
                      ) : null}
                      <DropdownMenuItem.Text>
                        <Text>{TIME_FORMAT_LABELS[format]}</Text>
                      </DropdownMenuItem.Text>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenu.Items>
              </DropdownMenu>
            </Column>
          </Card>
          ) : null}

          {section === 'preferences' ? (
          <Card modifiers={[fillMaxWidth()]}>
            <Column modifiers={[paddingAll(16)]} verticalArrangement={{ spacedBy: 12 }}>
              <AndroidSectionHeader icon={CalendarMonthIcon} title="Calendar" color={palette.ink} />
              <Text color={palette.muted} style={{ fontSize: 12 }}>
                One-way sync: Glimbo writes renewal events to the calendar you pick.
              </Text>
              <SettingDropdown
                label="First day of week"
                value={WEEK_START_LABELS[settings.weekStartsOn]}
                options={WEEK_START_VALUES.map((value) => ({
                  value,
                  label: WEEK_START_LABELS[value],
                }))}
                selected={settings.weekStartsOn}
                onSelect={(value) => updateSettings({ weekStartsOn: value as WeekStart })}
              />
              <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 8 }}>
                <Icon source={CalendarMonthIcon} size={18} tint={palette.accent} contentDescription="" />
                <Text color={palette.ink} style={{ fontSize: 13 }}>
                  {calendarStatusText}
                </Text>
              </Row>
              {calendarStatus === 'denied' ? (
                <Text color={palette.danger} style={{ fontSize: 13 }}>
                  {calendarMessage ?? 'Calendar permission was denied. Local data is safe.'}
                </Text>
              ) : null}
              <Row horizontalArrangement={{ spacedBy: 8 }} verticalAlignment="center">
                <Button onClick={() => connectCalendar()}>
                  <Text color={palette.onAccent} style={{ fontSize: 14, fontWeight: '600' }}>
                    {settings.calendarId ? 'Reconnect calendar' : 'Connect calendar'}
                  </Text>
                </Button>
                {settings.calendarId ? (
                  <OutlinedButton onClick={() => disconnectCalendar()}>
                    <Text color={palette.accent} style={{ fontSize: 14, fontWeight: '600' }}>
                      Disconnect
                    </Text>
                  </OutlinedButton>
                ) : null}
              </Row>
              {settings.calendarId && calendars.length > 0 ? (
                <DropdownMenu
                  expanded={calendarOpen}
                  onDismissRequest={() => setCalendarOpen(false)}
                  cornerRadius={16}
                >
                  <DropdownMenu.Trigger>
                    <OutlinedButton onClick={() => setCalendarOpen(true)} modifiers={[fillMaxWidth()]}>
                      <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 8 }} modifiers={[fillMaxWidth()]}>
                        <Text color={palette.ink} style={{ fontSize: 14, fontWeight: '500' }} modifiers={[weight(1)]}>
                          {selectedCalendar?.title ?? 'Choose calendar'}
                        </Text>
                        <Icon source={ArrowDropDownIcon} size={20} tint={palette.muted} contentDescription="" />
                      </Row>
                    </OutlinedButton>
                  </DropdownMenu.Trigger>
                  <DropdownMenu.Items>
                    {calendars.map((calendar) => (
                      <DropdownMenuItem
                        key={calendar.id}
                        onClick={() => {
                          setCalendarOpen(false);
                          if (calendar.id !== settings.calendarId) connectCalendar(calendar.id);
                        }}
                      >
                        {calendar.id === settings.calendarId ? (
                          <DropdownMenuItem.LeadingIcon>
                            <Icon source={CheckIcon} size={18} tint={palette.accent} contentDescription="" />
                          </DropdownMenuItem.LeadingIcon>
                        ) : null}
                        <DropdownMenuItem.Text>
                          <Text>{calendar.title}</Text>
                        </DropdownMenuItem.Text>
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenu.Items>
                </DropdownMenu>
              ) : null}
            </Column>
          </Card>
          ) : null}

          {section === 'data' ? (
          <Card modifiers={[fillMaxWidth()]}>
            <Column modifiers={[paddingAll(16)]} verticalArrangement={{ spacedBy: 12 }}>
              <AndroidSectionHeader icon={RestartAltIcon} title="Trash" color={palette.ink} />
              <Text color={palette.muted} style={{ fontSize: 12 }}>
                Deleted subscriptions stay here until auto delete. Restore them or remove them forever.
              </Text>
              <RNHostView matchContents={{ vertical: true }} modifiers={[fillMaxWidth()]}>
                <ThemeSegmentedControl
                  value={String(settings.trashRetentionDays)}
                  options={TRASH_RETENTION_DAYS.map((days) => ({
                    value: String(days),
                    label: trashRetentionLabel(days),
                  }))}
                  onChange={(value) =>
                    updateSettings({ trashRetentionDays: Number(value) })
                  }
                  accessibilityLabel="Auto delete after"
                />
              </RNHostView>
              <OutlinedButton onClick={() => router.push('/trash' as Href)} modifiers={[fillMaxWidth()]}>
                <Text color={palette.accent} style={{ fontSize: 13, fontWeight: '600' }}>
                  Open Trash
                </Text>
              </OutlinedButton>
            </Column>
          </Card>
          ) : null}

          {section === 'data' ? (
          <Card modifiers={[fillMaxWidth()]}>
            <Column modifiers={[paddingAll(16)]} verticalArrangement={{ spacedBy: 12 }}>
              <AndroidSectionHeader icon={FolderIcon} title="Backup" color={palette.ink} />
              <Text color={palette.muted} style={{ fontSize: 12 }}>
                Backups include subscriptions, price history, and settings.
              </Text>
              <Row horizontalArrangement={{ spacedBy: 8 }} verticalAlignment="center" modifiers={[fillMaxWidth()]}>
                <Button onClick={() => void handleExport()} modifiers={[weight(1)]}>
                  <Text color={palette.onAccent} style={{ fontSize: 13, fontWeight: '600' }}>
                    Export data
                  </Text>
                </Button>
                <OutlinedButton onClick={() => void handleImport()} modifiers={[weight(1)]}>
                  <Text color={palette.accent} style={{ fontSize: 13, fontWeight: '600' }}>
                    Import data
                  </Text>
                </OutlinedButton>
              </Row>
              {dataMessage ? (
                <Text color={palette.muted} style={{ fontSize: 12 }}>
                  {dataMessage}
                </Text>
              ) : null}
            </Column>
          </Card>
          ) : null}

          {section === 'data' ? (
          <Card modifiers={[fillMaxWidth()]}>
            <Column modifiers={[paddingAll(16)]} verticalArrangement={{ spacedBy: 12 }}>
              <AndroidSectionHeader icon={RestartAltIcon} title="Reset" color={palette.ink} />
              <Text color={palette.muted} style={{ fontSize: 12 }}>
                Replay the first-launch tour or erase everything on this device.
              </Text>
              <OutlinedButton onClick={openOnboarding} modifiers={[fillMaxWidth()]}>
                <Text color={palette.accent} style={{ fontSize: 13, fontWeight: '600' }}>
                  Show onboarding
                </Text>
              </OutlinedButton>
              <OutlinedButton onClick={handleDeleteAll} modifiers={[fillMaxWidth()]}>
                <Text color={palette.danger} style={{ fontSize: 13, fontWeight: '600' }}>
                  Delete all data
                </Text>
              </OutlinedButton>
            </Column>
          </Card>
          ) : null}

          {section === 'about' ? (
          <Card modifiers={[fillMaxWidth()]}>
            <Column modifiers={[paddingAll(16)]} verticalArrangement={{ spacedBy: 10 }}>
              <AndroidSectionHeader icon={InfoIcon} title="About" color={palette.ink} />
              <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 12 }} modifiers={[fillMaxWidth()]}>
                <RNHostView matchContents>
                  <AppLogo size={56} />
                </RNHostView>
                <Column modifiers={[weight(1)]} verticalArrangement={{ spacedBy: 2 }}>
                  <Text color={palette.ink} style={{ fontSize: 17, fontWeight: 'bold' }}>
                    Glimbo
                  </Text>
                  <Text color={palette.muted} style={{ fontSize: 13 }}>
                    Local-first subscription tracker for iOS, Android, and web.
                  </Text>
                </Column>
              </Row>
              <Row horizontalArrangement={{ spacedBy: 12 }} verticalAlignment="center" modifiers={[fillMaxWidth()]}>
                <OutlinedIconButton
                  onClick={() => void Linking.openURL(REPO_URL)}
                  modifiers={[semantics({ contentDescription: 'GitHub' })]}
                >
                  <RNHostView matchContents>
                    <SocialIcon name="github" size={20} />
                  </RNHostView>
                </OutlinedIconButton>
                <OutlinedIconButton
                  onClick={() => void Linking.openURL(INSTAGRAM_URL)}
                  modifiers={[semantics({ contentDescription: 'Instagram' })]}
                >
                  <RNHostView matchContents>
                    <SocialIcon name="instagram" size={20} />
                  </RNHostView>
                </OutlinedIconButton>
                <OutlinedIconButton
                  onClick={() => void Linking.openURL(LINKEDIN_URL)}
                  modifiers={[semantics({ contentDescription: 'LinkedIn' })]}
                >
                  <RNHostView matchContents>
                    <SocialIcon name="linkedin" size={20} />
                  </RNHostView>
                </OutlinedIconButton>
              </Row>
            </Column>
          </Card>
          ) : null}

          {section === 'about' ? (
          <Card modifiers={[fillMaxWidth()]}>
            <Column modifiers={[paddingAll(16)]} verticalArrangement={{ spacedBy: 8 }}>
              <AndroidSectionHeader icon={InfoIcon} title="Version" color={palette.ink} />
              <Text color={palette.ink} style={{ fontSize: 14 }}>
                Glimbo {appVersion()}
              </Text>
              {appBuildVersion() ? (
                <Text color={palette.muted} style={{ fontSize: 12 }}>
                  Build {appBuildVersion()}
                </Text>
              ) : null}
              {appRuntimeVersion() ? (
                <Text color={palette.muted} style={{ fontSize: 12 }}>
                  Runtime {appRuntimeVersion()}
                </Text>
              ) : null}
              {appManifestId() ? (
                <Text color={palette.muted} style={{ fontSize: 12 }}>
                  Manifest {appManifestId()?.slice(0, 8)}
                </Text>
              ) : null}
            </Column>
          </Card>
          ) : null}

          {section === 'about' ? (
          <Card modifiers={[fillMaxWidth()]}>
            <Column modifiers={[paddingAll(16)]} verticalArrangement={{ spacedBy: 10 }}>
              <AndroidSectionHeader icon={InfoIcon} title="Open source licenses" color={palette.ink} />
              <Text color={palette.muted} style={{ fontSize: 12 }}>
                Libraries and tools that power Glimbo.
              </Text>
              <OutlinedButton onClick={() => router.push('/licenses' as Href)} modifiers={[fillMaxWidth()]}>
                <Text color={palette.accent} style={{ fontSize: 13, fontWeight: '600' }}>
                  View licenses
                </Text>
              </OutlinedButton>
            </Column>
          </Card>
          ) : null}
        </LazyColumn>

        {timePickerOpen ? (
          <TimePickerDialog
            initialDate={timeDate.toISOString()}
            onDateSelected={(date) => {
              setTimePickerOpen(false);
              const hour = date.getHours();
              const minute = date.getMinutes();
              if (hour !== settings.reminderHour || minute !== settings.reminderMinute) {
                updateSettings({ reminderHour: hour, reminderMinute: minute });
              }
            }}
            onDismissRequest={() => setTimePickerOpen(false)}
          />
        ) : null}
      </Column>
    </AndroidHost>
  );
}

function SettingDropdown({
  label,
  value,
  options,
  selected,
  onSelect,
}: {
  label: string;
  value: string;
  options: { value: string; label: string }[];
  selected: string;
  onSelect: (value: string) => void;
}) {
  const palette = useAndroidPalette();
  const [open, setOpen] = useState(false);
  return (
    <DropdownMenu expanded={open} onDismissRequest={() => setOpen(false)} cornerRadius={16}>
      <DropdownMenu.Trigger>
        <OutlinedButton onClick={() => setOpen(true)} modifiers={[fillMaxWidth()]}>
          <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 8 }} modifiers={[fillMaxWidth()]}>
            <Text color={palette.ink} style={{ fontSize: 14, fontWeight: '500' }} modifiers={[weight(1)]}>
              {label} · {value}
            </Text>
            <Icon source={ArrowDropDownIcon} size={20} tint={palette.muted} contentDescription="" />
          </Row>
        </OutlinedButton>
      </DropdownMenu.Trigger>
      <DropdownMenu.Items>
        {options.map((option) => (
          <DropdownMenuItem
            key={option.value}
            onClick={() => {
              setOpen(false);
              if (option.value !== selected) onSelect(option.value);
            }}
          >
            {option.value === selected ? (
              <DropdownMenuItem.LeadingIcon>
                <Icon source={CheckIcon} size={18} tint={palette.accent} contentDescription="" />
              </DropdownMenuItem.LeadingIcon>
            ) : null}
            <DropdownMenuItem.Text>
              <Text>{option.label}</Text>
            </DropdownMenuItem.Text>
          </DropdownMenuItem>
        ))}
      </DropdownMenu.Items>
    </DropdownMenu>
  );
}
