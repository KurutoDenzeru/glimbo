import {
  Button,
  DatePicker,
  Form,
  HStack,
  Image,
  Label,
  Link,
  Picker,
  RNHostView,
  Section,
  Text,
  Toggle,
  VStack,
} from '@expo/ui/swift-ui';
import {
  background,
  buttonStyle,
  font,
  foregroundStyle,
  frame,
  pickerStyle,
  scrollContentBackground,
  tag,
} from '@expo/ui/swift-ui/modifiers';
import { useRouter } from 'expo-router';
import { useEffect, useState, type ComponentProps } from 'react';
import { AppLogo } from '@/components/AppLogo';
import { IosPrimaryButton } from '@/components/native/IosPrimaryButton';
import { IosHost, IosSheetHeader, iosSecondary, useIosPalette } from '@/components/native/ios';
import { useApp } from '@/lib/app-context';
import { backupFilename } from '@/lib/backup';
import { confirmAction } from '@/lib/confirm';
import { pickBackup, shareBackup } from '@/lib/data-transfer';
import { CURRENCIES, CURRENCY_LABELS } from '@/lib/money';
import { APPEARANCE_VALUES, type Appearance } from '@/lib/validation';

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

export function SettingsScreen() {
  const router = useRouter();
  const palette = useIosPalette();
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
  } = useApp();
  const [dataMessage, setDataMessage] = useState<string | null>(null);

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
      <VStack spacing={0} modifiers={[frame({ maxWidth: 9999 })]}>
        <IosSheetHeader title="Settings" onClose={() => router.back()} />
        <Form
          modifiers={[
            scrollContentBackground('hidden'),
            background(palette.background),
            frame({ maxWidth: 9999 }),
          ]}
        >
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
            label="App lock"
            systemImage="lock"
            isOn={settings.appLock}
            onIsOnChange={(value) => {
              if (value !== settings.appLock) updateSettings({ appLock: value });
            }}
          />
        </Section>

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
        </Section>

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

        <Section
          header={
            <SectionHeader
              icon="folder"
              title="Data"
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
          <Button
            label="Delete all data"
            systemImage="trash"
            role="destructive"
            onPress={handleDeleteAll}
            modifiers={[buttonStyle('bordered')]}
          />
          {dataMessage ? (
            <Text modifiers={[font({ size: 13 }), foregroundStyle(iosSecondary)]}>
              {dataMessage}
            </Text>
          ) : null}
        </Section>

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
              <Text modifiers={[font({ size: 12 }), foregroundStyle(iosSecondary)]}>
                Open source under Apache 2.0. No account, no server, no telemetry.
              </Text>
            </VStack>
          </HStack>
          <Link
            label="GitHub"
            destination={REPO_URL}
            modifiers={[buttonStyle('bordered'), frame({ maxWidth: 9999 })]}
          />
          <Link
            label="Instagram"
            destination={INSTAGRAM_URL}
            modifiers={[buttonStyle('bordered'), frame({ maxWidth: 9999 })]}
          />
          <Link
            label="LinkedIn"
            destination={LINKEDIN_URL}
            modifiers={[buttonStyle('bordered'), frame({ maxWidth: 9999 })]}
          />
          <Button
            label="Show onboarding"
            systemImage="sparkles"
            onPress={openOnboarding}
            modifiers={[buttonStyle('plain')]}
          />
        </Section>
        </Form>
      </VStack>
    </IosHost>
  );
}
