import { Ionicons } from '@expo/vector-icons';
import { NativeTabs } from 'expo-router/native-tabs';
import { useApp } from '@/lib/app-context';

export default function TabsLayout() {
  const { scheme } = useApp();
  const dark = scheme === 'dark';
  const background = dark ? '#18201B' : '#FFFFFF';
  const muted = dark ? '#98A69D' : '#68756D';
  const accent = dark ? '#4CC9A8' : '#0E7C66';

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
      indicatorColor={dark ? '#153A31' : '#D7F0E8'}
      rippleColor={dark ? '#2C3A31' : '#DDE4DD'}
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
