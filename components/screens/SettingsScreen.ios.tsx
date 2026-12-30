import {
  Button,
  DatePicker,
  Form,
  HStack,
  Image,
  Label,
  Picker,
  RNHostView,
  Section,
  Toggle,
  VStack,
} from '@expo/ui/swift-ui';
import { AppText as Text } from '@/components/native/AppText.ios';
import {
  background,
  buttonStyle,
  font,
  foregroundStyle,
  frame,
  glassEffect,
  padding,
  pickerStyle,
  scrollContentBackground,
  tag,
} from '@expo/ui/swift-ui/modifiers';
import { useRouter, type Href } from 'expo-router';
import { useEffect, useState, type ComponentProps } from 'react';
import { Linking } from 'react-native';
import { AppLogo } from '@/components/AppLogo';
import { SocialIcon } from '@/components/SocialIcon';
import { IosPrimaryButton } from '@/components/native/IosPrimaryButton';
import { IosHost, IosSheetHeader, iosSecondary, useIosPalette } from '@/components/native/ios';
import { useApp } from '@/lib/app-context';
import { backupFilename } from '@/lib/backup';
import { confirmAction } from '@/lib/confirm';
import { pickBackup, shareBackup } from '@/lib/data-transfer';
import { BILLING_CYCLES, CYCLE_LABELS, type BillingCycle } from '@/lib/billing';
import type { UpcomingSort } from '@/lib/calendar-view';
import { CURRENCIES, CURRENCY_LABELS } from '@/lib/money';
import { useResponsiveLayout } from '@/lib/responsive';
import { TRASH_RETENTION_DAYS, trashRetentionLabel } from '@/lib/settings';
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

function SectionHeader({
  icon,
  title,
  color,
  ink,
}: {
  icon: ComponentProps<typeof Image>['systemName'];
  title: string;
  color: string;
  ink: string;
}) {
  return (
    <HStack spacing={6}>
      <Image systemName={icon} size={13} color={color} />
      <Text modifiers={[font({ size: 13, weight: 'semibold' }), foregroundStyle(ink)]}>{title}</Text>
    </HStack>
  );
}

export function SettingsScreen({ section }: { section: SettingsSectionId }) {
  const router = useRouter();
  const palette = useIosPalette();
  const layout = useResponsiveLayout();
  const maxWidth = layout.isWide ? 760 : 9999;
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

  const reminderDate = new Date(2000, 0, 1, settings.reminderHour, settings.reminderMinute);
  const calendarStatusText = settings.calendarId
    ? calendarStatus === 'connected'
      ? `Connected${calendarMessage ? ` · ${calendarMessage}` : ''}`
      : calendarMessage ?? 'Connected'
    : 'Not connected';

  return (
    <IosHost>
      <VStack spacing={0} modifiers={[frame({ maxWidth })]}>
        <IosSheetHeader title={meta.title} onClose={() => router.back()} />
        <Form
          modifiers={[
            scrollContentBackground('hidden'),
            background(palette.background),
            frame({ maxWidth }),
          ]}
        >
        {section === 'appearance' ? (
        <Section
          header={
            <SectionHeader
              icon="circle.lefthalf.filled"
              title="Appearance"
              color={palette.accent}
              ink={palette.ink}
            />
          }
        >
          <Picker
            selection={settings.appearance}
            onSelectionChange={(value) => {
              if (value !== settings.appearance) {
                updateSettings({ appearance: value as Appearance });
              }
            }}
            modifiers={[pickerStyle('segmented')]}
          >
            {APPEARANCE_VALUES.map((value) => (
              <Text key={value} modifiers={[tag(value)]}>
                {APPEARANCE_LABELS[value]}
              </Text>
            ))}
          </Picker>
          <Toggle
            label="High contrast"
            systemImage="circle.lefthalf.filled"
            isOn={settings.highContrast}
            onIsOnChange={(value) => {
              if (value !== settings.highContrast) updateSettings({ highContrast: value });
            }}
          />
        </Section>
        ) : null}

        {section === 'appearance' ? (
        <Section
          header={
            <SectionHeader
              icon="textformat"
              title="Typography"
              color={palette.accent}
              ink={palette.ink}
            />
          }
          footer={
            <Text modifiers={[font({ size: 12 }), foregroundStyle(iosSecondary)]}>
              Choose a clearer font and text size.
            </Text>
          }
        >
          <Toggle
            label="Dyslexic font"
            systemImage="textformat"
            isOn={settings.dyslexicFont}
            onIsOnChange={(value) => {
              if (value !== settings.dyslexicFont) updateSettings({ dyslexicFont: value });
            }}
          />
          <Picker
            label="Font size"
            selection={settings.fontSize}
            onSelectionChange={(value) => {
              if (value !== settings.fontSize) {
                updateSettings({ fontSize: value as typeof settings.fontSize });
              }
            }}
            modifiers={[pickerStyle('segmented')]}
          >
            {FONT_SIZE_VALUES.map((value) => (
              <Text key={value} modifiers={[tag(value)]}>
                {FONT_SIZE_LABELS[value]}
              </Text>
            ))}
          </Picker>
        </Section>
        ) : null}

        {section === 'appearance' ? (
        <Section
          header={
            <SectionHeader
              icon="figure.walk"
              title="Motion"
              color={palette.accent}
              ink={palette.ink}
            />
          }
          footer={
            <Text modifiers={[font({ size: 12 }), foregroundStyle(iosSecondary)]}>
              Control animation across the app.
            </Text>
          }
        >
          <Toggle
            label="Reduce motion"
            systemImage="figure.walk"
            isOn={settings.reduceMotion}
            onIsOnChange={(value) => {
              if (value !== settings.reduceMotion) updateSettings({ reduceMotion: value });
            }}
          />
          <Toggle
            label="Haptics"
            systemImage="hand.tap"
            isOn={settings.haptics}
            onIsOnChange={(value) => {
              if (value !== settings.haptics) updateSettings({ haptics: value });
            }}
          />
        </Section>
        ) : null}

        {section === 'security' ? (
        <Section
          header={
            <SectionHeader
              icon="lock"
              title="Privacy and security"
              color={palette.accent}
              ink={palette.ink}
            />
          }
        >
          <Toggle
            label="App lock"
            systemImage="lock"
            isOn={settings.appLock}
            onIsOnChange={(value) => {
              if (value !== settings.appLock) updateSettings({ appLock: value });
            }}
          />
        </Section>
        ) : null}

        {section === 'preferences' ? (
        <Section
          header={
            <SectionHeader
              icon="plus.circle"
              title="New subscriptions"
              color={palette.accent}
              ink={palette.ink}
            />
          }
          footer={
            <Text modifiers={[font({ size: 12 }), foregroundStyle(iosSecondary)]}>
              Defaults for the Add subscription form.
            </Text>
          }
        >
          <Picker
            label="Billing cycle"
            selection={settings.defaultBillingCycle}
            onSelectionChange={(value) => {
              if (value !== settings.defaultBillingCycle) {
                updateSettings({ defaultBillingCycle: value as BillingCycle });
              }
            }}
            modifiers={[pickerStyle('menu')]}
          >
            {BILLING_CYCLES.map((cycle) => (
              <Text key={cycle} modifiers={[tag(cycle)]}>
                {CYCLE_LABELS[cycle]}
              </Text>
            ))}
          </Picker>
          <Picker
            label="Category"
            selection={settings.defaultCategory}
            onSelectionChange={(value) => {
              if (value !== settings.defaultCategory) {
                updateSettings({ defaultCategory: value as string });
              }
            }}
            modifiers={[pickerStyle('menu')]}
          >
            {CATEGORIES.map((category) => (
              <Text key={category} modifiers={[tag(category)]}>
                {category}
              </Text>
            ))}
          </Picker>
          <Picker
            label="Reminder mode"
            selection={settings.defaultReminderMode}
            onSelectionChange={(value) => {
              if (value !== settings.defaultReminderMode) {
                updateSettings({ defaultReminderMode: value as typeof settings.defaultReminderMode });
              }
            }}
            modifiers={[pickerStyle('menu')]}
          >
            {REMINDER_MODE_VALUES.map((mode) => (
              <Text key={mode} modifiers={[tag(mode)]}>
                {REMINDER_MODE_LABELS[mode]}
              </Text>
            ))}
          </Picker>
          <Picker
            label="Upcoming sort"
            selection={settings.defaultSort}
            onSelectionChange={(value) => {
              if (value !== settings.defaultSort) {
                updateSettings({ defaultSort: value as UpcomingSort });
              }
            }}
            modifiers={[pickerStyle('menu')]}
          >
            {(['date', 'price', 'name'] as UpcomingSort[]).map((value) => (
              <Text key={value} modifiers={[tag(value)]}>
                {value === 'date' ? 'By date' : value === 'price' ? 'By price' : 'By name'}
              </Text>
            ))}
          </Picker>
        </Section>
        ) : null}

        {section === 'preferences' ? (
        <Section
          header={
            <SectionHeader
              icon="dollarsign.circle"
              title="Currency"
              color={palette.accent}
              ink={palette.ink}
            />
          }
          footer={
            <Text modifiers={[font({ size: 12 }), foregroundStyle(iosSecondary)]}>
              Used for totals and charts.
            </Text>
          }
        >
          <Picker
            label={<Label title="Display currency" systemImage="banknote" />}
            selection={settings.currency}
            onSelectionChange={(value) => {
              if (value !== settings.currency) {
                updateSettings({ currency: value as typeof settings.currency });
              }
            }}
            modifiers={[pickerStyle('menu')]}
          >
            {CURRENCIES.map((currency) => (
              <Text key={currency} modifiers={[tag(currency)]}>
                {CURRENCY_LABELS[currency]}
              </Text>
            ))}
          </Picker>
        </Section>
        ) : null}

        {section === 'preferences' ? (
        <Section
          header={
            <SectionHeader
              icon="bell"
              title="Reminders"
              color={palette.accent}
              ink={palette.ink}
            />
          }
        >
          <Picker
            label={<Label title="Remind me" systemImage="bell" />}
            selection={String(settings.reminderDays)}
            onSelectionChange={(value) => {
              if (Number(value) !== settings.reminderDays) {
                updateSettings({ reminderDays: Number(value) });
              }
            }}
            modifiers={[pickerStyle('menu')]}
          >
            {REMINDER_DAY_OPTIONS.map((days) => (
              <Text key={days} modifiers={[tag(String(days))]}>
                {days === 0 ? 'On the day' : `${days} day${days === 1 ? '' : 's'} before`}
              </Text>
            ))}
          </Picker>
          <DatePicker
            title="Notification time"
            selection={reminderDate}
            displayedComponents={['hourAndMinute']}
            onDateChange={(date) => {
              if (
                date.getHours() !== settings.reminderHour ||
                date.getMinutes() !== settings.reminderMinute
              ) {
                updateSettings({ reminderHour: date.getHours(), reminderMinute: date.getMinutes() });
              }
            }}
          />
          <Button
            label="Enable notifications"
            systemImage="bell.badge"
            onPress={() => {
              void refreshNotifications().then((granted) =>
                setNotificationMessage(
                  granted
                    ? 'Notifications enabled.'
                    : 'Permission denied. Allow notifications in device settings.',
                ),
              );
            }}
            modifiers={[buttonStyle('bordered')]}
          />
          {notificationMessage ? (
            <Text modifiers={[font({ size: 12 }), foregroundStyle(iosSecondary)]}>
              {notificationMessage}
            </Text>
          ) : null}
        </Section>
        ) : null}

        {section === 'preferences' ? (
        <Section
          header={
            <SectionHeader
              icon="clock"
              title="Time format"
              color={palette.accent}
              ink={palette.ink}
            />
          }
        >
          <Picker
            label={<Label title="Time format" systemImage="clock" />}
            selection={settings.timeFormat}
            onSelectionChange={(value) => {
              if (value !== settings.timeFormat) {
                updateSettings({ timeFormat: value as TimeFormat });
              }
            }}
            modifiers={[pickerStyle('menu')]}
          >
            {TIME_FORMAT_VALUES.map((format) => (
              <Text key={format} modifiers={[tag(format)]}>
                {TIME_FORMAT_LABELS[format]}
              </Text>
            ))}
          </Picker>
        </Section>
        ) : null}

        {section === 'preferences' ? (
        <Section
          header={
            <SectionHeader
              icon="calendar"
              title="Calendar"
              color={palette.accent}
              ink={palette.ink}
            />
          }
          footer={
            <Text modifiers={[font({ size: 12 }), foregroundStyle(iosSecondary)]}>
              One-way sync: Glimbo writes renewal events to the calendar you pick.
            </Text>
          }
        >
          <Picker
            label="First day of week"
            selection={settings.weekStartsOn}
            onSelectionChange={(value) => {
              if (value !== settings.weekStartsOn) {
                updateSettings({ weekStartsOn: value as WeekStart });
              }
            }}
            modifiers={[pickerStyle('menu')]}
          >
            {WEEK_START_VALUES.map((value) => (
              <Text key={value} modifiers={[tag(value)]}>
                {WEEK_START_LABELS[value]}
              </Text>
            ))}
          </Picker>
          <HStack spacing={8}>
            <Image systemName="calendar.badge.checkmark" size={16} color={palette.accent} />
            <Text modifiers={[font({ size: 14 }), foregroundStyle(palette.ink)]}>
              {calendarStatusText}
            </Text>
          </HStack>
          {calendarStatus === 'denied' ? (
            <Text modifiers={[font({ size: 13 }), foregroundStyle(palette.danger)]}>
              {calendarMessage ?? 'Calendar permission was denied. Local data is safe.'}
            </Text>
          ) : null}
          <IosPrimaryButton
            label={settings.calendarId ? 'Reconnect calendar' : 'Connect calendar'}
            systemImage="calendar.badge.plus"
            onPress={() => connectCalendar()}
          />
          {settings.calendarId && calendars.length > 0 ? (
            <Picker
              label={<Label title="Calendar" systemImage="calendar" />}
              selection={settings.calendarId}
              onSelectionChange={(value) => connectCalendar(String(value))}
              modifiers={[pickerStyle('menu')]}
            >
              {calendars.map((calendar) => (
                <Text key={calendar.id} modifiers={[tag(calendar.id)]}>
                  {calendar.title}
                </Text>
              ))}
            </Picker>
          ) : null}
          {settings.calendarId ? (
            <Button
              label="Disconnect"
              role="destructive"
              onPress={() => disconnectCalendar()}
              modifiers={[buttonStyle('bordered')]}
            />
          ) : null}
        </Section>
        ) : null}

        {section === 'data' ? (
        <Section
          header={
            <SectionHeader
              icon="trash"
              title="Trash"
              color={palette.accent}
              ink={palette.ink}
            />
          }
          footer={
            <Text modifiers={[font({ size: 12 }), foregroundStyle(iosSecondary)]}>
              Deleted subscriptions stay here until auto delete. Restore them or remove them forever.
            </Text>
          }
        >
          <Picker
            label="Auto delete after"
            selection={String(settings.trashRetentionDays)}
            onSelectionChange={(value) => {
              const days = Number(value);
              if (days !== settings.trashRetentionDays) {
                updateSettings({ trashRetentionDays: days });
              }
            }}
            modifiers={[pickerStyle('segmented')]}
          >
            {TRASH_RETENTION_DAYS.map((days) => (
              <Text key={days} modifiers={[tag(String(days))]}>
                {trashRetentionLabel(days)}
              </Text>
            ))}
          </Picker>
          <Button
            label="Open Trash"
            systemImage="trash"
            onPress={() => router.push('/trash' as Href)}
            modifiers={[buttonStyle('bordered')]}
          />
        </Section>
        ) : null}

        {section === 'data' ? (
        <Section
          header={
            <SectionHeader
              icon="folder"
              title="Backup"
              color={palette.accent}
              ink={palette.ink}
            />
          }
          footer={
            <Text modifiers={[font({ size: 12 }), foregroundStyle(iosSecondary)]}>
              Backups include subscriptions, price history, and settings.
            </Text>
          }
        >
          <Button
            label="Export data"
            systemImage="square.and.arrow.up"
            onPress={() => void handleExport()}
            modifiers={[buttonStyle('bordered')]}
          />
          <Button
            label="Import data"
            systemImage="square.and.arrow.down"
            onPress={() => void handleImport()}
            modifiers={[buttonStyle('bordered')]}
          />
          {dataMessage ? (
            <Text modifiers={[font({ size: 13 }), foregroundStyle(iosSecondary)]}>
              {dataMessage}
            </Text>
          ) : null}
        </Section>
        ) : null}

        {section === 'data' ? (
        <Section
          header={
            <SectionHeader
              icon="arrow.counterclockwise"
              title="Reset"
              color={palette.accent}
              ink={palette.ink}
            />
          }
          footer={
            <Text modifiers={[font({ size: 12 }), foregroundStyle(iosSecondary)]}>
              Replay the first-launch tour or erase everything on this device.
            </Text>
          }
        >
          <Button
            label="Show onboarding"
            systemImage="sparkles"
            onPress={openOnboarding}
            modifiers={[buttonStyle('bordered')]}
          />
          <Button
            label="Delete all data"
            systemImage="trash"
            role="destructive"
            onPress={handleDeleteAll}
            modifiers={[buttonStyle('bordered')]}
          />
        </Section>
        ) : null}

        {section === 'about' ? (
        <Section
          header={
            <SectionHeader
              icon="info.circle"
              title="About"
              color={palette.accent}
              ink={palette.ink}
            />
          }
        >
          <HStack spacing={12}>
            <RNHostView matchContents>
              <AppLogo size={56} />
            </RNHostView>
            <VStack
              spacing={2}
              alignment="leading"
              modifiers={[frame({ maxWidth: 9999, alignment: 'leading' })]}
            >
              <Text modifiers={[font({ size: 17, weight: 'bold' }), foregroundStyle(palette.ink)]}>
                Glimbo
              </Text>
              <Text modifiers={[font({ size: 13 }), foregroundStyle(iosSecondary)]}>
                Local-first subscription tracker for iOS, Android, and web.
              </Text>
            </VStack>
          </HStack>
          <HStack spacing={12}>
            <Button
              onPress={() => void Linking.openURL(REPO_URL)}
              modifiers={[
                buttonStyle('plain'),
                padding({ all: 10 }),
                glassEffect({
                  glass: { variant: 'regular', interactive: true },
                  shape: 'circle',
                }),
              ]}
            >
              <RNHostView matchContents>
                <SocialIcon name="github" size={20} />
              </RNHostView>
            </Button>
            <Button
              onPress={() => void Linking.openURL(INSTAGRAM_URL)}
              modifiers={[
                buttonStyle('plain'),
                padding({ all: 10 }),
                glassEffect({
                  glass: { variant: 'regular', interactive: true },
                  shape: 'circle',
                }),
              ]}
            >
              <RNHostView matchContents>
                <SocialIcon name="instagram" size={20} />
              </RNHostView>
            </Button>
            <Button
              onPress={() => void Linking.openURL(LINKEDIN_URL)}
              modifiers={[
                buttonStyle('plain'),
                padding({ all: 10 }),
                glassEffect({
                  glass: { variant: 'regular', interactive: true },
                  shape: 'circle',
                }),
              ]}
            >
              <RNHostView matchContents>
                <SocialIcon name="linkedin" size={20} />
              </RNHostView>
            </Button>
          </HStack>
        </Section>
        ) : null}

        {section === 'about' ? (
        <Section
          header={
            <SectionHeader
              icon="tag"
              title="Version"
              color={palette.accent}
              ink={palette.ink}
            />
          }
        >
          <Text modifiers={[font({ size: 14 }), foregroundStyle(palette.ink)]}>
            Glimbo {appVersion()}
          </Text>
          {appBuildVersion() ? (
            <Text modifiers={[font({ size: 12 }), foregroundStyle(iosSecondary)]}>
              Build {appBuildVersion()}
            </Text>
          ) : null}
          {appRuntimeVersion() ? (
            <Text modifiers={[font({ size: 12 }), foregroundStyle(iosSecondary)]}>
              Runtime {appRuntimeVersion()}
            </Text>
          ) : null}
          {appManifestId() ? (
            <Text modifiers={[font({ size: 12 }), foregroundStyle(iosSecondary)]}>
              Manifest {appManifestId()?.slice(0, 8)}
            </Text>
          ) : null}
        </Section>
        ) : null}

        {section === 'about' ? (
        <Section
          header={
            <SectionHeader
              icon="doc.text"
              title="Open source licenses"
              color={palette.accent}
              ink={palette.ink}
            />
          }
          footer={
            <Text modifiers={[font({ size: 12 }), foregroundStyle(iosSecondary)]}>
              Libraries and tools that power Glimbo.
            </Text>
          }
        >
          <Button
            label="View licenses"
            systemImage="doc.text"
            onPress={() => router.push('/licenses' as Href)}
            modifiers={[buttonStyle('bordered')]}
          />
        </Section>
        ) : null}
        </Form>
      </VStack>
    </IosHost>
  );
}
