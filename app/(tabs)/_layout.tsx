import { Ionicons } from '@expo/vector-icons';
import { NativeTabs } from 'expo-router/native-tabs';
import { useApp } from '@/lib/app-context';

export default function TabsLayout() {
  const { scheme } = useApp();
  const dark = scheme === 'dark';
  const background = dark ? '#17171A' : '#FFFFFF';
  const muted = dark ? '#9A9AA0' : '#8A8A8E';
  const accent = dark ? '#F5F5F3' : '#111111';

  return (
    <NativeTabs
      blurEffect="systemChromeMaterial"
      backgroundColor={background}
      tintColor={accent}
      iconColor={{ default: muted, selected: accent }}
      labelStyle={{
        default: { fontSize: 11, color: muted },
        selected: { fontSize: 11, fontWeight: '600', color: accent },
      }}
      indicatorColor={dark ? '#2A2A2E' : '#ECECEA'}
      rippleColor={dark ? '#2C2C31' : '#E7E7E4'}
      labelVisibilityMode="labeled"
      minimizeBehavior="onScrollDown"
    >
      <NativeTabs.Trigger name="index">
        <NativeTabs.Trigger.Icon
          sf={{ default: 'square.grid.2x2', selected: 'square.grid.2x2.fill' }}
          src={<NativeTabs.Trigger.VectorIcon family={Ionicons} name="grid" />}
        />
        <NativeTabs.Trigger.Label>Dashboard</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="subscriptions">
        <NativeTabs.Trigger.Icon
          sf={{ default: 'creditcard', selected: 'creditcard.fill' }}
          src={<NativeTabs.Trigger.VectorIcon family={Ionicons} name="albums" />}
        />
        <NativeTabs.Trigger.Label>Subscriptions</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
      <NativeTabs.Trigger name="charts">
        <NativeTabs.Trigger.Icon
          sf={{ default: 'chart.bar', selected: 'chart.bar.fill' }}
          src={<NativeTabs.Trigger.VectorIcon family={Ionicons} name="bar-chart" />}
        />
        <NativeTabs.Trigger.Label>Charts</NativeTabs.Trigger.Label>
      </NativeTabs.Trigger>
    </NativeTabs>
  );
}
