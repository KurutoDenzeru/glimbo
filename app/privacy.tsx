import { useRouter } from 'expo-router';
import { Platform } from 'react-native';
import { BodyText, Card, Page } from '@/components/WebUI';

export default function PrivacyRoute() {
  const router = useRouter();
  return (
    <Page
      title="Privacy policy"
      onBack={Platform.OS === 'web' ? () => router.back() : undefined}
      showHeader={Platform.OS === 'web'}
    >
      <Card>
        <BodyText weight="500">Your data stays on this device.</BodyText>
        <BodyText muted size={14}>
          Glimbo stores subscriptions, price history, and settings in local SQLite. There is no
          account, no server, and no telemetry.
        </BodyText>
        <BodyText muted size={14}>
          Calendar events and local notifications are created only on this device. Glimbo does not
          connect to a bank, process payments, or cancel services.
        </BodyText>
        <BodyText muted size={14}>
          Backups leave the device only when you choose to export or share them.
        </BodyText>
      </Card>
    </Page>
  );
}
