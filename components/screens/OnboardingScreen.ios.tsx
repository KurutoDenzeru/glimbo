import {
  Button,
  HStack,
  Image,
  Label,
  Picker,
  RNHostView,
  ScrollView,
  Spacer,
  VStack,
} from '@expo/ui/swift-ui';
import { AppText as Text } from '@/components/native/AppText.ios';
import {
  Animation,
  animation,
  background,
  buttonStyle,
  controlSize,
  font,
  foregroundStyle,
  frame,
  multilineTextAlignment,
  offset,
  padding,
  pickerStyle,
  rotationEffect,
  scaleEffect,
  shapes,
  tag,
} from '@expo/ui/swift-ui/modifiers';
import { useEffect, useState } from 'react';
import { AppLogo } from '@/components/AppLogo';
import { BrandIcon } from '@/components/BrandIcon';
import { IosPrimaryButton } from '@/components/native/IosPrimaryButton';
import { IosHost, iosSecondary, useIosPalette } from '@/components/native/ios';
import { useApp } from '@/lib/app-context';
import { authenticateAppLock, getAppLockSupport, type AppLockSupport } from '@/lib/app-lock';
import { findBrandById } from '@/lib/catalog';
import { detectLocaleDefaults } from '@/lib/locale';
import { CURRENCIES, CURRENCY_LABELS, type Currency } from '@/lib/money';
import { ONBOARDING_STEPS } from '@/lib/onboarding';
import { useResponsiveLayout } from '@/lib/responsive';
import { TIME_FORMAT_LABELS, TIME_FORMAT_VALUES, type TimeFormat } from '@/lib/validation';

const STEP_ICONS = [
  'dot.radiowaves.left.and.right',
  'square.grid.2x2',
  'dollarsign.circle',
  'bell',
  'lock',
  'calendar.badge.clock',
] as const;

const REMINDER_DAY_OPTIONS = [0, 1, 3, 7, 14];

export function OnboardingScreen() {
  const palette = useIosPalette();
  const layout = useResponsiveLayout();
  const { completeOnboarding, settings, updateSettings, refreshNotifications } = useApp();
  const [step, setStep] = useState(0);
  const [bob, setBob] = useState(false);
  const [notificationMessage, setNotificationMessage] = useState<string | null>(null);
  const [lockSupport, setLockSupport] = useState<AppLockSupport | null>(null);
  const current = ONBOARDING_STEPS[step];
  const isLast = step === ONBOARDING_STEPS.length - 1;
  const localeDefaults = detectLocaleDefaults();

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
    <IosHost>
      <ScrollView>
        <VStack
          spacing={20}
          alignment="leading"
          modifiers={[
            padding({ top: 16 + layout.foldableTopPadding, leading: layout.gutter, trailing: layout.gutter, bottom: 32 }),
            frame({
              minHeight: Math.max(480, layout.height - 120),
              maxWidth: layout.isWide ? 760 : 9999,
              alignment: 'center',
            }),
          ]}
        >
          <HStack spacing={8} modifiers={[frame({ maxWidth: 9999 })]}>
            <RNHostView matchContents>
              <AppLogo size={26} />
            </RNHostView>
            <Text modifiers={[font({ size: 18, weight: 'bold' }), foregroundStyle(palette.ink)]}>
              Glimbo
            </Text>
            <Spacer />
            <Button
              label="Skip"
              onPress={() => completeOnboarding()}
              modifiers={[buttonStyle('plain')]}
            />
          </HStack>

          <VStack
            spacing={16}
            alignment="center"
            modifiers={[
              frame({ maxWidth: 620 }),
              padding({ horizontal: 16, vertical: 24 }),
              background(palette.surface, shapes.roundedRectangle({ cornerRadius: 24 })),
            ]}
          >
            <VStack
              spacing={0}
              alignment="center"
              modifiers={[
                padding({ all: 22 }),
                background(palette.accentSoft, shapes.roundedRectangle({ cornerRadius: 24 })),
                offset({ y: bob ? -6 : 6 }),
                rotationEffect(step % 2 === 0 ? -3 : 3),
                animation(Animation.easeInOut({ duration: 1.1 }), bob),
                animation(Animation.spring({ response: 0.45, dampingFraction: 0.5 }), step),
              ]}
            >
              <Image systemName={STEP_ICONS[step]} size={42} color={palette.accent} />
            </VStack>

            {current.brands.length > 0 ? (
              <HStack
                spacing={10}
                modifiers={[
                  offset({ y: step % 2 === 0 ? 0 : 4 }),
                  animation(Animation.spring({ response: 0.45, dampingFraction: 0.55 }), step),
                ]}
              >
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
              </HStack>
            ) : null}

            {current.key === 'currency' ? (
              <>
                <Text modifiers={[font({ size: 12 }), foregroundStyle(iosSecondary)]}>
                  Detected locale: {localeDefaults.languageTag}
                </Text>
                <Picker
                  label={<Label title="Currency" systemImage="banknote" />}
                  selection={settings.currency}
                  onSelectionChange={(value) => {
                    if (value !== settings.currency) {
                      void updateSettings({ currency: value as Currency });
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
                <Picker
                  label={<Label title="Time format" systemImage="clock" />}
                  selection={settings.timeFormat}
                  onSelectionChange={(value) => {
                    if (value !== settings.timeFormat) {
                      void updateSettings({ timeFormat: value as TimeFormat });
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
              </>
            ) : null}

            {current.key === 'notifications' ? (
              <>
                <Picker
                  label={<Label title="Remind me" systemImage="bell" />}
                  selection={String(settings.reminderDays)}
                  onSelectionChange={(value) => {
                    if (Number(value) !== settings.reminderDays) {
                      void updateSettings({ reminderDays: Number(value) });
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
                <Button
                  label="Enable notifications"
                  systemImage="bell.badge"
                  onPress={() => void enableNotifications()}
                  modifiers={[buttonStyle('bordered')]}
                />
                {notificationMessage ? (
                  <Text modifiers={[font({ size: 12 }), foregroundStyle(iosSecondary)]}>
                    {notificationMessage}
                  </Text>
                ) : null}
              </>
            ) : null}

            {current.key === 'appLock' ? (
              <>
                <Button
                  label={settings.appLock ? 'App lock is on' : 'Enable app lock'}
                  systemImage="lock"
                  onPress={() => void toggleAppLock()}
                  modifiers={[buttonStyle('bordered')]}
                />
                <Text modifiers={[font({ size: 12 }), foregroundStyle(iosSecondary)]}>
                  {lockSupport?.label ?? 'Checking device support.'}
                </Text>
              </>
            ) : null}

            <Text
              modifiers={[
                font({ size: 28, weight: 'bold', design: 'rounded' }),
                foregroundStyle(palette.ink),
                multilineTextAlignment('center'),
              ]}
            >
              {current.title}
            </Text>
            <Text
              modifiers={[
                font({ size: 15 }),
                foregroundStyle(iosSecondary),
                multilineTextAlignment('center'),
              ]}
            >
              {current.body}
            </Text>
          </VStack>

          <HStack spacing={8} modifiers={[frame({ maxWidth: 9999, alignment: 'center' })]}>
            {ONBOARDING_STEPS.map((item, index) => (
              <Text
                key={item.key}
                modifiers={[
                  font({ size: 10 }),
                  foregroundStyle(index === step ? palette.accent : palette.hairline),
                  scaleEffect(index === step ? 1.5 : 1),
                  animation(Animation.spring({ response: 0.4, dampingFraction: 0.45 }), step),
                ]}
              >
                ●
              </Text>
            ))}
          </HStack>

          <HStack spacing={10} modifiers={[frame({ maxWidth: 9999 })]}>
            {step > 0 ? (
              <Button
                label="Back"
                onPress={() => setStep(step - 1)}
                modifiers={[buttonStyle('bordered'), controlSize('large')]}
              />
            ) : null}
            <Spacer />
            <IosPrimaryButton
              label={isLast ? 'Get started' : 'Next'}
              large
              onPress={() => {
                if (isLast) completeOnboarding();
                else setStep(step + 1);
              }}
            />
          </HStack>
        </VStack>
      </ScrollView>
    </IosHost>
  );
}
