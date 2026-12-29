import {
  Button,
  DatePicker,
  Form,
  HStack,
  Image,
  Label,
  Picker,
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
import { useEffect, type ComponentProps } from 'react';
import { IosHost, IosSheetHeader, iosSecondary, useIosPalette } from '@/components/native/ios';
import { useApp } from '@/lib/app-context';
import { CURRENCIES, CURRENCY_LABELS } from '@/lib/money';
import { APPEARANCE_VALUES, type Appearance } from '@/lib/validation';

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
  } = useApp();

  useEffect(() => {
    if (settings.calendarId) refreshCalendars();
  }, [settings.calendarId, refreshCalendars]);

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
              icon="paintpalette"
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
          <Button
            label={settings.calendarId ? 'Reconnect calendar' : 'Connect calendar'}
            systemImage="calendar.badge.plus"
            onPress={() => connectCalendar()}
            modifiers={[buttonStyle('borderedProminent')]}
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
              icon="info.circle"
              title="About"
              color={palette.accent}
              ink={palette.ink}
            />
          }
        >
          <Button
            label="Show onboarding"
            systemImage="sparkles"
            onPress={openOnboarding}
            modifiers={[buttonStyle('plain')]}
          />
          <Text modifiers={[font({ size: 13 }), foregroundStyle(iosSecondary)]}>
            Glimbo keeps all data on this device. No account, no server, no telemetry.
          </Text>
        </Section>
        </Form>
      </VStack>
    </IosHost>
  );
}
