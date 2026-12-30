import { useLocalSearchParams, useRouter } from 'expo-router';
import { useApp } from '@/lib/app-context';
import { CUSTOM_BRAND_COLORS } from '@/lib/brand-image';
import { toISODate } from '@/lib/billing';
import { SubscriptionEditorSheet } from '@/components/screens/SubscriptionEditorSheet';

function defaultRenewalDate(): string {
  const date = new Date();
  date.setDate(date.getDate() + 30);
  return toISODate(date);
}

export function AddSubscriptionSheet() {
  const router = useRouter();
  const { date } = useLocalSearchParams<{ date?: string }>();
  const { settings, saveSubscription } = useApp();

  return (
    <SubscriptionEditorSheet
      title="Add subscription"
      initial={{
        name: '',
        amount: '',
        currency: settings.currency,
        billingCycle: settings.defaultBillingCycle,
        nextRenewalDate: date ?? defaultRenewalDate(),
        category: settings.defaultCategory,
        brandId: null,
        brandImage: null,
        brandColor: CUSTOM_BRAND_COLORS[0],
        plan: '',
        notes: '',
        reminderMode: settings.defaultReminderMode,
      }}
      onClose={() => router.back()}
      onSave={(input) => saveSubscription(input)}
      onSaved={(id) => router.replace(`/subscription/${id}`)}
    />
  );
}
