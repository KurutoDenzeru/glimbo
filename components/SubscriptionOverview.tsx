import { Ionicons } from '@expo/vector-icons';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { RenewalCalendar } from '@/components/RenewalCalendar';
import { UpcomingList } from '@/components/UpcomingList';
import type { Subscription } from '@/db/schema';
import { monthOf, monthSummary, type MonthCursor } from '@/lib/calendar-view';
import { formatMoney } from '@/lib/money';
import type { AppSettings } from '@/lib/settings';
import { useWebColors } from '@/lib/web-theme';
import { radius, spacing, type ThemeColors } from '@/lib/theme';

interface SubscriptionOverviewProps {
  title: string;
  subscriptions: Subscription[];
  settings: AppSettings;
  today: string;
  onOpen: (id: number) => void;
  onSettings: () => void;
  onAdd: () => void;
  showCancelled?: boolean;
  showSort?: boolean;
  limit?: number;
}

export function SubscriptionOverview({
  title,
  subscriptions,
  settings,
  today,
  onOpen,
  onSettings,
  onAdd,
  showCancelled = false,
  showSort = true,
  limit,
}: SubscriptionOverviewProps) {
  const colors = useWebColors();
  const [cursor, setCursor] = useState<MonthCursor>(() => monthOf(today));
  const styles = createStyles(colors);
  const inCurrency = subscriptions.filter((row) => row.currency === settings.currency);
  const summary = monthSummary(inCurrency, today, cursor);
  const cancelled = showCancelled
    ? subscriptions.filter((row) => row.status === 'cancelled')
    : [];

  return (
    <ScrollView
      style={{ flex: 1, backgroundColor: colors.background }}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.inner}>
        <View style={styles.topBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Settings"
            hitSlop={10}
            onPress={onSettings}
            style={({ pressed }) => [styles.topButton, pressed && styles.pressed]}
          >
            <Ionicons name="settings-outline" size={21} color={colors.ink} />
          </Pressable>
          <Text style={styles.topTitle}>{title}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Add subscription"
            hitSlop={10}
            onPress={onAdd}
            style={({ pressed }) => [styles.topButton, pressed && styles.pressed]}
          >
            <Ionicons name="add" size={25} color={colors.ink} />
          </Pressable>
        </View>

        <View style={styles.hero}>
          <Text style={styles.amount} numberOfLines={1} adjustsFontSizeToFit>
            {formatMoney(summary.amountCents, settings.currency)}
          </Text>
          <Text style={styles.caption}>{summary.label}</Text>
        </View>

        <RenewalCalendar
          subscriptions={subscriptions}
          today={today}
          cursor={cursor}
          onChangeCursor={setCursor}
          onOpen={onOpen}
        />

        {subscriptions.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Start with one subscription</Text>
            <Text style={styles.emptyBody}>
              Track renewals, spending, and reminders in one place.
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Add subscription"
              onPress={onAdd}
              style={({ pressed }) => [styles.emptyButton, pressed && styles.pressed]}
            >
              <Ionicons name="add" size={18} color={colors.onAccent} />
              <Text style={styles.emptyButtonText}>Add subscription</Text>
            </Pressable>
          </View>
        ) : (
          <UpcomingList
            subscriptions={subscriptions}
            today={today}
            cancelled={cancelled}
            onOpen={onOpen}
            showSort={showSort}
            limit={limit}
          />
        )}
      </View>
    </ScrollView>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    scrollContent: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 120 },
    inner: { width: '100%', maxWidth: 560, alignSelf: 'center', gap: 22 },
    topBar: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      minHeight: 40,
    },
    topButton: {
      width: 38,
      height: 38,
      borderRadius: radius.full,
      alignItems: 'center',
      justifyContent: 'center',
    },
    topTitle: { color: colors.ink, fontSize: 20, fontWeight: '700', letterSpacing: -0.4 },
    hero: { alignItems: 'center', gap: 2, paddingTop: 2 },
    amount: {
      color: colors.ink,
      fontSize: 46,
      fontWeight: '700',
      letterSpacing: -1.6,
      textAlign: 'center',
    },
    caption: { color: colors.muted, fontSize: 15, fontWeight: '500' },
    emptyCard: {
      backgroundColor: colors.surface,
      borderColor: colors.hairline,
      borderWidth: 1,
      borderRadius: 24,
      padding: spacing.xl,
      alignItems: 'center',
      gap: spacing.sm,
    },
    emptyTitle: { color: colors.ink, fontSize: 17, fontWeight: '600' },
    emptyBody: { color: colors.muted, fontSize: 14, textAlign: 'center' },
    emptyButton: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      backgroundColor: colors.accent,
      borderRadius: radius.full,
      paddingHorizontal: spacing.lg,
      paddingVertical: 10,
      marginTop: spacing.xs,
    },
    emptyButtonText: { color: colors.onAccent, fontSize: 14, fontWeight: '600' },
    pressed: { opacity: 0.65 },
  });
}
