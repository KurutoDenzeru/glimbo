import { useRouter } from 'expo-router';
import { SubscriptionOverview } from '@/components/SubscriptionOverview';
import { useApp } from '@/lib/app-context';
import { todayISO } from '@/lib/billing';

export function SubscriptionsScreen() {
  const router = useRouter();
  const { subscriptions, settings } = useApp();

  return (
    <SubscriptionOverview
      title="Subscriptions"
      subscriptions={subscriptions}
      settings={settings}
      today={todayISO()}
      onOpen={(id) => router.push(`/subscription/${id}`)}
      onSettings={() => router.push('/settings')}
      onAdd={() => router.push('/subscription/new')}
      showCancelled
    />
  );
}
