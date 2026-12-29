import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { BrandIcon } from '@/components/BrandIcon';
import { Button } from '@/components/WebUI';
import { useApp } from '@/lib/app-context';
import { findBrandById } from '@/lib/catalog';
import { ONBOARDING_STEPS } from '@/lib/onboarding';
import { useWebColors } from '@/lib/web-theme';
import { spacing, type ThemeColors } from '@/lib/theme';

const STEP_ICONS: (keyof typeof Ionicons.glyphMap)[] = [
  'pulse-outline',
  'pricetags-outline',
  'calendar-outline',
];

export function OnboardingScreen() {
  const colors = useWebColors();
  const { completeOnboarding } = useApp();
  const [step, setStep] = useState(0);
  const bob = useRef(new Animated.Value(0)).current;
  const pop = useRef(new Animated.Value(1)).current;
  const current = ONBOARDING_STEPS[step];
  const isLast = step === ONBOARDING_STEPS.length - 1;
  const styles = createStyles(colors);

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration: 1000, useNativeDriver: false }),
        Animated.timing(bob, { toValue: 0, duration: 1000, useNativeDriver: false }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [bob]);

  useEffect(() => {
    pop.setValue(0);
    Animated.spring(pop, {
      toValue: 1,
      friction: 5,
      tension: 120,
      useNativeDriver: false,
    }).start();
  }, [step, pop]);

  const bobY = bob.interpolate({ inputRange: [0, 1], outputRange: [6, -6] });
  const popScale = pop.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] });
  const popRotate = pop.interpolate({ inputRange: [0, 1], outputRange: ['-2deg', '0deg'] });
  const popY = pop.interpolate({ inputRange: [0, 1], outputRange: [8, 0] });

  return (
    <View style={styles.root}>
      <View style={styles.card}>
        <View style={styles.topRow}>
          <Text style={[styles.brand, { color: colors.ink }]}>Glimbo</Text>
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
    title: { fontSize: 28, fontWeight: '700', textAlign: 'center', letterSpacing: -0.4 },
    body: { fontSize: 15, lineHeight: 22, textAlign: 'center' },
    dots: { flexDirection: 'row', justifyContent: 'center', gap: spacing.sm },
    dot: { width: 8, height: 8, borderRadius: 4 },
    actions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  });
}
