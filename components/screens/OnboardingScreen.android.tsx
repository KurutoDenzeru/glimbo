import {
  Button,
  Column,
  Icon,
  OutlinedButton,
  RNHostView,
  Row,
  Text,
  TextButton,
} from '@expo/ui/jetpack-compose';
import { fillMaxSize, fillMaxWidth, paddingAll, weight } from '@expo/ui/jetpack-compose/modifiers';
import CalendarMonthIcon from '@expo/material-symbols/calendar_month.xml';
import DashboardIcon from '@expo/material-symbols/dashboard.xml';
import SellIcon from '@expo/material-symbols/sell.xml';
import { useState } from 'react';
import { BrandIcon } from '@/components/BrandIcon';
import { AndroidHost, useAndroidPalette } from '@/components/native/android';
import { useApp } from '@/lib/app-context';
import { findBrandById } from '@/lib/catalog';
import { ONBOARDING_STEPS } from '@/lib/onboarding';

const STEP_ICONS = [DashboardIcon, SellIcon, CalendarMonthIcon];

export function OnboardingScreen() {
  const palette = useAndroidPalette();
  const { completeOnboarding } = useApp();
  const [step, setStep] = useState(0);
  const current = ONBOARDING_STEPS[step];
  const isLast = step === ONBOARDING_STEPS.length - 1;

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
          <Column
            horizontalAlignment="center"
            verticalArrangement={{ spacedBy: 16 }}
            modifiers={[fillMaxWidth()]}
          >
            <Icon source={STEP_ICONS[step]} size={64} tint={palette.accent} contentDescription="" />
            {current.brands.length > 0 ? (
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
        </Column>

        <Row horizontalArrangement="center" verticalAlignment="center" modifiers={[fillMaxWidth()]}>
          <Row horizontalArrangement={{ spacedBy: 6 }} verticalAlignment="center">
            {ONBOARDING_STEPS.map((item, index) => (
              <Text
                key={item.key}
                color={index === step ? palette.accent : palette.hairline}
                style={{ fontSize: 10 }}
              >
                ●
              </Text>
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
