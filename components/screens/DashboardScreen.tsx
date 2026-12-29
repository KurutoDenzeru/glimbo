import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { BrandIcon } from '@/components/BrandIcon';
import { Badge, BodyText, Button, Card, EmptyState, IconButton, Page, SectionTitle, webStyles } from '@/components/WebUI';
import { useApp } from '@/lib/app-context';
import { daysUntil, formatShortDate, monthlyEquivalentCents, renewalLabel, todayISO } from '@/lib/billing';
import { formatMoney } from '@/lib/money';
import { activeSubscriptions, categoryTotals, monthlyTotalCents, nextRenewal, upcomingRenewals } from '@/lib/subscriptions';
import { useWebColors } from '@/lib/web-theme';
import { spacing, type ThemeColors } from '@/lib/theme';

export function DashboardScreen() {
  const router = useRouter();
  const colors = useWebColors();
  const { subscriptions, settings } = useApp();
  const today = todayISO();
  const active = activeSubscriptions(subscriptions);
  const sameCurrency = subscriptions.filter((row) => row.currency === settings.currency);
  const total = monthlyTotalCents(sameCurrency);
  const categories = categoryTotals(sameCurrency).slice(0, 4);
  const next = nextRenewal(subscriptions, today);
  const upcoming = upcomingRenewals(subscriptions, 5);
  const styles = createStyles(colors);

  return (
    <Page
      title="Dashboard"
      subtitle="Your subscriptions at a glance"
      action={
        <View style={[webStyles.row, webStyles.gapSm]}>
          <IconButton
            icon="settings-outline"
            label="Settings"
            onPress={() => router.push('/settings')}
          />
          <Button label="Add" icon="add" onPress={() => router.push('/subscription/new')} />
        </View>
      }
    >
      {subscriptions.length === 0 ? (
        <Card>
          <EmptyState
            icon="sparkles-outline"
            title="Start with one subscription"
            body="Track renewals, spending, and reminders in one place. Everything stays on this device."
            action={
              <Button
                label="Add subscription"
                icon="add"
                onPress={() => router.push('/subscription/new')}
              />
            }
          />
        </Card>
      ) : (
        <>
          <View style={[webStyles.row, webStyles.gapLg, styles.heroRow]}>
            <Card
              style={[
                styles.heroCard,
                { backgroundColor: colors.accentSoft, borderColor: colors.accentSoft },
              ]}
            >
              <Text style={[styles.eyebrow, { color: colors.accent }]}>MONTHLY TOTAL</Text>
              <Text style={[styles.heroAmount, { color: colors.ink }]}>
                {formatMoney(total, settings.currency)}
              </Text>
              <BodyText muted>
                {active.length} active subscription{active.length === 1 ? '' : 's'} ·{' '}
                {formatMoney(total * 12, settings.currency)} per year
              </BodyText>
            </Card>
            <Card style={styles.nextCard}>
              <Text style={[styles.eyebrow, { color: colors.muted }]}>NEXT RENEWAL</Text>
              {next ? (
                <>
                  <View style={[webStyles.row, webStyles.gapSm]}>
                    <BrandIcon
                      name={next.name}
                      brandId={next.brandId}
                      brandImage={next.brandImage}
                      brandColor={next.brandColor}
                      category={next.category}
                      size={34}
                    />
                    <Text style={[styles.nextName, { color: colors.ink }]}>{next.name}</Text>
                  </View>
                  <View style={[webStyles.row, webStyles.gapSm, webStyles.wrap]}>
                    <Badge
                      label={renewalLabel(next.nextRenewalDate, today)}
                      tone={daysUntil(next.nextRenewalDate, today) <= 3 ? 'warning' : 'success'}
                    />
                    <BodyText muted>{formatShortDate(next.nextRenewalDate)}</BodyText>
                  </View>
                  <Text style={[styles.nextAmount, { color: colors.accent }]}>
                    {formatMoney(next.amountCents, next.currency)} / {next.billingCycle}
                  </Text>
                  <Button
                    label="View subscription"
                    variant="secondary"
                    onPress={() => router.push(`/subscription/${next.id}`)}
                  />
                </>
              ) : (
                <BodyText muted>No upcoming renewals.</BodyText>
              )}
            </Card>
          </View>

          <View style={styles.section}>
            <SectionTitle icon="calendar-outline">Upcoming renewals</SectionTitle>
            <Card style={{ padding: 0 }}>
              {upcoming.length === 0 ? (
                <EmptyState
                  icon="calendar-outline"
                  title="Nothing scheduled yet"
                  body="Add your first subscription to track renewals and spending."
                  action={<Button label="Add subscription" icon="add" onPress={() => router.push('/subscription/new')} />}
                />
              ) : (
                upcoming.map((row, index) => (
                  <Pressable
                    key={row.id}
                    accessibilityRole="button"
                    accessibilityLabel={`Open ${row.name}`}
                    onPress={() => router.push(`/subscription/${row.id}`)}
                    style={({ pressed }) => [
                      styles.listRow,
                      index > 0 && { borderTopWidth: 1, borderTopColor: colors.hairline },
                      pressed && { opacity: 0.7 },
                    ]}
                  >
                    <BrandIcon
                      name={row.name}
                      brandId={row.brandId}
                      brandImage={row.brandImage}
                      brandColor={row.brandColor}
                      category={row.category}
                      size={36}
                    />
                    <View style={{ flex: 1, gap: 2 }}>
                      <Text style={[styles.rowTitle, { color: colors.ink }]}>{row.name}</Text>
                      <BodyText muted size={13}>
                        {row.category} · {renewalLabel(row.nextRenewalDate, today)}
                      </BodyText>
                    </View>
                    <View style={{ alignItems: 'flex-end', gap: 2 }}>
                      <Text style={[styles.rowAmount, { color: colors.ink }]}>
                        {formatMoney(row.amountCents, row.currency)}
                      </Text>
                      <BodyText muted size={12}>
                        {formatMoney(monthlyEquivalentCents(row.amountCents, row.billingCycle), row.currency)} / mo
                      </BodyText>
                    </View>
                    <Ionicons name="chevron-forward" size={16} color={colors.muted} />
                  </Pressable>
                ))
              )}
            </Card>
          </View>

          {categories.length > 0 ? (
            <View style={styles.section}>
              <SectionTitle icon="pricetags-outline">Top categories</SectionTitle>
              <Card>
                {categories.map((item, index) => (
                  <View key={item.category} style={{ gap: 6 }}>
                    <View style={styles.categoryHeader}>
                      <BodyText weight="500">{item.category}</BodyText>
                      <BodyText muted size={13}>
                        {formatMoney(item.monthlyCents, settings.currency)} / mo
                      </BodyText>
                    </View>
                    <View style={[styles.track, { backgroundColor: colors.surfaceAlt }]}>
                      <View
                        style={{
                          width: `${Math.max(4, Math.round(item.share * 100))}%`,
                          height: '100%',
                          backgroundColor: colors.chart[index % colors.chart.length],
                          borderRadius: 99,
                        }}
                      />
                    </View>
                  </View>
                ))}
              </Card>
            </View>
          ) : null}
        </>
      )}
    </Page>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    heroRow: { flexWrap: 'wrap', alignItems: 'stretch' },
    heroCard: { flex: 1, minWidth: 260, justifyContent: 'center', padding: spacing.xl },
    nextCard: { flex: 1, minWidth: 260, justifyContent: 'space-between' },
    eyebrow: { fontSize: 11, fontWeight: '700', letterSpacing: 0.8 },
    heroAmount: { fontSize: 42, fontWeight: '700', letterSpacing: -1 },
    nextName: { fontSize: 20, fontWeight: '600' },
    nextAmount: { fontSize: 15, fontWeight: '600' },
    section: { gap: spacing.sm },
    listRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, padding: spacing.lg },
    listIcon: { width: 36, height: 36, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
    rowTitle: { fontSize: 15, fontWeight: '600' },
    rowAmount: { fontSize: 14, fontWeight: '600' },
    categoryHeader: { flexDirection: 'row', justifyContent: 'space-between' },
    track: { height: 8, borderRadius: 99, overflow: 'hidden' },
  });
}
