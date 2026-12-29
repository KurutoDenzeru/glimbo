import { Button, HStack, Image, Text } from '@expo/ui/swift-ui';
import {
  buttonStyle,
  controlSize,
  font,
  foregroundStyle,
} from '@expo/ui/swift-ui/modifiers';
import type { ComponentProps } from 'react';
import { useIosPalette } from '@/components/native/ios';

interface IosPrimaryButtonProps {
  label: string;
  onPress: () => void;
  systemImage?: ComponentProps<typeof Image>['systemName'];
  large?: boolean;
}

export function IosPrimaryButton({
  label,
  onPress,
  systemImage,
  large = false,
}: IosPrimaryButtonProps) {
  const palette = useIosPalette();
  return (
    <Button
      onPress={onPress}
      modifiers={[
        buttonStyle('borderedProminent'),
        ...(large ? [controlSize('large')] : []),
      ]}
    >
      <HStack spacing={6}>
        {systemImage ? (
          <Image systemName={systemImage} size={large ? 18 : 16} color={palette.onAccent} />
        ) : null}
        <Text
          modifiers={[
            font({ size: large ? 16 : 15, weight: 'semibold' }),
            foregroundStyle(palette.onAccent),
          ]}
        >
          {label}
        </Text>
      </HStack>
    </Button>
  );
}
