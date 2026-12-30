import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { Animated, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { AppLogo } from '@/components/AppLogo';
import { BrandIcon } from '@/components/BrandIcon';
import { Button, Chip } from '@/components/WebUI';
import { useApp } from '@/lib/app-context';
import { authenticateAppLock, getAppLockSupport, type AppLockSupport } from '@/lib/app-lock';
import { findBrandById } from '@/lib/catalog';
import { detectLocaleDefaults } from '@/lib/locale';
import { CURRENCIES, CURRENCY_LABELS } from '@/lib/money';
import { ONBOARDING_STEPS } from '@/lib/onboarding';
import { useResponsiveLayout } from '@/lib/responsive';
import { useWebColors } from '@/lib/web-theme';
import { TIME_FORMAT_LABELS, TIME_FORMAT_VALUES, type TimeFormat } from '@/lib/validation';
import { spacing, type ThemeColors } from '@/lib/theme';

const REMINDER_DAY_OPTIONS = [0, 1, 3, 7, 14];

const STEP_ICONS: (keyof typeof Ionicons.glyphMap)[] = [
  'pulse-outline',
  'pricetags-outline',
  'cash-outline',
  'notifications-outline',
  'lock-closed-outline',
  'calendar-outline',
];

export function OnboardingScreen() {
  const colors = useWebColors();
  const layout = useResponsiveLayout();
  const { completeOnboarding, settings, updateSettings, refreshNotifications } = useApp();
  const [step, setStep] = useState(0);
  const [notificationMessage, setNotificationMessage] = useState<string | null>(null);
  const [lockSupport, setLockSupport] = useState<AppLockSupport | null>(null);
  const bob = useRef(new Animated.Value(0)).current;
  const pop = useRef(new Animated.Value(1)).current;
  const current = ONBOARDING_STEPS[step];
  const isLast = step === ONBOARDING_STEPS.length - 1;
  const styles = createStyles(colors);
  const localeDefaults = detectLocaleDefaults();

  useEffect(() => {
    void getAppLockSupport().then(setLockSupport);
  }, []);

  async function enableNotifications() {
    if (Platform.OS === 'web') {
      setNotificationMessage('Local notifications work on iOS and Android.');
      return;
    }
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

  useEffect(() => {
    if (settings.reduceMotion) {
      bob.setValue(0);
      return undefined;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration: 1000, useNativeDriver: false }),
        Animated.timing(bob, { toValue: 0, duration: 1000, useNativeDriver: false }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [bob, settings.reduceMotion]);

  useEffect(() => {
    if (settings.reduceMotion) {
      pop.setValue(1);
      return;
    }
    pop.setValue(0);
    Animated.spring(pop, {
      toValue: 1,
      friction: 5,
      tension: 120,
      useNativeDriver: false,
    }).start();
  }, [step, pop, settings.reduceMotion]);

  const bobY = bob.interpolate({ inputRange: [0, 1], outputRange: [6, -6] });
  const popScale = pop.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] });
  const popRotate = pop.interpolate({ inputRange: [0, 1], outputRange: ['-2deg', '0deg'] });
  const popY = pop.interpolate({ inputRange: [0, 1], outputRange: [8, 0] });

  return (
    <View style={[styles.root, { padding: layout.gutter }]}>
      <View
        style={[
          styles.card,
          {
            padding: layout.isCompact ? spacing.lg : spacing.xl,
            gap: layout.isLandscape ? spacing.md : spacing.xl,
            maxWidth: layout.isWide ? 620 : 520,
          },
        ]}
      >
        <View style={styles.topRow}>
          <View style={styles.brandRow}>
            <AppLogo size={28} />
            <Text style={[styles.brand, { color: colors.ink }]}>Glimbo</Text>
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Skip onboarding"
            onPress={() => completeOnboarding()}
          >
            <Text style={[styles.skip, { color: colors.muted }]}>Skip</Text>
          </Pressable>
        </View>

        <View style={styles.hero}>
          <Animated.View
            style={{
              transform: [{ translateY: bobY }, { scale: popScale }, { rotate: popRotate }],
            }}
          >
            <View style={[styles.iconWrap, { backgroundColor: colors.accentSoft }]}>
              <Ionicons name={STEP_ICONS[step]} size={44} color={colors.accent} />
            </View>
          </Animated.View>
          {current.brands.length > 0 ? (
            <Animated.View style={[styles.brands, { transform: [{ translateY: popY }] }]}>
              {current.brands.map((id) => {
                const brand = findBrandById(id);
                if (!brand) return null;
                return (
                  <BrandIcon
                    key={brand.id}
                    name={brand.name}
                    brandId={brand.id}
                    category={brand.category}
                    size={44}
                  />
                );
              })}
            </Animated.View>
          ) : null}
          {current.key === 'currency' ? (
            <View style={styles.currencies}>
              <Text style={[styles.hint, { color: colors.muted }]}>
                Detected locale: {localeDefaults.languageTag}
              </Text>
              {CURRENCIES.map((currency) => (
                <Chip
                  key={currency}
                  label={CURRENCY_LABELS[currency]}
                  selected={settings.currency === currency}
                  onPress={() => void updateSettings({ currency })}
                />
              ))}
              <View style={styles.timeFormats}>
                {TIME_FORMAT_VALUES.map((format) => (
                  <Chip
                    key={format}
                    label={TIME_FORMAT_LABELS[format]}
                    selected={settings.timeFormat === format}
                    onPress={() => void updateSettings({ timeFormat: format as TimeFormat })}
                  />
                ))}
              </View>
            </View>
          ) : null}
          {current.key === 'notifications' ? (
            <View style={[styles.currencies, styles.stepOptions]}>
              {REMINDER_DAY_OPTIONS.map((days) => (
                <Chip
                  key={days}
                  label={days === 0 ? 'On the day' : `${days} day${days === 1 ? '' : 's'} before`}
                  selected={settings.reminderDays === days}
                  onPress={() => void updateSettings({ reminderDays: days })}
                />
              ))}
              <Button
                label="Enable notifications"
                icon="notifications-outline"
                variant="secondary"
                onPress={() => void enableNotifications()}
              />
              {notificationMessage ? (
                <Text style={[styles.hint, { color: colors.muted }]}>{notificationMessage}</Text>
              ) : null}
            </View>
          ) : null}
          {current.key === 'appLock' ? (
            <View style={styles.currencies}>
              <Button
                label={settings.appLock ? 'App lock is on' : 'Enable app lock'}
                icon="lock-closed-outline"
                variant={settings.appLock ? 'primary' : 'secondary'}
                onPress={() => void toggleAppLock()}
              />
              <Text style={[styles.hint, { color: colors.muted }]}>
                {lockSupport?.label ?? 'Checking device support.'}
              </Text>
            </View>
          ) : null}
          <Text style={[styles.title, { color: colors.ink }]}>{current.title}</Text>
          <Text style={[styles.body, { color: colors.muted }]}>{current.body}</Text>
        </View>

        <View style={styles.dots}>
          {ONBOARDING_STEPS.map((item, index) => (
            <View
              key={item.key}
              style={[
                styles.dot,
                { backgroundColor: index === step ? colors.accent : colors.hairline },
              ]}
            />
          ))}
        </View>

        <View style={styles.actions}>
          {step > 0 ? (
            <Button label="Back" variant="secondary" onPress={() => setStep(step - 1)} />
          ) : null}
          <View style={{ flex: 1 }} />
          <Button
            label={isLast ? 'Get started' : 'Next'}
            onPress={() => {
              if (isLast) completeOnboarding();
              else setStep(step + 1);
            }}
          />
        </View>
      </View>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    root: {
      flex: 1,
      backgroundColor: colors.background,
      alignItems: 'center',
      justifyContent: 'center',
      padding: spacing.xl,
    },
    card: {
      width: '100%',
      maxWidth: 520,
      backgroundColor: colors.surface,
      borderColor: colors.hairline,
      borderWidth: 1,
      borderRadius: 28,
      padding: spacing.xl,
      gap: spacing.xl,
    },
    topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
    brandRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    brand: { fontSize: 18, fontWeight: '700' },
    skip: { fontSize: 14, fontWeight: '600' },
    hero: { alignItems: 'center', gap: spacing.lg, paddingVertical: spacing.lg },
    iconWrap: {
      width: 88,
      height: 88,
      borderRadius: 28,
      alignItems: 'center',
      justifyContent: 'center',
    },
    brands: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: spacing.sm },
    currencies: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'center',
      gap: spacing.sm,
    },
    stepOptions: { width: '100%', alignSelf: 'stretch' },
    timeFormats: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
    hint: { fontSize: 12, textAlign: 'center' },
    title: { fontSize: 28, fontWeight: '700', textAlign: 'center', letterSpacing: -0.4 },
    body: { fontSize: 15, lineHeight: 22, textAlign: 'center' },
    dots: { flexDirection: 'row', justifyContent: 'center', gap: spacing.sm },
    dot: { width: 8, height: 8, borderRadius: 4 },
    actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  });
}
