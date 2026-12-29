import {
  Button,
  HStack,
  Image,
  RNHostView,
  ScrollView,
  Spacer,
  Text,
  VStack,
} from '@expo/ui/swift-ui';
import {
  background,
  buttonStyle,
  controlSize,
  font,
  foregroundStyle,
  frame,
  multilineTextAlignment,
  padding,
  shapes,
} from '@expo/ui/swift-ui/modifiers';
import { useState } from 'react';
import { BrandIcon } from '@/components/BrandIcon';
import { IosHost, iosSecondary, useIosPalette } from '@/components/native/ios';
import { useApp } from '@/lib/app-context';
import { findBrandById } from '@/lib/catalog';
import { ONBOARDING_STEPS } from '@/lib/onboarding';

const STEP_ICONS = [
  'dot.radiowaves.left.and.right',
  'square.grid.2x2',
  'calendar.badge.clock',
] as const;

export function OnboardingScreen() {
  const palette = useIosPalette();
  const { completeOnboarding } = useApp();
  const [step, setStep] = useState(0);
  const current = ONBOARDING_STEPS[step];
  const isLast = step === ONBOARDING_STEPS.length - 1;

  return (
    <IosHost>
      <ScrollView>
        <VStack
          spacing={20}
          alignment="leading"
          modifiers={[
            padding({ top: 16, leading: 24, trailing: 24, bottom: 32 }),
            frame({ maxWidth: 9999, alignment: 'center' }),
          ]}
        >
          <HStack spacing={8} modifiers={[frame({ maxWidth: 9999 })]}>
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
              frame({ maxWidth: 9999 }),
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
              ]}
            >
              <Image systemName={STEP_ICONS[step]} size={42} color={palette.accent} />
            </VStack>

            {current.brands.length > 0 ? (
              <HStack spacing={10}>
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
            <Button
              label={isLast ? 'Get started' : 'Next'}
              onPress={() => {
                if (isLast) completeOnboarding();
                else setStep(step + 1);
              }}
              modifiers={[buttonStyle('borderedProminent'), controlSize('large')]}
            />
          </HStack>
        </VStack>
      </ScrollView>
    </IosHost>
  );
}
