import { Chart, HStack, Image, RNHostView, ScrollView, Spacer, Text, VStack } from '@expo/ui/swift-ui';
import {
  background,
  font,
  foregroundStyle,
  frame,
  padding,
  shapes,
} from '@expo/ui/swift-ui/modifiers';
import { CategoryIcon } from '@/components/BrandIcon';
import { IosHost, iosSecondary, useIosPalette } from '@/components/native/ios';
import { useApp } from '@/lib/app-context';
import { todayISO } from '@/lib/billing';
import { formatMoney } from '@/lib/money';
import { categoryTotals, forecastMonths } from '@/lib/subscriptions';

export function ChartsScreen() {
  const palette = useIosPalette();
  const { subscriptions, settings } = useApp();
  const rows = subscriptions.filter((row) => row.currency === settings.currency);
  const categories = categoryTotals(rows);
  const forecast = forecastMonths(rows, todayISO(), 6);

  return (
    <IosHost>
      <ScrollView>
        <VStack
          spacing={16}
          alignment="leading"
          modifiers={[padding({ top: 16, leading: 16, trailing: 16, bottom: 96 })]}
        >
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
            </>
          )}
        </VStack>
      </ScrollView>
    </IosHost>
  );
}
