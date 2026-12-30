import { useLocalSearchParams } from 'expo-router';
import { SettingsScreen } from '@/components/screens/SettingsScreen';
import { isSettingsSection } from '@/lib/settings-sections';

export default function SettingsSectionRoute() {
  const { section } = useLocalSearchParams<{ section?: string }>();
  return <SettingsScreen section={isSettingsSection(section) ? section : 'appearance'} />;
}
