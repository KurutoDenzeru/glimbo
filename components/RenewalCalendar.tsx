import { Ionicons } from '@expo/vector-icons';
import { useRef } from 'react';
import { Animated, Pressable, StyleSheet, Text, View } from 'react-native';
import { CalendarIconLayer } from '@/components/CalendarIconLayer';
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
const CELL_HEIGHT = 54;

interface RenewalCalendarProps {
  subscriptions: Subscription[];
  today: string;
  cursor: MonthCursor;
  onChangeCursor: (cursor: MonthCursor) => void;
  onOpen: (id: number) => void;
  onMove?: (id: number, dateISO: string) => void;
}

export function RenewalCalendar({
  subscriptions,
  today,
  cursor,
  onChangeCursor,
  onOpen,
  onMove,
}: RenewalCalendarProps) {
  const colors = useWebColors();
  const styles = createStyles(colors);
  const title = monthTitle(cursor);
  const days = buildMonthGrid(cursor, today);
  const renewals = renewalsInMonth(subscriptions, cursor);
  const flip = useRef(new Animated.Value(0)).current;
  const flipping = useRef(false);
  const rotateX = flip.interpolate({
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
              transform: [{ perspective: 900 }, { rotateX }],
              transformOrigin: 'top',
            },
          ]}
        >
          {days.map((day) => (
            <View key={day.iso} style={styles.cell}>
              {day.isToday && day.inMonth ? (
                <View style={[styles.todayCircle, { backgroundColor: colors.ink }]}>
                  <Text style={[styles.todayText, { color: colors.onAccent }]}>{day.day}</Text>
                </View>
              ) : (
                <Text
                  style={[
                    styles.dayText,
                    {
                      color: day.inMonth ? colors.ink : colors.muted,
                      opacity: day.inMonth ? 1 : 0.4,
                      fontWeight: day.inMonth ? '500' : '400',
                    },
                  ]}
                >
                  {day.day}
                </Text>
              )}
            </View>
          ))}
          <CalendarIconLayer
            days={days}
            renewals={renewals}
            today={today}
            rows={Math.round(days.length / 7)}
            onOpen={onOpen}
            onMove={onMove}
            absolute
          />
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
    grid: { position: 'relative', flexDirection: 'row', flexWrap: 'wrap' },
    cell: {
      width: '14.2857%',
      height: CELL_HEIGHT,
      alignItems: 'center',
      justifyContent: 'center',
    },
    todayCircle: {
      width: 36,
      height: 36,
      borderRadius: 18,
      alignItems: 'center',
      justifyContent: 'center',
    },
    todayText: { fontSize: 14, fontWeight: '700' },
    dayText: { fontSize: 14 },
    pressed: { opacity: 0.65 },
  });
}
