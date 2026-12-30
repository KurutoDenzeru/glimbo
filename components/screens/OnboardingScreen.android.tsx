import {
  Box,
  Button,
  Column,
  DropdownMenu,
  DropdownMenuItem,
  Icon,
  OutlinedButton,
  RNHostView,
  Row,
  Shape,
  Surface,
  TextButton,
} from '@expo/ui/jetpack-compose';
import { AppText as Text } from '@/components/native/AppText.android';
import {
  animated,
  background,
  clip,
  fillMaxSize,
  fillMaxWidth,
  graphicsLayer,
  padding,
  paddingAll,
  Shapes,
  size,
  spring,
  tween,
  weight,
} from '@expo/ui/jetpack-compose/modifiers';
import ArrowDropDownIcon from '@expo/material-symbols/arrow_drop_down.xml';
import CalendarMonthIcon from '@expo/material-symbols/calendar_month.xml';
import CheckIcon from '@expo/material-symbols/check.xml';
import DashboardIcon from '@expo/material-symbols/dashboard.xml';
import LockIcon from '@expo/material-symbols/lock.xml';
import NotificationsIcon from '@expo/material-symbols/notifications.xml';
import PaymentsIcon from '@expo/material-symbols/payments.xml';
import SellIcon from '@expo/material-symbols/sell.xml';
import { useEffect, useState } from 'react';
import { AppLogo } from '@/components/AppLogo';
import { BrandIcon } from '@/components/BrandIcon';
import { AndroidHost, useAndroidPalette } from '@/components/native/android';
import { useApp } from '@/lib/app-context';
import { authenticateAppLock, getAppLockSupport, type AppLockSupport } from '@/lib/app-lock';
import { findBrandById } from '@/lib/catalog';
import { detectLocaleDefaults } from '@/lib/locale';
import { CURRENCIES, CURRENCY_LABELS, type Currency } from '@/lib/money';
import { ONBOARDING_STEPS } from '@/lib/onboarding';
import { useResponsiveLayout } from '@/lib/responsive';
import { TIME_FORMAT_LABELS, TIME_FORMAT_VALUES, type TimeFormat } from '@/lib/validation';

const STEP_ICONS = [
  DashboardIcon,
  SellIcon,
  PaymentsIcon,
  NotificationsIcon,
  LockIcon,
  CalendarMonthIcon,
];

const REMINDER_DAY_OPTIONS = [0, 1, 3, 7, 14];

const CARD_RADIUS = {
  topStart: 24,
  topEnd: 24,
  bottomStart: 24,
  bottomEnd: 24,
};

export function OnboardingScreen() {
  const palette = useAndroidPalette();
  const layout = useResponsiveLayout();
  const side = Math.max(
    layout.gutter,
    (layout.width - Math.min(layout.width - layout.gutter * 2, 560)) / 2,
  );
  const { completeOnboarding, settings, updateSettings, refreshNotifications } = useApp();
  const [step, setStep] = useState(0);
  const [bob, setBob] = useState(false);
  const [currencyOpen, setCurrencyOpen] = useState(false);
  const [timeFormatOpen, setTimeFormatOpen] = useState(false);
  const [reminderDaysOpen, setReminderDaysOpen] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState<string | null>(null);
  const [lockSupport, setLockSupport] = useState<AppLockSupport | null>(null);
  const current = ONBOARDING_STEPS[step];
  const isLast = step === ONBOARDING_STEPS.length - 1;
  const localeDefaults = detectLocaleDefaults();
  const reminderDaysLabel =
    settings.reminderDays === 0
      ? 'On the day'
      : `${settings.reminderDays} day${settings.reminderDays === 1 ? '' : 's'} before`;

  useEffect(() => {
    const timer = setInterval(() => setBob((value) => !value), 1100);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    void getAppLockSupport().then(setLockSupport);
  }, []);

  async function enableNotifications() {
    const granted = await refreshNotifications();
    setNotificationMessage(
      granted
        ? 'Notifications enabled.'
        : 'Permission denied. You can allow notifications in device settings.',
    );
  }

  async function toggleAppLock() {
    if (settings.appLock) {
      await updateSettings({ appLock: false });
      return;
    }
    if (!lockSupport?.available) return;
    const ok = await authenticateAppLock();
    if (ok) await updateSettings({ appLock: true });
  }

  return (
    <AndroidHost forceTopInset>
      <Column
        modifiers={[fillMaxSize(), padding(side, layout.isLandscape ? 12 : 20, side, layout.isLandscape ? 12 : 20)]}
        verticalArrangement={{ spacedBy: 16 }}
      >
        <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 8 }} modifiers={[fillMaxWidth()]}>
          <RNHostView matchContents>
            <AppLogo size={26} />
          </RNHostView>
          <Text color={palette.ink} style={{ fontSize: 18, fontWeight: 'bold' }} modifiers={[weight(1)]}>
            Glimbo
          </Text>
          <TextButton onClick={() => completeOnboarding()}>
            <Text color={palette.muted} style={{ fontSize: 14, fontWeight: '600' }}>
              Skip
            </Text>
          </TextButton>
        </Row>

        <Column
          modifiers={[fillMaxWidth(), weight(1)]}
          horizontalAlignment="center"
          verticalArrangement="center"
        >
          <Surface
            color={palette.surface}
            shape={Shape.RoundedCorner({ cornerRadii: CARD_RADIUS })}
            modifiers={[fillMaxWidth()]}
          >
            <Column
              horizontalAlignment="center"
              verticalArrangement={{ spacedBy: 16 }}
              modifiers={[paddingAll(20), fillMaxWidth()]}
            >
              <Box
                modifiers={[
                  graphicsLayer({
                    translationY: animated(bob ? -6 : 6, tween({ durationMillis: 1100, easing: 'ease' })),
                    rotationZ: animated(step % 2 === 0 ? -3 : 3, spring({ dampingRatio: 0.5, stiffness: 180 })),
                  }),
                ]}
              >
                <Surface
                  color={palette.accentSoft}
                  shape={Shape.RoundedCorner({ cornerRadii: CARD_RADIUS })}
                  modifiers={[paddingAll(22)]}
                >
                  <Icon source={STEP_ICONS[step]} size={54} tint={palette.accent} contentDescription="" />
                </Surface>
              </Box>

              {current.brands.length > 0 ? (
                <Box
                  modifiers={[
                    graphicsLayer({
                      translationY: animated(step % 2 === 0 ? 0 : 4, spring({ dampingRatio: 0.55, stiffness: 180 })),
                    }),
                  ]}
                >
                  <Row horizontalArrangement={{ spacedBy: 10 }} verticalAlignment="center">
                    {current.brands.map((id) => {
                      const brand = findBrandById(id);
                      if (!brand) return null;
                      return (
                        <RNHostView key={brand.id} matchContents>
                          <BrandIcon
                            name={brand.name}
                            brandId={brand.id}
                            category={brand.category}
                            size={44}
                          />
                        </RNHostView>
                      );
                    })}
                  </Row>
                </Box>
              ) : null}

              {current.key === 'currency' ? (
                <Column horizontalAlignment="center" verticalArrangement={{ spacedBy: 8 }}>
                  <Text color={palette.muted} style={{ fontSize: 12, textAlign: 'center' }}>
                    Detected locale: {localeDefaults.languageTag}
                  </Text>
                  <DropdownMenu
                    expanded={currencyOpen}
                    onDismissRequest={() => setCurrencyOpen(false)}
                    cornerRadius={16}
                  >
                    <DropdownMenu.Trigger>
                      <OutlinedButton onClick={() => setCurrencyOpen(true)}>
                        <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 8 }}>
                          <Text color={palette.ink} style={{ fontSize: 14, fontWeight: '500' }}>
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
                            if (currency !== settings.currency) {
                              void updateSettings({ currency: currency as Currency });
                            }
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
                  <DropdownMenu
                    expanded={timeFormatOpen}
                    onDismissRequest={() => setTimeFormatOpen(false)}
                    cornerRadius={16}
                  >
                    <DropdownMenu.Trigger>
                      <OutlinedButton onClick={() => setTimeFormatOpen(true)}>
                        <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 8 }}>
                          <Text color={palette.ink} style={{ fontSize: 14, fontWeight: '500' }}>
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
                              void updateSettings({ timeFormat: format as TimeFormat });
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
              ) : null}

              {current.key === 'notifications' ? (
                <Column horizontalAlignment="center" verticalArrangement={{ spacedBy: 10 }}>
                  <DropdownMenu
                    expanded={reminderDaysOpen}
                    onDismissRequest={() => setReminderDaysOpen(false)}
                    cornerRadius={16}
                  >
                    <DropdownMenu.Trigger>
                      <OutlinedButton onClick={() => setReminderDaysOpen(true)}>
                        <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 8 }}>
                          <Text color={palette.ink} style={{ fontSize: 14, fontWeight: '500' }}>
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
                            if (days !== settings.reminderDays) {
                              void updateSettings({ reminderDays: days });
                            }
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
                  <OutlinedButton onClick={() => void enableNotifications()}>
                    <Text color={palette.accent} style={{ fontSize: 14, fontWeight: '600' }}>
                      Enable notifications
                    </Text>
                  </OutlinedButton>
                  {notificationMessage ? (
                    <Text color={palette.muted} style={{ fontSize: 12, textAlign: 'center' }}>
                      {notificationMessage}
                    </Text>
                  ) : null}
                </Column>
              ) : null}

              {current.key === 'appLock' ? (
                <Column horizontalAlignment="center" verticalArrangement={{ spacedBy: 8 }}>
                  <OutlinedButton onClick={() => void toggleAppLock()}>
                    <Text color={palette.accent} style={{ fontSize: 14, fontWeight: '600' }}>
                      {settings.appLock ? 'App lock is on' : 'Enable app lock'}
                    </Text>
                  </OutlinedButton>
                  <Text color={palette.muted} style={{ fontSize: 12, textAlign: 'center' }}>
                    {lockSupport?.label ?? 'Checking device support.'}
                  </Text>
                </Column>
              ) : null}

              <Text
                color={palette.ink}
                style={{ fontSize: 26, fontWeight: 'bold', textAlign: 'center' }}
              >
                {current.title}
              </Text>
              <Text color={palette.muted} style={{ fontSize: 14, textAlign: 'center', lineHeight: 20 }}>
                {current.body}
              </Text>
            </Column>
          </Surface>
        </Column>

        <Row horizontalArrangement="center" verticalAlignment="center" modifiers={[fillMaxWidth()]}>
          <Row horizontalArrangement={{ spacedBy: 6 }} verticalAlignment="center">
            {ONBOARDING_STEPS.map((item, index) => (
              <Box
                key={item.key}
                modifiers={[
                  size(8, 8),
                  clip(Shapes.Circle),
                  background(index === step ? palette.accent : palette.hairline),
                  graphicsLayer({
                    scaleX: animated(index === step ? 1.5 : 1, spring({ dampingRatio: 0.45, stiffness: 220 })),
                    scaleY: animated(index === step ? 1.5 : 1, spring({ dampingRatio: 0.45, stiffness: 220 })),
                  }),
                ]}
              />
            ))}
          </Row>
        </Row>

        <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 10 }} modifiers={[fillMaxWidth()]}>
          {step > 0 ? (
            <OutlinedButton onClick={() => setStep(step - 1)} modifiers={[weight(1)]}>
              <Text color={palette.accent} style={{ fontSize: 14, fontWeight: '600' }}>
                Back
              </Text>
            </OutlinedButton>
          ) : null}
          <Button
            onClick={() => {
              if (isLast) completeOnboarding();
              else setStep(step + 1);
            }}
            modifiers={[weight(1)]}
          >
            <Text color={palette.onAccent} style={{ fontSize: 14, fontWeight: '600' }}>
              {isLast ? 'Get started' : 'Next'}
            </Text>
          </Button>
        </Row>
      </Column>
    </AndroidHost>
  );
}
