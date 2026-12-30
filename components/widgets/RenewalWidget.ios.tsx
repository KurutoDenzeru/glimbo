import { Text, VStack } from '@expo/ui/swift-ui';
import { containerBackground, font, foregroundStyle, padding } from '@expo/ui/swift-ui/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';
import { PlatformColor } from 'react-native';

export interface RenewalWidgetProps {
  monthTotal: string;
  activeCount: number;
  nextName: string;
  nextDate: string;
}

const RenewalWidgetComponent = (
  props: RenewalWidgetProps,
  environment: WidgetEnvironment,
) => {
  'widget';
  const secondary =
    environment.colorScheme === 'dark' ? '#A1A1AA' : '#71717A';
  return (
    <VStack
      spacing={4}
      alignment="leading"
      modifiers={[
        containerBackground(PlatformColor('systemBackground'), 'widget'),
        padding({ all: 14 }),
      ]}
    >
      <Text modifiers={[font({ size: 12, weight: 'semibold' }), foregroundStyle(secondary)]}>
        Glimbo
      </Text>
      <Text modifiers={[font({ size: 24, weight: 'bold' })]}>{props.monthTotal}</Text>
      <Text modifiers={[font({ size: 12 }), foregroundStyle(secondary)]}>
        {props.activeCount} active
      </Text>
      {props.nextName ? (
        <Text modifiers={[font({ size: 12 }), foregroundStyle(secondary)]}>
          Next: {props.nextName} · {props.nextDate}
        </Text>
      ) : null}
    </VStack>
  );
};

export default createWidget('RenewalWidget', RenewalWidgetComponent, {
  monthTotal: '$0.00',
  activeCount: 0,
  nextName: '',
  nextDate: '',
});
