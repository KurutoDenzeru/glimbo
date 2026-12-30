import { useLocalSearchParams, useRouter } from 'expo-router';
import { useRef } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { SubscriptionEditorSheet } from '@/components/screens/SubscriptionEditorSheet';
import { useApp } from '@/lib/app-context';
import { CUSTOM_BRAND_COLORS } from '@/lib/brand-image';
import type { BillingCycle } from '@/lib/billing';
import { confirmAction } from '@/lib/confirm';
import { saveHaptic, tapHaptic } from '@/lib/haptics';
import { centsToInput } from '@/lib/money';
import type { AppSettings } from '@/lib/settings';
import type { SubscriptionInput } from '@/lib/validation';
import { fontSizeScale } from '@/lib/validation';
import { spacing, type ThemeColors } from '@/lib/theme';
import { useWebColors } from '@/lib/web-theme';

export function DetailScreen() {
  const router = useRouter();
  const colors = useWebColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const {
    settings,
    subscriptions,
    saveSubscription,
    cancelSubscription,
    reactivateSubscription,
    removeSubscription,
  } = useApp();
  const subscription = subscriptions.find((row) => row.id === Number(id));
  const closing = useRef(false);
  const styles = createStyles(colors, settings);

  function closeSheet() {
    if (closing.current) return;
    closing.current = true;
    router.back();
  }

  if (!subscription) {
    return (
      <View style={[styles.root, styles.center]}>
        <Text style={styles.notFoundTitle}>Subscription not found</Text>
        <Text style={styles.mutedText}>It may have been deleted.</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Back"
          onPress={closeSheet}
          style={styles.backButton}
        >
          <Text style={styles.backButtonText}>Go back</Text>
        </Pressable>
      </View>
    );
  }

  const sub = subscription;
  const active = sub.status === 'active';

  function handleCancel() {
    confirmAction(
      'Cancel subscription?',
      'This marks it cancelled and removes its calendar event and reminder.',
      () => {
        void cancelSubscription(sub.id).then(() => tapHaptic());
      },
      'Cancel subscription',
    );
  }

  function handleReactivate() {
    void reactivateSubscription(sub.id).then(() => saveHaptic());
  }

  function handleDelete() {
    confirmAction(
      'Move to Trash?',
      'This removes its calendar event and reminder. You can restore it from Settings > Data > Trash.',
      () => {
        void removeSubscription(sub.id).then(() => {
          saveHaptic();
          closing.current = true;
          router.replace('/subscriptions');
        });
      },
      'Move to Trash',
    );
  }

  return (
    <SubscriptionEditorSheet
      title="Edit subscription"
      initial={{
        name: sub.name,
        amount: centsToInput(sub.amountCents),
        currency: sub.currency,
        billingCycle: sub.billingCycle as BillingCycle,
        nextRenewalDate: sub.nextRenewalDate,
        category: sub.category,
        brandId: sub.brandId,
        brandImage: sub.brandImage,
        brandColor: sub.brandColor ?? CUSTOM_BRAND_COLORS[0],
        reminderMode: sub.reminderMode as SubscriptionInput['reminderMode'],
      }}
      onClose={closeSheet}
      onSave={(input) => saveSubscription(input, sub)}
      onSaved={() => closeSheet()}
      extraContent={
        <>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={active ? 'Cancel subscription' : 'Reactivate subscription'}
            onPress={active ? handleCancel : handleReactivate}
            style={({ pressed }) => [
              styles.cancelButton,
              active ? styles.cancelButtonOutline : styles.cancelButtonPrimary,
              pressed && { opacity: 0.65 },
            ]}
          >
            <Text
              style={[
                styles.cancelButtonLabel,
                { color: active ? colors.danger : colors.onAccent },
              ]}
            >
              {active ? 'Cancel subscription' : 'Reactivate subscription'}
            </Text>
          </Pressable>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Delete subscription"
            onPress={handleDelete}
            style={styles.deleteButton}
          >
            <Text style={styles.deleteLabel}>Move to Trash</Text>
          </Pressable>
        </>
      }
    />
  );
}

function createStyles(colors: ThemeColors, settings: Pick<AppSettings, 'fontSize' | 'dyslexicFont'>) {
  const scale = fontSizeScale(settings.fontSize);
  const regular = settings.dyslexicFont ? 'OpenDyslexic-Regular' : undefined;
  const bold = settings.dyslexicFont ? 'OpenDyslexic-Bold' : undefined;
  return StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    center: { alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.xl },
    notFoundTitle: { color: colors.ink, fontSize: 20 * scale, fontWeight: '700', fontFamily: bold },
    mutedText: { color: colors.muted, fontSize: 13 * scale, fontFamily: regular },
    backButton: {
      paddingHorizontal: spacing.lg,
      paddingVertical: 10,
      borderRadius: 999,
      backgroundColor: colors.accent,
    },
    backButtonText: { color: colors.onAccent, fontSize: 14 * scale, fontWeight: '600', fontFamily: bold },
    cancelButton: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 14,
      borderRadius: 16,
      borderWidth: 1,
    },
    cancelButtonOutline: { backgroundColor: colors.surface, borderColor: colors.hairline },
    cancelButtonPrimary: { backgroundColor: colors.accent, borderColor: colors.accent },
    cancelButtonLabel: { fontSize: 15 * scale, fontWeight: '600', fontFamily: bold },
    deleteButton: {
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: 14,
      borderRadius: 16,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.hairline,
    },
    deleteLabel: {
      color: colors.danger,
      fontSize: 15 * scale,
      fontWeight: '600',
      fontFamily: bold,
    },
  });
}
