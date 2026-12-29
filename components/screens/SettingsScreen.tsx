import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { StyleSheet, Switch, Text, View } from 'react-native';
import { BodyText, Button, Card, Chip, IconButton, Page, SectionTitle } from '@/components/WebUI';
import { useApp } from '@/lib/app-context';
import { CURRENCIES, CURRENCY_LABELS } from '@/lib/money';
import { reminderTimeLabel } from '@/lib/settings';
import { APPEARANCE_VALUES, type Appearance } from '@/lib/validation';
import { useWebColors } from '@/lib/web-theme';
import { spacing, type ThemeColors } from '@/lib/theme';

const APPEARANCE_LABELS: Record<Appearance, string> = {
  system: 'System',
  light: 'Light',
  dark: 'Dark',
};

const REMINDER_DAY_OPTIONS = [0, 1, 3, 7, 14];
const REMINDER_HOURS = [8, 9, 12, 18, 20];

export function SettingsScreen() {
  const router = useRouter();
  const colors = useWebColors();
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
  const styles = createStyles(colors);

  useEffect(() => {
    if (settings.calendarId) refreshCalendars();
  }, [settings.calendarId, refreshCalendars]);

  return (
    <Page
      title="Settings"
      subtitle="Reminders, calendar, and appearance"
      action={<IconButton icon="close" label="Close settings" onPress={() => router.back()} />}
    >
      <Card>
        <SectionTitle icon="color-palette-outline">Appearance</SectionTitle>
        <View style={styles.chips}>
          {APPEARANCE_VALUES.map((value) => (
            <Chip
              key={value}
              label={APPEARANCE_LABELS[value]}
              selected={settings.appearance === value}
              onPress={() => updateSettings({ appearance: value })}
            />
          ))}
        </View>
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

      <Card>
        <SectionTitle icon="cash-outline">Currency</SectionTitle>
        <BodyText muted size={13}>
          Used for totals and charts.
        </BodyText>
        <View style={styles.chips}>
          {CURRENCIES.map((currency) => (
            <Chip
              key={currency}
              label={CURRENCY_LABELS[currency]}
              selected={settings.currency === currency}
              onPress={() => updateSettings({ currency })}
            />
          ))}
        </View>
      </Card>

      <Card>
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
              label={reminderTimeLabel(hour, 0)}
              selected={settings.reminderHour === hour}
              onPress={() => updateSettings({ reminderHour: hour, reminderMinute: 0 })}
            />
          ))}
        </View>
      </Card>

      <Card>
        <SectionTitle icon="calendar-outline">Calendar</SectionTitle>
        <BodyText muted size={13}>
          One-way sync: Glimbo writes renewal events to the calendar you pick.
        </BodyText>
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

      <Card>
        <SectionTitle icon="information-circle-outline">About</SectionTitle>
        <View style={styles.chips}>
          <Button
            label="Show onboarding"
            icon="sparkles-outline"
            variant="secondary"
            onPress={openOnboarding}
          />
        </View>
        <BodyText muted size={13}>
          Glimbo keeps all data on this device. No account, no server, no telemetry.
        </BodyText>
      </Card>
    </Page>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    chips: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, alignItems: 'center' },
    switchRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
  });
}
