import {
  Box,
  Button,
  Column,
  Icon,
  OutlinedButton,
  RNHostView,
  Row,
  Shape,
  Surface,
  Text,
  TextButton,
} from '@expo/ui/jetpack-compose';
import {
  animated,
  background,
  clip,
  fillMaxSize,
  fillMaxWidth,
  graphicsLayer,
  paddingAll,
  Shapes,
  size,
  spring,
  tween,
  weight,
} from '@expo/ui/jetpack-compose/modifiers';
import CalendarMonthIcon from '@expo/material-symbols/calendar_month.xml';
import DashboardIcon from '@expo/material-symbols/dashboard.xml';
import SellIcon from '@expo/material-symbols/sell.xml';
import { useEffect, useState } from 'react';
import { BrandIcon } from '@/components/BrandIcon';
import { AndroidHost, useAndroidPalette } from '@/components/native/android';
import { useApp } from '@/lib/app-context';
import { findBrandById } from '@/lib/catalog';
import { ONBOARDING_STEPS } from '@/lib/onboarding';

const STEP_ICONS = [DashboardIcon, SellIcon, CalendarMonthIcon];

const CARD_RADIUS = {
  topStart: 24,
  topEnd: 24,
  bottomStart: 24,
  bottomEnd: 24,
};

export function OnboardingScreen() {
  const palette = useAndroidPalette();
  const { completeOnboarding } = useApp();
  const [step, setStep] = useState(0);
  const [bob, setBob] = useState(false);
  const current = ONBOARDING_STEPS[step];
  const isLast = step === ONBOARDING_STEPS.length - 1;

  useEffect(() => {
    const timer = setInterval(() => setBob((value) => !value), 1100);
    return () => clearInterval(timer);
  }, []);

  return (
    <AndroidHost forceTopInset>
      <Column modifiers={[fillMaxSize(), paddingAll(20)]} verticalArrangement={{ spacedBy: 16 }}>
        <Row verticalAlignment="center" modifiers={[fillMaxWidth()]}>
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
