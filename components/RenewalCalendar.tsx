import { Ionicons } from '@expo/vector-icons';
import { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { BrandIcon } from '@/components/BrandIcon';
import type { Subscription } from '@/db/schema';
import {
  buildMonthGrid,
  monthTitle,
  renewalsInMonth,
  shiftMonth,
  type MonthCursor,
} from '@/lib/calendar-view';
import { useWebColors } from '@/lib/web-theme';
import { radius, type ThemeColors } from '@/lib/theme';

const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const RINGS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

interface RenewalCalendarProps {
  subscriptions: Subscription[];
  today: string;
  cursor: MonthCursor;
  onChangeCursor: (cursor: MonthCursor) => void;
  onOpen: (id: number) => void;
}

export function RenewalCalendar({
  subscriptions,
  today,
  cursor,
  onChangeCursor,
  onOpen,
}: RenewalCalendarProps) {
  const colors = useWebColors();
  const styles = createStyles(colors);
  const title = monthTitle(cursor);
  const days = buildMonthGrid(cursor, today);
  const renewals = renewalsInMonth(subscriptions, cursor);
  const flip = useRef(new Animated.Value(0)).current;
  const flipping = useRef(false);
  const rotateY = flip.interpolate({
    inputRange: [-1, 0, 1],
    outputRange: ['-90deg', '0deg', '90deg'],
  });

  function changeMonth(delta: number) {
    if (flipping.current) return;
    flipping.current = true;
    Animated.timing(flip, {
      toValue: delta > 0 ? 1 : -1,
      duration: 220,
      useNativeDriver: false,
    }).start(() => {
      onChangeCursor(shiftMonth(cursor, delta));
      flip.setValue(delta > 0 ? -1 : 1);
      Animated.timing(flip, {
        toValue: 0,
        duration: 220,
        useNativeDriver: false,
      }).start(() => {
        flipping.current = false;
      });
    });
  }

  return (
    <View style={styles.wrapper}>
      <View style={styles.rings} pointerEvents="none">
        {RINGS.map((ring) => (
          <View key={ring} style={styles.ring} />
        ))}
      </View>
      <View style={styles.card}>
        <View style={styles.monthHeader}>
          <View style={styles.monthLabel}>
            <Text style={styles.monthName}>{title.month}</Text>
            <Text style={styles.yearName}>{title.year}</Text>
          </View>
          <View style={styles.nav}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Previous month"
              hitSlop={10}
              onPress={() => changeMonth(-1)}
              style={({ pressed }) => [styles.navButton, pressed && styles.pressed]}
            >
              <Ionicons name="chevron-back" size={18} color={colors.muted} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Next month"
              hitSlop={10}
              onPress={() => changeMonth(1)}
              style={({ pressed }) => [styles.navButton, pressed && styles.pressed]}
            >
              <Ionicons name="chevron-forward" size={18} color={colors.muted} />
            </Pressable>
          </View>
        </View>

        <View style={styles.weekRow}>
          {WEEKDAYS.map((weekday) => (
            <Text key={weekday} style={styles.weekday}>
              {weekday}
            </Text>
          ))}
        </View>

        <Animated.View
          style={[
            styles.grid,
            {
              transform: [{ perspective: 900 }, { rotateY }],
            },
          ]}
        >
          {days.map((day) => {
            const dayRenewals = day.inMonth ? (renewals.get(day.iso) ?? []) : [];
            const primary = dayRenewals[0];
            const isPast = day.iso < today;

            return (
              <View key={day.iso} style={styles.cell}>
                {primary ? (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={`Open ${primary.name} renewal on ${day.iso}`}
                    onPress={() => onOpen(primary.id)}
                    style={({ pressed }) => [styles.renewalCell, pressed && styles.pressed]}
                  >
                    <BrandIcon
                      name={primary.name}
                      brandId={primary.brandId}
                      brandImage={primary.brandImage}
                      brandColor={primary.brandColor}
                      category={primary.category}
                      size={32}
                    />
                    {dayRenewals.length > 1 ? (
                      <View style={styles.countPill}>
                        <Text style={styles.countText}>{dayRenewals.length}</Text>
                      </View>
                    ) : null}
                    <View
                      style={[
                        styles.dayBadge,
                        day.isToday && styles.dayBadgeToday,
                        isPast && !day.isToday && styles.dayBadgePast,
                      ]}
                    >
                      {isPast && !day.isToday ? (
                        <Ionicons name="checkmark" size={8} color={colors.success} />
                      ) : null}
                      <Text
                        style={[
                          styles.dayBadgeText,
                          day.isToday && styles.dayBadgeTextToday,
                          isPast && !day.isToday && styles.dayBadgeTextPast,
                        ]}
                      >
                        {day.day}
                      </Text>
                    </View>
                  </Pressable>
                ) : day.isToday && day.inMonth ? (
                  <View style={styles.todayCircle}>
                    <Text style={styles.todayText}>{day.day}</Text>
                  </View>
                ) : (
                  <Text
                    style={[
                      styles.dayText,
                      !day.inMonth && styles.dayTextOutside,
                    ]}
                  >
                    {day.day}
                  </Text>
                )}
              </View>
            );
          })}
        </Animated.View>
      </View>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    wrapper: { width: '100%' },
    rings: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: 22,
      marginBottom: -7,
      zIndex: 2,
    },
    ring: {
      width: 4,
      height: 15,
      borderRadius: 2,
      backgroundColor: colors.muted,
      opacity: 0.5,
      shadowColor: '#000000',
      shadowOpacity: 0.18,
      shadowRadius: 1,
      shadowOffset: { width: 0, height: 1 },
      elevation: 2,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 28,
      borderWidth: 1,
      borderColor: colors.hairline,
      paddingHorizontal: 14,
      paddingTop: 20,
      paddingBottom: 14,
      shadowColor: '#000000',
      shadowOpacity: 0.07,
      shadowRadius: 18,
      shadowOffset: { width: 0, height: 8 },
      elevation: 3,
    },
    monthHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      paddingHorizontal: 6,
      marginBottom: 14,
    },
    monthLabel: { flexDirection: 'row', alignItems: 'baseline', gap: 6 },
    monthName: { color: colors.ink, fontSize: 19, fontWeight: '700', letterSpacing: -0.4 },
    yearName: { color: colors.muted, fontSize: 18, fontWeight: '500' },
    nav: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    navButton: {
      width: 30,
      height: 30,
      borderRadius: radius.full,
      alignItems: 'center',
      justifyContent: 'center',
    },
    weekRow: { flexDirection: 'row', marginBottom: 4 },
    weekday: {
      width: '14.2857%',
      textAlign: 'center',
      color: colors.muted,
      fontSize: 11,
      fontWeight: '500',
    },
    grid: { flexDirection: 'row', flexWrap: 'wrap' },
    cell: {
      width: '14.2857%',
      height: 54,
      alignItems: 'center',
      justifyContent: 'center',
    },
    renewalCell: {
      width: 44,
      height: 44,
      alignItems: 'center',
      justifyContent: 'center',
    },
    countPill: {
      position: 'absolute',
      top: 0,
      right: 0,
      minWidth: 15,
      height: 15,
      borderRadius: 8,
      paddingHorizontal: 3,
      backgroundColor: colors.ink,
      alignItems: 'center',
      justifyContent: 'center',
      borderWidth: 1.5,
      borderColor: colors.surface,
    },
    countText: { color: colors.onAccent, fontSize: 8, fontWeight: '700' },
    dayBadge: {
      position: 'absolute',
      bottom: 0,
      right: 0,
      minWidth: 15,
      height: 15,
      borderRadius: 8,
      paddingHorizontal: 4,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 1,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.hairline,
    },
    dayBadgeToday: { backgroundColor: colors.ink, borderColor: colors.ink },
    dayBadgePast: { backgroundColor: colors.successSoft, borderColor: colors.successSoft },
    dayBadgeText: { color: colors.ink, fontSize: 9, fontWeight: '700' },
    dayBadgeTextToday: { color: colors.onAccent },
    dayBadgeTextPast: { color: colors.success },
    todayCircle: {
      width: 36,
      height: 36,
      borderRadius: 18,
      backgroundColor: colors.ink,
      alignItems: 'center',
      justifyContent: 'center',
    },
    todayText: { color: colors.onAccent, fontSize: 14, fontWeight: '700' },
    dayText: { color: colors.ink, fontSize: 14, fontWeight: '500' },
    dayTextOutside: { color: colors.muted, opacity: 0.4, fontWeight: '400' },
    pressed: { opacity: 0.65 },
  });
}
