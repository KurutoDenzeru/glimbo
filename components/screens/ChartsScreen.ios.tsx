import {
  Chart,
  HStack,
  Image,
  RNHostView,
  ScrollView,
  Spacer,
  VStack,
} from '@expo/ui/swift-ui';
import { AppText as Text } from '@/components/native/AppText.ios';
import {
  background,
  font,
  foregroundStyle,
  frame,
  glassEffect,
  onTapGesture,
  padding,
  shapes,
  strokeBorder,
} from '@expo/ui/swift-ui/modifiers';
import { useRouter } from 'expo-router';
import { BrandIcon, CategoryIcon } from '@/components/BrandIcon';
import { IosHost, iosSecondary, useIosPalette, type IosPalette } from '@/components/native/ios';
import { useApp } from '@/lib/app-context';
import { todayISO } from '@/lib/billing';
import { formatMoney } from '@/lib/money';
import { useResponsiveLayout } from '@/lib/responsive';
import {
  activeSubscriptions,
  categoryTotals,
  forecastMonths,
  monthlyRanking,
  monthlyTotalCents,
} from '@/lib/subscriptions';

export function ChartsScreen() {
  const router = useRouter();
  const palette = useIosPalette();
  const layout = useResponsiveLayout();
  const { subscriptions, settings } = useApp();
  const rows = subscriptions.filter((row) => row.currency === settings.currency);
  const categories = categoryTotals(rows);
  const forecast = forecastMonths(rows, todayISO(), 6);
  const active = activeSubscriptions(rows);
  const monthly = monthlyTotalCents(rows);
  const yearly = monthly * 12;
  const average = active.length > 0 ? Math.round(monthly / active.length) : 0;
  const ranking = monthlyRanking(rows).slice(0, 5);

  return (
    <IosHost>
      <VStack spacing={0} modifiers={[frame({ maxWidth: 9999, maxHeight: 9999 })]}>
        <HStack
          spacing={0}
          modifiers={[
            frame({ maxWidth: 9999 }),
            padding({ top: 4 + layout.foldableTopPadding, leading: layout.gutter, trailing: layout.gutter, bottom: 8 }),
          ]}
        >
          <Image
            systemName="gearshape"
            size={21}
            color={palette.ink}
            onPress={() => router.push('/settings')}
            modifiers={[
              frame({ width: 38, height: 38 }),
              glassEffect({ glass: { variant: 'regular', interactive: true }, shape: 'circle' }),
            ]}
          />
          <Spacer />
          <Text
            modifiers={[
              font({ size: 20, weight: 'bold', design: 'rounded' }),
              foregroundStyle(palette.ink),
            ]}
          >
            Glimbo
          </Text>
          <Spacer />
          <Image
            systemName="plus"
            size={25}
            color={palette.ink}
            onPress={() => router.push('/subscription/new')}
            modifiers={[
              frame({ width: 38, height: 38 }),
              glassEffect({ glass: { variant: 'regular', interactive: true }, shape: 'circle' }),
            ]}
          />
        </HStack>

        <ScrollView>
          <VStack
            spacing={16}
            alignment="leading"
            modifiers={[
              padding({ top: 8, leading: layout.gutter, trailing: layout.gutter, bottom: 100 }),
              frame({ maxWidth: layout.isWide ? 760 : 9999 }),
            ]}
          >
            <HStack spacing={10} modifiers={[frame({ maxWidth: 9999 })]}>
              <StatCard
                label="Monthly spend"
                value={formatMoney(monthly, settings.currency)}
                palette={palette}
              />
              <StatCard
                label="Yearly projection"
                value={formatMoney(yearly, settings.currency)}
                palette={palette}
              />
            </HStack>
            <HStack spacing={10} modifiers={[frame({ maxWidth: 9999 })]}>
              <StatCard
                label="Active subscriptions"
                value={String(active.length)}
                palette={palette}
              />
              <StatCard
                label="Average each"
                value={formatMoney(average, settings.currency)}
                palette={palette}
              />
            </HStack>

            {categories.length === 0 ? (
              <VStack
                spacing={8}
                alignment="leading"
                modifiers={[
                  frame({ maxWidth: 9999, alignment: 'leading' }),
                  padding({ all: 20 }),
                  background(palette.surface, shapes.roundedRectangle({ cornerRadius: 20 })),
                ]}
              >
                <Text modifiers={[font({ size: 16, weight: 'semibold' }), foregroundStyle(palette.ink)]}>
                  No spending data yet
                </Text>
                <Text modifiers={[font({ size: 14 }), foregroundStyle(iosSecondary)]}>
                  Add an active subscription to see category and monthly spend charts.
                </Text>
              </VStack>
            ) : (
              <>
                <VStack
                  spacing={12}
                  alignment="leading"
                  modifiers={[
                    frame({ maxWidth: 9999, alignment: 'leading' }),
                    padding({ all: 16 }),
                    background(palette.surface, shapes.roundedRectangle({ cornerRadius: 20 })),
                  ]}
                >
                  <HStack spacing={8}>
                    <Image systemName="chart.bar" size={16} color={palette.accent} />
                    <Text modifiers={[font({ size: 16, weight: 'semibold' }), foregroundStyle(palette.ink)]}>
                      Monthly spend by category
                    </Text>
                  </HStack>
                  <Chart
                    data={categories.map((item, index) => ({
                      x: item.category,
                      y: item.monthlyCents / 100,
                      color: palette.chart[index % palette.chart.length],
                    }))}
                    type="bar"
                    showGrid
                    animate
                    barStyle={{ cornerRadius: 6 }}
                    style={{ height: 200 }}
                  />
                  {categories.map((item, index) => (
                    <HStack key={item.category} spacing={8} modifiers={[frame({ maxWidth: 9999 })]}>
                      <RNHostView matchContents>
                        <CategoryIcon category={item.category} size={18} />
                      </RNHostView>
                      <Text
                        modifiers={[
                          font({ size: 13, weight: 'semibold' }),
                          foregroundStyle(palette.ink),
                        ]}
                      >
                        {item.category}
                      </Text>
                      <Spacer />
                      <Text modifiers={[font({ size: 12 }), foregroundStyle(iosSecondary)]}>
                        {Math.round(item.share * 100)}%
                      </Text>
                      <Text modifiers={[font({ size: 13 }), foregroundStyle(palette.ink)]}>
                        {formatMoney(item.monthlyCents, settings.currency)} / mo
                      </Text>
                    </HStack>
                  ))}
                </VStack>

                <VStack
                  spacing={12}
                  alignment="leading"
                  modifiers={[
                    frame({ maxWidth: 9999, alignment: 'leading' }),
                    padding({ all: 16 }),
                    background(palette.surface, shapes.roundedRectangle({ cornerRadius: 20 })),
                  ]}
                >
                  <HStack spacing={8}>
                    <Image systemName="calendar" size={16} color={palette.accent} />
                    <Text modifiers={[font({ size: 16, weight: 'semibold' }), foregroundStyle(palette.ink)]}>
                      Next 6 months of renewals
                    </Text>
                  </HStack>
                  <Chart
                    data={forecast.map((item) => ({
                      x: item.label,
                      y: item.cents / 100,
                      color: palette.accent,
                    }))}
                    type="bar"
                    showGrid
                    animate
                    barStyle={{ cornerRadius: 6 }}
                    style={{ height: 200 }}
                  />
                  <Text modifiers={[font({ size: 13 }), foregroundStyle(iosSecondary)]}>
                    Projected charges from active subscriptions in {settings.currency}.
                  </Text>
                </VStack>

                {ranking.length > 0 ? (
                  <VStack
                    spacing={0}
                    alignment="leading"
                    modifiers={[
                      frame({ maxWidth: 9999, alignment: 'leading' }),
                      padding({ all: 16 }),
                      background(palette.surface, shapes.roundedRectangle({ cornerRadius: 20 })),
                    ]}
                  >
                    <HStack spacing={8} modifiers={[padding({ bottom: 10 })]}>
                      <Image systemName="list.number" size={16} color={palette.accent} />
                      <Text modifiers={[font({ size: 16, weight: 'semibold' }), foregroundStyle(palette.ink)]}>
                        Largest subscriptions
                      </Text>
                    </HStack>
                    {ranking.map((item, index) => (
                      <HStack
                        key={item.subscription.id}
                        spacing={10}
                        modifiers={[
                          frame({ maxWidth: 9999 }),
                          padding({ vertical: 8 }),
                          onTapGesture(() => router.push(`/subscription/${item.subscription.id}`)),
                        ]}
                      >
                        <Text modifiers={[font({ size: 12, weight: 'semibold' }), foregroundStyle(iosSecondary)]}>
                          {String(index + 1)}
                        </Text>
                        <RNHostView matchContents>
                          <BrandIcon
                            name={item.subscription.name}
                            brandId={item.subscription.brandId}
                            brandImage={item.subscription.brandImage}
                            brandColor={item.subscription.brandColor}
                            category={item.subscription.category}
                            size={36}
                          />
                        </RNHostView>
                        <VStack spacing={1} alignment="leading">
                          <Text modifiers={[font({ size: 14, weight: 'semibold' }), foregroundStyle(palette.ink)]}>
                            {item.subscription.name}
                          </Text>
                          <Text modifiers={[font({ size: 11 }), foregroundStyle(iosSecondary)]}>
                            {item.subscription.category}
                          </Text>
                        </VStack>
                        <Spacer />
                        <VStack spacing={1} alignment="trailing">
                          <Text modifiers={[font({ size: 14, weight: 'semibold' }), foregroundStyle(palette.ink)]}>
                            {formatMoney(item.monthlyCents, settings.currency)}
                          </Text>
                          <Text modifiers={[font({ size: 11 }), foregroundStyle(iosSecondary)]}>
                            {monthly > 0 ? `${Math.round((item.monthlyCents / monthly) * 100)}% of spend` : ''}
                          </Text>
                        </VStack>
                      </HStack>
                    ))}
                  </VStack>
                ) : null}
              </>
            )}
          </VStack>
        </ScrollView>
      </VStack>
    </IosHost>
  );
}

function StatCard({
  label,
  value,
  palette,
}: {
  label: string;
  value: string;
  palette: IosPalette;
}) {
  return (
    <VStack
      spacing={4}
      alignment="leading"
      modifiers={[
        frame({ maxWidth: 9999, alignment: 'leading' }),
        padding({ all: 14 }),
        background(palette.surface, shapes.roundedRectangle({ cornerRadius: 20 })),
        strokeBorder({
          content: palette.hairline,
          shape: 'roundedRectangle',
          cornerRadius: 20,
        }),
      ]}
    >
      <Text modifiers={[font({ size: 12, weight: 'medium' }), foregroundStyle(iosSecondary)]}>
        {label}
      </Text>
      <Text modifiers={[font({ size: 20, weight: 'bold', design: 'rounded' }), foregroundStyle(palette.ink)]}>
        {value}
      </Text>
    </VStack>
  );
}
