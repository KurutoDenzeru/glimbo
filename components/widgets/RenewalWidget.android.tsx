import { Column, Text } from '@expo/ui/jetpack-compose';
import { background, cornerRadius, fillMaxSize, paddingAll } from '@expo/ui/jetpack-compose/modifiers';
import { createWidget, type WidgetEnvironment } from 'expo-widgets';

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
  const dark = environment.colorScheme === 'dark';
  const bg = dark ? '#17171A' : '#F6F6F4';
  const ink = dark ? '#F5F5F3' : '#111111';
  const muted = dark ? '#9A9AA0' : '#71717A';
  return (
    <Column
      modifiers={[fillMaxSize(), background(bg), cornerRadius(20), paddingAll(14)]}
    >
      <Text color={muted} style={{ fontSize: 12, fontWeight: '600' }}>
        Glimbo
      </Text>
      <Text color={ink} style={{ fontSize: 24, fontWeight: 'bold' }}>
        {props.monthTotal}
      </Text>
      <Text color={muted} style={{ fontSize: 12 }}>
        {props.activeCount} active
      </Text>
      {props.nextName ? (
        <Text color={muted} style={{ fontSize: 12 }}>
          Next: {props.nextName} · {props.nextDate}
        </Text>
      ) : null}
    </Column>
  );
};

export default createWidget('RenewalWidget', RenewalWidgetComponent, {
  monthTotal: '$0.00',
  activeCount: 0,
  nextName: '',
  nextDate: '',
});
