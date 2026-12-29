import {
  Button,
  Card,
  Column,
  DropdownMenu,
  DropdownMenuItem,
  Icon,
  LazyColumn,
  OutlinedButton,
  Row,
  SegmentedButton,
  SingleChoiceSegmentedButtonRow,
  Switch,
  Text,
  TimePickerDialog,
} from '@expo/ui/jetpack-compose';
import { fillMaxSize, fillMaxWidth, paddingAll, weight } from '@expo/ui/jetpack-compose/modifiers';
import ArrowDropDownIcon from '@expo/material-symbols/arrow_drop_down.xml';
import CalendarMonthIcon from '@expo/material-symbols/calendar_month.xml';
import CheckIcon from '@expo/material-symbols/check.xml';
import HelpIcon from '@expo/material-symbols/help.xml';
import InfoIcon from '@expo/material-symbols/info.xml';
import NotificationsIcon from '@expo/material-symbols/notifications.xml';
import PaletteIcon from '@expo/material-symbols/palette.xml';
import PaymentsIcon from '@expo/material-symbols/payments.xml';
import ScheduleIcon from '@expo/material-symbols/schedule.xml';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { AndroidHost, AndroidSectionHeader, useAndroidPalette } from '@/components/native/android';
import { useApp } from '@/lib/app-context';
import { CURRENCIES, CURRENCY_LABELS } from '@/lib/money';
import { reminderTimeLabel } from '@/lib/settings';
import { APPEARANCE_VALUES, type Appearance } from '@/lib/validation';

const APPEARANCE_LABELS: Record<Appearance, string> = {
  system: 'System',
  light: 'Light',
  dark: 'Dark',
};

const REMINDER_DAY_OPTIONS = [0, 1, 3, 7, 14];

export function SettingsScreen() {
  const router = useRouter();
  const palette = useAndroidPalette();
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
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [reminderDaysOpen, setReminderDaysOpen] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const [timePickerOpen, setTimePickerOpen] = useState(false);

  useEffect(() => {
    if (settings.calendarId) refreshCalendars();
  }, [settings.calendarId, refreshCalendars]);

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
    <AndroidHost>
      <Column modifiers={[fillMaxSize()]}>
        <LazyColumn
          contentPadding={{ start: 16, top: 16, end: 16, bottom: 96 }}
          verticalArrangement={{ spacedBy: 12 }}
          modifiers={[fillMaxWidth()]}
        >
          <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 12 }} modifiers={[fillMaxWidth()]}>
            <Column modifiers={[weight(1)]} verticalArrangement={{ spacedBy: 2 }}>
              <Text color={palette.ink} style={{ fontSize: 22, fontWeight: '700' }}>
                Settings
              </Text>
              <Text color={palette.muted} style={{ fontSize: 12 }}>
                Preferences, reminders, and calendar sync
              </Text>
            </Column>
            <OutlinedButton onClick={() => router.back()}>
              <Text color={palette.accent} style={{ fontSize: 14, fontWeight: '600' }}>
                Done
              </Text>
            </OutlinedButton>
          </Row>
          <Card modifiers={[fillMaxWidth()]}>
            <Column modifiers={[paddingAll(16)]} verticalArrangement={{ spacedBy: 12 }}>
              <AndroidSectionHeader icon={PaletteIcon} title="Appearance" color={palette.ink} />
              <SingleChoiceSegmentedButtonRow modifiers={[fillMaxWidth()]}>
                {APPEARANCE_VALUES.map((value) => (
                  <SegmentedButton
                    key={value}
                    selected={settings.appearance === value}
                    onClick={() => updateSettings({ appearance: value })}
                    modifiers={[weight(1)]}
                  >
                    <SegmentedButton.Label>
                      <Text style={{ fontSize: 12 }}>{APPEARANCE_LABELS[value]}</Text>
                    </SegmentedButton.Label>
                  </SegmentedButton>
                ))}
              </SingleChoiceSegmentedButtonRow>
              <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 12 }} modifiers={[fillMaxWidth()]}>
                <Column modifiers={[weight(1)]} verticalArrangement={{ spacedBy: 2 }}>
                  <Text color={palette.ink} style={{ fontSize: 14, fontWeight: '500' }}>
                    App lock
                  </Text>
                  <Text color={palette.muted} style={{ fontSize: 12 }}>
                    Ask for biometrics or passcode when the app opens.
                  </Text>
                </Column>
                <Switch value={settings.appLock} onCheckedChange={(value) => updateSettings({ appLock: value })} />
              </Row>
            </Column>
          </Card>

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
                    {reminderTimeLabel(settings.reminderHour, settings.reminderMinute)}
                  </Text>
                </OutlinedButton>
              </Row>
            </Column>
          </Card>

          <Card modifiers={[fillMaxWidth()]}>
            <Column modifiers={[paddingAll(16)]} verticalArrangement={{ spacedBy: 12 }}>
              <AndroidSectionHeader icon={CalendarMonthIcon} title="Calendar" color={palette.ink} />
              <Text color={palette.muted} style={{ fontSize: 12 }}>
                One-way sync: Glimbo writes renewal events to the calendar you pick.
              </Text>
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

          <Card modifiers={[fillMaxWidth()]}>
            <Column modifiers={[paddingAll(16)]} verticalArrangement={{ spacedBy: 12 }}>
              <AndroidSectionHeader icon={HelpIcon} title="Onboarding" color={palette.ink} />
              <OutlinedButton onClick={openOnboarding}>
                <Text color={palette.accent} style={{ fontSize: 14, fontWeight: '600' }}>
                  Show onboarding
                </Text>
              </OutlinedButton>
            </Column>
          </Card>

          <Card modifiers={[fillMaxWidth()]}>
            <Column modifiers={[paddingAll(16)]} verticalArrangement={{ spacedBy: 6 }}>
              <AndroidSectionHeader icon={InfoIcon} title="About" color={palette.ink} />
              <Text color={palette.muted} style={{ fontSize: 13 }}>
                Glimbo keeps all data on this device. No account, no server, no telemetry.
              </Text>
            </Column>
          </Card>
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
