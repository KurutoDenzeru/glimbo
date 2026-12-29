import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BrandIcon } from '@/components/BrandIcon';
import { Badge, BodyText, Button, Card, EmptyState, IconButton, Page, SectionTitle } from '@/components/WebUI';
import { useApp } from '@/lib/app-context';
import { listPriceHistory } from '@/db/queries';
import { formatLongDate, monthlyEquivalentCents, renewalLabel, todayISO } from '@/lib/billing';
import { confirmAction } from '@/lib/confirm';
import { saveHaptic, tapHaptic } from '@/lib/haptics';
import { formatMoney } from '@/lib/money';
import { priceChange } from '@/lib/subscriptions';
import { REMINDER_MODE_LABELS } from '@/lib/validation';
import { useWebColors } from '@/lib/web-theme';
import { spacing, type ThemeColors } from '@/lib/theme';

export function DetailScreen() {
  const router = useRouter();
  const colors = useWebColors();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { subscriptions, settings, cancelSubscription, reactivateSubscription, removeSubscription } = useApp();
  const subscription = subscriptions.find((row) => row.id === Number(id));
  const [menuOpen, setMenuOpen] = useState(false);
  const styles = createStyles(colors);

  if (!subscription) {
    return (
      <Page title="Subscription">
        <Card>
          <EmptyState
            icon="help-circle-outline"
            title="Subscription not found"
            body="It may have been deleted. Go back to your subscription list."
            action={<Button label="Back to subscriptions" onPress={() => router.replace('/subscriptions')} />}
          />
        </Card>
      </Page>
    );
  }

  const sub = subscription;
  const today = todayISO();
  const history = listPriceHistory(sub.id);
  const change = priceChange(sub.amountCents, history);
  const active = sub.status === 'active';

  function handleCancel() {
    cancelSubscription(sub.id).then(() => tapHaptic());
  }

  function handleReactivate() {
    reactivateSubscription(sub.id).then(() => saveHaptic());
  }

  function handleDelete() {
    confirmAction('Delete subscription?', 'This removes the subscription, its price history, and its calendar event.', () => {
      removeSubscription(sub.id).then(() => saveHaptic());
    });
  }

  return (
    <Page
      title={subscription.name}
      subtitle={`${subscription.category} · ${subscription.billingCycle}`}
      action={
        <View style={styles.headerActions}>
          <Button label="Edit" icon="create-outline" onPress={() => router.push(`/subscription/${subscription.id}/edit`)} />
          <View>
            <IconButton
              icon="ellipsis-horizontal"
              label="Subscription options"
              onPress={() => setMenuOpen((open) => !open)}
            />
            {menuOpen ? (
              <View style={[styles.menu, { backgroundColor: colors.surface, borderColor: colors.hairline }]}>
                {active ? (
                  <Button
                    label="Cancel subscription"
                    variant="ghost"
                    onPress={() => {
                      setMenuOpen(false);
                      handleCancel();
                    }}
                  />
                ) : (
                  <Button
                    label="Reactivate"
                    variant="ghost"
                    onPress={() => {
                      setMenuOpen(false);
                      handleReactivate();
                    }}
                  />
                )}
                <Button
                  label="Delete"
                  variant="danger"
                  icon="trash-outline"
                  onPress={() => {
                    setMenuOpen(false);
                    handleDelete();
                  }}
                />
              </View>
            ) : null}
          </View>
        </View>
      }
    >
      <Card>
        <View style={styles.identityRow}>
          <BrandIcon
            name={sub.name}
            brandId={sub.brandId}
            brandImage={sub.brandImage}
            brandColor={sub.brandColor}
            category={sub.category}
            size={52}
          />
          <View style={{ flex: 1, gap: 2 }}>
            <Text style={[styles.identityName, { color: colors.ink }]}>{sub.name}</Text>
            <BodyText muted size={13}>
              {sub.category}
            </BodyText>
          </View>
        </View>
        <View style={styles.amountRow}>
          <Text style={[styles.amount, { color: colors.ink }]}>
            {formatMoney(sub.amountCents, sub.currency)}
          </Text>
          <Badge label={active ? 'Active' : 'Cancelled'} tone={active ? 'success' : 'danger'} />
        </View>
        <BodyText muted>
          {formatMoney(monthlyEquivalentCents(subscription.amountCents, subscription.billingCycle), subscription.currency)} per month
        </BodyText>
        {change.increased && change.previousCents !== null ? (
          <View style={[styles.alert, { backgroundColor: colors.warningSoft }]}>
            <Text style={{ color: colors.warning, fontSize: 13, fontWeight: '600' }}>
              Price increased from {formatMoney(change.previousCents, subscription.currency)} (+
              {formatMoney(change.deltaCents, subscription.currency)}).
            </Text>
          </View>
        ) : null}
      </Card>

      <Card>
        <SectionTitle icon="refresh-outline">Renewal</SectionTitle>
        <InfoRow label="Next renewal" value={active ? `${formatLongDate(subscription.nextRenewalDate)} · ${renewalLabel(subscription.nextRenewalDate, today)}` : 'Cancelled'} />
        <InfoRow label="Billing cycle" value={subscription.billingCycle} />
        {subscription.plan ? <InfoRow label="Plan or tag" value={subscription.plan} /> : null}
        <InfoRow label="Reminder" value={REMINDER_MODE_LABELS[subscription.reminderMode]} />
        <InfoRow
          label="Calendar"
          value={
            subscription.calendarEventId
              ? 'Event synced'
              : settings.calendarId
                ? 'No event yet'
                : 'Calendar not connected'
          }
        />
        {subscription.notes ? <InfoRow label="Notes" value={subscription.notes} /> : null}
      </Card>

      <Card>
        <SectionTitle icon="time-outline">Price history</SectionTitle>
        {history.length === 0 ? (
          <BodyText muted size={13}>
            No price changes recorded.
          </BodyText>
        ) : (
          history.map((entry, index) => (
            <InfoRow
              key={entry.id}
              label={formatLongDate(entry.effectiveDate)}
              value={formatMoney(entry.amountCents, subscription.currency)}
              last={index === history.length - 1}
            />
          ))
        )}
      </Card>

    </Page>
  );
}

function InfoRow({ label, value, last }: { label: string; value: string; last?: boolean }) {
  const colors = useWebColors();
  return (
    <View
      style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        gap: spacing.md,
        paddingVertical: spacing.sm,
        borderBottomWidth: last ? 0 : 1,
        borderBottomColor: colors.hairline,
      }}
    >
      <BodyText muted size={13}>
        {label}
      </BodyText>
      <Text style={{ color: colors.ink, fontSize: 13, fontWeight: '500', flexShrink: 1, textAlign: 'right' }}>
        {value}
      </Text>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    identityRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
    identityName: { fontSize: 20, fontWeight: '700' },
    amountRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: spacing.md },
    amount: { fontSize: 32, fontWeight: '700', letterSpacing: -0.6 },
    alert: { padding: spacing.md, borderRadius: 12 },
    headerActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
    menu: {
      position: 'absolute',
      right: 0,
      top: 48,
      width: 220,
      gap: spacing.xs,
      padding: spacing.sm,
      borderRadius: 16,
      borderWidth: 1,
      zIndex: 20,
    },
  });
}
