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
  rotationEffect,
  scaleEffect,
  shapes,
} from '@expo/ui/swift-ui/modifiers';
import { useEffect, useState } from 'react';
import { BrandIcon } from '@/components/BrandIcon';
import { IosPrimaryButton } from '@/components/native/IosPrimaryButton';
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
  const [bob, setBob] = useState(false);
  const current = ONBOARDING_STEPS[step];
  const isLast = step === ONBOARDING_STEPS.length - 1;

  useEffect(() => {
    const timer = setInterval(() => setBob((value) => !value), 1100);
    return () => clearInterval(timer);
  }, []);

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
