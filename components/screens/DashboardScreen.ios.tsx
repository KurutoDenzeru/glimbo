import { Ionicons } from '@expo/vector-icons';
import {
  Button,
  Divider,
  HStack,
  Image,
  RNHostView,
  ScrollView,
  Spacer,
  Text,
  VStack,
} from '@expo/ui/swift-ui';
import {
  background,
  bold,
  buttonStyle,
  controlSize,
  font,
  foregroundStyle,
  frame,
  onTapGesture,
  padding,
  shapes,
} from '@expo/ui/swift-ui/modifiers';
import { useRouter } from 'expo-router';
import { Pressable, StyleSheet } from 'react-native';
import { BrandIcon } from '@/components/BrandIcon';
import { IosHost, iosSecondary, useIosPalette } from '@/components/native/ios';
import { useApp } from '@/lib/app-context';
import { daysUntil, formatShortDate, monthlyEquivalentCents, renewalLabel, todayISO } from '@/lib/billing';
import { formatMoney } from '@/lib/money';
import { activeSubscriptions, categoryTotals, monthlyTotalCents, nextRenewal, upcomingRenewals } from '@/lib/subscriptions';

export function DashboardScreen() {
  const router = useRouter();
  const palette = useIosPalette();
  const { subscriptions, settings } = useApp();
  const today = todayISO();
  const active = activeSubscriptions(subscriptions);
  const sameCurrency = subscriptions.filter((row) => row.currency === settings.currency);
  const total = monthlyTotalCents(sameCurrency);
  const categories = categoryTotals(sameCurrency).slice(0, 4);
  const next = nextRenewal(subscriptions, today);
  const upcoming = upcomingRenewals(subscriptions, 5);
  const dueSoon = next ? daysUntil(next.nextRenewalDate, today) <= 3 : false;

  const card = background(palette.surface, shapes.roundedRectangle({ cornerRadius: 20 }));

  return (
    <IosHost>
      <ScrollView>
        <VStack
          spacing={16}
          alignment="leading"
          modifiers={[padding({ top: 12, leading: 16, trailing: 16, bottom: 96 })]}
        >
          <HStack spacing={12} modifiers={[frame({ maxWidth: 9999 })]}>
            <VStack spacing={2} alignment="leading">
              <Text
                modifiers={[
                  font({ size: 28, weight: 'bold', design: 'rounded' }),
                  foregroundStyle(palette.ink),
                ]}
              >
                Dashboard
              </Text>
              <Text modifiers={[font({ size: 13 }), foregroundStyle(iosSecondary)]}>
                Your subscriptions at a glance
              </Text>
            </VStack>
            <Spacer />
            <RNHostView matchContents>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Settings"
                onPress={() => router.push('/settings')}
                style={[styles.iconButton, { backgroundColor: palette.surfaceAlt }]}
              >
                <Ionicons name="settings-outline" size={20} color={palette.ink} />
              </Pressable>
            </RNHostView>
          </HStack>

          {subscriptions.length === 0 ? (
            <VStack
              spacing={10}
              alignment="center"
              modifiers={[
                frame({ maxWidth: 9999 }),
                padding({ all: 24 }),
                card,
              ]}
            >
              <Image systemName="sparkles" size={28} color={palette.accent} />
              <Text
                modifiers={[
                  font({ size: 18, weight: 'semibold' }),
                  foregroundStyle(palette.ink),
                ]}
              >
                Start with one subscription
              </Text>
              <Text
                modifiers={[
                  font({ size: 14 }),
                  foregroundStyle(iosSecondary),
                ]}
              >
                Track renewals, spending, and reminders in one place.
              </Text>
              <Button
                label="Add subscription"
                systemImage="plus"
                onPress={() => router.push('/subscription/new')}
                modifiers={[buttonStyle('borderedProminent'), controlSize('large')]}
              />
            </VStack>
          ) : (
            <>
              <VStack
                spacing={6}
                alignment="leading"
                modifiers={[
                  frame({ maxWidth: 9999, alignment: 'leading' }),
                  padding({ all: 20 }),
                  background(
                    palette.accentSoft,
                    shapes.roundedRectangle({ cornerRadius: 24 }),
                  ),
                ]}
              >
                <HStack spacing={6}>
                  <Image systemName="creditcard" size={12} color={palette.accent} />
                  <Text
                    modifiers={[
                      font({ size: 11, weight: 'semibold' }),
                      foregroundStyle(palette.accent),
                    ]}
                  >
                    MONTHLY TOTAL
                  </Text>
                </HStack>
                <Text
                  modifiers={[
                    font({ size: 44, weight: 'bold', design: 'rounded' }),
                    foregroundStyle(palette.ink),
                  ]}
                >
                  {formatMoney(total, settings.currency)}
                </Text>
                <Text modifiers={[font({ size: 14 }), foregroundStyle(iosSecondary)]}>
                  {active.length} active subscription{active.length === 1 ? '' : 's'} ·{' '}
                  {formatMoney(total * 12, settings.currency)} per year
                </Text>
                <HStack spacing={10} modifiers={[padding({ top: 12 })]}>
                  <Button
                    label="Add subscription"
                    systemImage="plus"
                    onPress={() => router.push('/subscription/new')}
                    modifiers={[buttonStyle('borderedProminent'), controlSize('large')]}
                  />
                </HStack>
              </VStack>

              <VStack
                spacing={10}
                alignment="leading"
                modifiers={[
                  frame({ maxWidth: 9999, alignment: 'leading' }),
                  padding({ all: 16 }),
                  card,
                ]}
              >
                <HStack spacing={6}>
                  <Image systemName="calendar" size={12} color={palette.accent} />
                  <Text
                    modifiers={[
                      font({ size: 11, weight: 'semibold' }),
                      foregroundStyle(iosSecondary),
                    ]}
                  >
                    NEXT RENEWAL
                  </Text>
                </HStack>
                {next ? (
                  <HStack
                    spacing={12}
                    modifiers={[
                      frame({ maxWidth: 9999 }),
                      onTapGesture(() => router.push(`/subscription/${next.id}`)),
                    ]}
                  >
                    <RNHostView matchContents>
                      <BrandIcon
                        name={next.name}
                        brandId={next.brandId}
                        brandImage={next.brandImage}
                        brandColor={next.brandColor}
                        category={next.category}
                        size={40}
                      />
                    </RNHostView>
                    <VStack spacing={2} alignment="leading">
                      <Text
                        modifiers={[
                          font({ size: 17, weight: 'semibold' }),
                          foregroundStyle(palette.ink),
                        ]}
                      >
                        {next.name}
                      </Text>
                      <Text modifiers={[font({ size: 12 }), foregroundStyle(iosSecondary)]}>
                        {formatShortDate(next.nextRenewalDate)} · {formatMoney(next.amountCents, next.currency)} /{' '}
                        {next.billingCycle}
                      </Text>
                    </VStack>
                    <Spacer />
                    <Text
                      modifiers={[
                        font({ size: 11, weight: 'semibold' }),
                        foregroundStyle(dueSoon ? palette.warning : palette.success),
                        padding({ horizontal: 8, vertical: 4 }),
                        background(
                          dueSoon ? palette.warningSoft : palette.successSoft,
                          shapes.capsule(),
                        ),
                      ]}
                    >
                      {renewalLabel(next.nextRenewalDate, today)}
                    </Text>
                  </HStack>
                ) : (
                  <Text modifiers={[font({ size: 14 }), foregroundStyle(iosSecondary)]}>
                    No upcoming renewals.
                  </Text>
                )}
              </VStack>

              <VStack
                spacing={0}
                alignment="leading"
                modifiers={[
                  frame({ maxWidth: 9999, alignment: 'leading' }),
                  card,
                ]}
              >
                <HStack spacing={8} modifiers={[padding({ horizontal: 16, top: 16, bottom: 12 })]}>
                  <Image systemName="calendar.badge.clock" size={16} color={palette.accent} />
                  <Text
                    modifiers={[
                      font({ size: 16, weight: 'semibold' }),
                      foregroundStyle(palette.ink),
                    ]}
                  >
                    Upcoming renewals
                  </Text>
                  <Spacer />
                  <Text modifiers={[font({ size: 12 }), foregroundStyle(iosSecondary)]}>
                    {upcoming.length}
                  </Text>
                </HStack>
                {upcoming.length === 0 ? (
                  <Text
                    modifiers={[
                      font({ size: 14 }),
                      foregroundStyle(iosSecondary),
                      padding({ horizontal: 16, bottom: 16 }),
                    ]}
                  >
                    Nothing scheduled yet.
                  </Text>
                ) : (
                  upcoming.map((row, index) => (
                    <VStack
                      key={row.id}
                      spacing={0}
                      alignment="leading"
                      modifiers={[frame({ maxWidth: 9999 })]}
                    >
                      {index > 0 ? <Divider /> : null}
                      <HStack
                        spacing={12}
                        modifiers={[
                          padding({ horizontal: 16, vertical: 12 }),
                          onTapGesture(() => router.push(`/subscription/${row.id}`)),
                        ]}
                      >
                        <RNHostView matchContents>
                          <BrandIcon
                            name={row.name}
                            brandId={row.brandId}
                            brandImage={row.brandImage}
                            brandColor={row.brandColor}
                            category={row.category}
                            size={36}
                          />
                        </RNHostView>
                        <VStack spacing={2} alignment="leading">
                          <Text
                            modifiers={[
                              font({ size: 15, weight: 'semibold' }),
                              foregroundStyle(palette.ink),
                            ]}
                          >
                            {row.name}
                          </Text>
                          <Text modifiers={[font({ size: 12 }), foregroundStyle(iosSecondary)]}>
                            {row.category} · {renewalLabel(row.nextRenewalDate, today)}
                          </Text>
                        </VStack>
                        <Spacer />
                        <VStack spacing={2} alignment="trailing">
                          <Text
                            modifiers={[
                              font({ size: 14, weight: 'semibold' }),
                              foregroundStyle(palette.ink),
                            ]}
                          >
                            {formatMoney(row.amountCents, row.currency)}
                          </Text>
                          <Text modifiers={[font({ size: 11 }), foregroundStyle(iosSecondary)]}>
                            {formatMoney(
                              monthlyEquivalentCents(row.amountCents, row.billingCycle),
                              row.currency,
                            )}{' '}
                            / mo
                          </Text>
                        </VStack>
                      </HStack>
                    </VStack>
                  ))
                )}
              </VStack>

              {categories.length > 0 ? (
                <VStack
                  spacing={12}
                  alignment="leading"
                  modifiers={[
                    frame({ maxWidth: 9999, alignment: 'leading' }),
                    padding({ all: 16 }),
                    card,
                  ]}
                >
                  <HStack spacing={8}>
                    <Image systemName="chart.pie" size={16} color={palette.accent} />
                    <Text
                      modifiers={[
                        font({ size: 16, weight: 'semibold' }),
                        foregroundStyle(palette.ink),
                      ]}
                    >
                      Top categories
                    </Text>
                  </HStack>
                  {categories.map((item, index) => (
                    <HStack key={item.category} spacing={10} modifiers={[frame({ maxWidth: 9999 })]}>
                      <Image
                        systemName="circle.fill"
                        size={8}
                        color={palette.chart[index % palette.chart.length]}
                      />
                      <Text modifiers={[font({ size: 14 }), foregroundStyle(palette.ink)]}>
                        {item.category}
                      </Text>
                      <Spacer />
                      <Text modifiers={[font({ size: 13 }), foregroundStyle(iosSecondary)]}>
                        {formatMoney(item.monthlyCents, settings.currency)} / mo
                      </Text>
                      <Text
                        modifiers={[
                          bold(),
                          font({ size: 12 }),
                          foregroundStyle(palette.chart[index % palette.chart.length]),
                          frame({ width: 40, alignment: 'trailing' }),
                        ]}
                      >
                        {Math.round(item.share * 100)}%
                      </Text>
                    </HStack>
                  ))}
                </VStack>
              ) : null}
            </>
          )}
        </VStack>
      </ScrollView>
    </IosHost>
  );
}

const styles = StyleSheet.create({
  iconButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
