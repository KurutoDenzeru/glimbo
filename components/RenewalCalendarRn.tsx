import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { CalendarIconLayer } from '@/components/CalendarIconLayer';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import type { Subscription } from '@/db/schema';
import { useApp } from '@/lib/app-context';
import {
  CALENDAR_FLAP_MAX,
  CALENDAR_FLAP_RATIO,
  CALENDAR_FLIP_MS,
  CALENDAR_RING_COUNT,
} from '@/lib/calendar-flip';
import { tapHaptic } from '@/lib/haptics';
import {
  buildMonthGrid,
  monthOf,
  monthTitle,
  renewalsInMonth,
  shiftMonth,
  weekdayLabels,
  type MonthCursor,
} from '@/lib/calendar-view';
import { useWebColors } from '@/lib/web-theme';
import { radius, type ThemeColors } from '@/lib/theme';

const RINGS = Array.from({ length: CALENDAR_RING_COUNT }, (_, index) => index);
const CELL_HEIGHT = 54;


export interface RenewalCalendarProps {
  subscriptions: Subscription[];
  today: string;
  cursor: MonthCursor;
  onChangeCursor: (cursor: MonthCursor) => void;
  onOpen: (id: number) => void;
  onMove?: (id: number, dateISO: string) => void;
  onAddAtDate?: (dateISO: string) => void;
  onOpenDay?: (dateISO: string) => void;
}

type Phase = 'idle' | 'forward' | 'backward';

export function RenewalCalendar({
  subscriptions,
  today,
  cursor,
  onChangeCursor,
  onOpen,
  onMove,
  onAddAtDate,
  onOpenDay,
}: RenewalCalendarProps) {
  const colors = useWebColors();
  const styles = createStyles(colors);
  const { settings } = useApp();
  const [page, setPage] = useState<MonthCursor>(cursor);
  const [phase, setPhase] = useState<Phase>('idle');
  const [target, setTarget] = useState<MonthCursor | null>(null);
  const [pageHeight, setPageHeight] = useState(0);
  const flip = useRef(new Animated.Value(0)).current;
  const busy = useRef(false);

  useEffect(() => {
    if (phase === 'idle' && (page.month !== cursor.month || page.year !== cursor.year)) {
      setPage(cursor);
    }
  }, [cursor, page, phase]);

  function flipTo(next: MonthCursor) {
    if (busy.current || phase !== 'idle') return;
    const delta = (next.year - page.year) * 12 + (next.month - page.month);
    if (delta === 0) return;
    if (settings.reduceMotion) {
      setPage(next);
      onChangeCursor(next);
      tapHaptic();
      return;
    }
    busy.current = true;
    const forward = delta > 0;
    setTarget(next);
    setPhase(forward ? 'forward' : 'backward');
    flip.setValue(0);
    requestAnimationFrame(() => {
      Animated.timing(flip, {
        toValue: 1,
        duration: CALENDAR_FLIP_MS,
        easing: Easing.inOut(Easing.cubic),
        useNativeDriver: false,
      }).start(() => {
        busy.current = false;
        setPage(next);
        onChangeCursor(next);
        setTarget(null);
        setPhase('idle');
        flip.setValue(0);
        tapHaptic();
      });
    });
  }

  function changeMonth(delta: number) {
    flipTo(shiftMonth(page, delta));
  }

  function goToday() {
    flipTo(monthOf(today));
  }

  const forward = phase === 'forward';
  const backward = phase === 'backward';
  const animating = forward || backward;
  const underCursor = forward && target ? target : page;
  const turningCursor = backward && target ? target : page;

  const foldHeight = Math.max(240, pageHeight);
  const peelHeight = flip.interpolate({
    inputRange: [0, 1],
    outputRange: forward ? [foldHeight, 0] : [0, foldHeight],
  });
  const lipOpacity = flip.interpolate({
    inputRange: [0, 0.06, 0.94, 1],
    outputRange: [0, 1, 1, 0],
    extrapolate: 'clamp',
  });
  const flapMax = Math.min(CALENDAR_FLAP_MAX, foldHeight * CALENDAR_FLAP_RATIO);
  const flapHeight = flip.interpolate({
    inputRange: [0, 0.2, 0.5, 0.8, 1],
    outputRange: [0, flapMax * 0.55, flapMax, flapMax * 0.55, 0],
    extrapolate: 'clamp',
  });
  const forwardFlapTop = Animated.subtract(peelHeight, flapHeight);
  const backwardFoldTop = Animated.subtract(foldHeight, peelHeight);
  const flapOpacity = flip.interpolate({
    inputRange: [0, 0.06, 0.94, 1],
    outputRange: [0, 1, 1, 0],
    extrapolate: 'clamp',
  });
  const liftShadow = flip.interpolate({
    inputRange: [0, 0.5, 1],
    outputRange: [0, 0.24, 0],
  });

  const swipe = PanResponder.create({
    onMoveShouldSetPanResponder: (_, gesture) =>
      !busy.current &&
      Math.abs(gesture.dx) > 36 &&
      Math.abs(gesture.dx) > Math.abs(gesture.dy) * 1.5,
    onPanResponderRelease: (_, gesture) => {
      if (gesture.dx < -48) changeMonth(1);
      else if (gesture.dx > 48) changeMonth(-1);
    },
  });

  return (
    <View style={styles.wrapper} {...swipe.panHandlers}>
      <View style={styles.rings} pointerEvents="none">
        {RINGS.map((ring) => (
          <View key={ring} style={styles.ringWrap}>
            <View style={styles.ringLoop} />
            <View style={styles.ringBody}>
              <View style={styles.ringHighlight} />
              <View style={styles.ringShade} />
            </View>
          </View>
        ))}
      </View>

      <View style={styles.stage}>
        <View pointerEvents="none" style={[styles.stackSheet, styles.stackBack2]} />
        <View pointerEvents="none" style={[styles.stackSheet, styles.stackBack1]} />
        {animating ? (
          <>
            <View style={styles.under} pointerEvents="none">
              <CalendarPage
                cursor={underCursor}
                subscriptions={subscriptions}
                today={today}
                onOpen={onOpen}
                onMove={onMove}
                onAddAtDate={onAddAtDate}
                onOpenDay={onOpenDay}
                onPrev={() => {}}
                onNext={() => {}}
                onToday={() => {}}
                interactive={false}
              />
              <Animated.View
                pointerEvents="none"
                style={[styles.shade, { opacity: liftShadow }]}
              />
            </View>

            {forward ? (
              <>
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.peelClip,
                    { height: peelHeight, backgroundColor: colors.surface },
                  ]}
                >
                  <CalendarPage
                    cursor={turningCursor}
                    subscriptions={subscriptions}
                    today={today}
                    onOpen={onOpen}
                    onMove={onMove}
                    onAddAtDate={onAddAtDate}
                    onOpenDay={onOpenDay}
                    onPrev={() => {}}
                    onNext={() => {}}
                    onToday={() => {}}
                    interactive={false}
                  />
                </Animated.View>
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.peelFlap,
                    styles.peelFlapTop,
                    {
                      top: forwardFlapTop,
                      height: flapHeight,
                      opacity: flapOpacity,
                      backgroundColor: colors.surface,
                      borderColor: colors.hairline,
                    },
                  ]}
                >
                  <PeelFlapShade />
                </Animated.View>
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.peelLip,
                    {
                      top: peelHeight,
                      opacity: lipOpacity,
                      backgroundColor: colors.surface,
                      borderColor: colors.hairline,
                    },
                  ]}
                />
              </>
            ) : (
              <>
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.peelClipBottom,
                    { height: peelHeight, backgroundColor: colors.surface },
                  ]}
                >
                  <View style={styles.peelBottomInner}>
                    <CalendarPage
                      cursor={turningCursor}
                      subscriptions={subscriptions}
                      today={today}
                      onOpen={onOpen}
                      onMove={onMove}
                      onAddAtDate={onAddAtDate}
                      onOpenDay={onOpenDay}
                      onPrev={() => {}}
                      onNext={() => {}}
                      onToday={() => {}}
                      interactive={false}
                    />
                  </View>
                </Animated.View>
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.peelFlap,
                    styles.peelFlapBottom,
                    {
                      top: backwardFoldTop,
                      height: flapHeight,
                      opacity: flapOpacity,
                      backgroundColor: colors.surface,
                      borderColor: colors.hairline,
                    },
                  ]}
                >
                  <PeelFlapShade />
                </Animated.View>
                <Animated.View
                  pointerEvents="none"
                  style={[
                    styles.peelLip,
                    styles.peelLipTop,
                    {
                      top: backwardFoldTop,
                      opacity: lipOpacity,
                      backgroundColor: colors.surface,
                      borderColor: colors.hairline,
                    },
                  ]}
                />
              </>
            )}
          </>
        ) : (
          <CalendarPage
            cursor={page}
            subscriptions={subscriptions}
            today={today}
            onOpen={onOpen}
            onMove={onMove}
            onAddAtDate={onAddAtDate}
            onOpenDay={onOpenDay}
            onPrev={() => changeMonth(-1)}
            onNext={() => changeMonth(1)}
            onToday={goToday}
            interactive
            onMeasureHeight={setPageHeight}
          />
        )}
      </View>
    </View>
  );
}

function PeelFlapShade() {
  return (
    <Svg width="100%" height="100%" style={StyleSheet.absoluteFill}>
      <Defs>
        <LinearGradient id="peelFlapGrad" x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0" stopColor="#000000" stopOpacity="0.22" />
          <Stop offset="0.32" stopColor="#FFFFFF" stopOpacity="0.10" />
          <Stop offset="0.68" stopColor="#000000" stopOpacity="0.05" />
          <Stop offset="1" stopColor="#000000" stopOpacity="0.26" />
        </LinearGradient>
      </Defs>
      <Rect x="0" y="0" width="100%" height="100%" fill="url(#peelFlapGrad)" />
    </Svg>
  );
}

function CalendarPage({
  cursor,
  subscriptions,
  today,
  onOpen,
  onMove,
  onAddAtDate,
  onOpenDay,
  onPrev,
  onNext,
  onToday,
  interactive,
  onMeasureHeight,
}: {
  cursor: MonthCursor;
  subscriptions: Subscription[];
  today: string;
  onOpen: (id: number) => void;
  onMove?: (id: number, dateISO: string) => void;
  onAddAtDate?: (dateISO: string) => void;
  onOpenDay?: (dateISO: string) => void;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  interactive: boolean;
  onMeasureHeight?: (height: number) => void;
}) {
  const colors = useWebColors();
  const { settings } = useApp();
  const styles = createStyles(colors);
  const title = monthTitle(cursor);
  const days = buildMonthGrid(cursor, today, settings.weekStartsOn);
  const weekdays = weekdayLabels(settings.weekStartsOn);
  const renewals = renewalsInMonth(subscriptions, cursor);
  const currentMonth = monthOf(today);
  const isCurrentMonth = cursor.year === currentMonth.year && cursor.month === currentMonth.month;

  return (
    <View
      style={styles.card}
      onLayout={(event) => {
        if (interactive) onMeasureHeight?.(event.nativeEvent.layout.height);
      }}
    >
      <View style={styles.monthHeader}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Jump to today"
          disabled={!interactive}
          onPress={onToday}
          style={styles.monthLabel}
        >
          <Text style={styles.monthName}>{title.month}</Text>
          <Text style={styles.yearName}>{title.year}</Text>
        </Pressable>
        <View style={styles.nav}>
          {!isCurrentMonth ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel="Jump to today"
              hitSlop={8}
              disabled={!interactive}
              onPress={onToday}
              style={({ pressed }) => [styles.todayButton, pressed && styles.pressed]}
            >
              <Text style={styles.todayLabel}>Today</Text>
            </Pressable>
          ) : null}
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Previous month"
            hitSlop={10}
            disabled={!interactive}
            onPress={onPrev}
            style={({ pressed }) => [styles.navButton, pressed && styles.pressed]}
          >
            <Ionicons name="chevron-back" size={18} color={colors.muted} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Next month"
            hitSlop={10}
            disabled={!interactive}
            onPress={onNext}
            style={({ pressed }) => [styles.navButton, pressed && styles.pressed]}
          >
            <Ionicons name="chevron-forward" size={18} color={colors.muted} />
          </Pressable>
        </View>
      </View>

      <View style={styles.weekRow}>
        {weekdays.map((weekday) => (
          <Text key={weekday} style={styles.weekday}>
            {weekday}
          </Text>
        ))}
      </View>

      <View style={styles.grid}>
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
        <View pointerEvents={interactive ? 'auto' : 'none'} style={StyleSheet.absoluteFill}>
          <CalendarIconLayer
            days={days}
            renewals={renewals}
            today={today}
            rows={Math.round(days.length / 7)}
            onOpen={onOpen}
            onMove={onMove}
            onAddAtDate={onAddAtDate}
            onOpenDay={onOpenDay}
            monthKey={`${cursor.year}-${cursor.month}`}
            absolute
          />
        </View>
      </View>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    wrapper: { width: '100%', alignSelf: 'stretch' },
    rings: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      paddingHorizontal: 20,
      marginBottom: -11,
      zIndex: 4,
    },
    ringWrap: {
      width: 12,
      height: 26,
      alignItems: 'center',
    },
    ringLoop: {
      position: 'absolute',
      bottom: 0,
      width: 11,
      height: 11,
      borderRadius: 5.5,
      borderWidth: 2,
      borderColor: '#8C9298',
      backgroundColor: colors.background,
      zIndex: 0,
    },
    ringBody: {
      position: 'absolute',
      top: 0,
      width: 7,
      height: 21,
      borderRadius: 4,
      backgroundColor: '#C9CDD1',
      borderWidth: 0.75,
      borderColor: '#7C8188',
      overflow: 'hidden',
      zIndex: 1,
      shadowColor: '#000000',
      shadowOpacity: 0.25,
      shadowRadius: 2,
      shadowOffset: { width: 0, height: 1 },
      elevation: 3,
    },
    ringHighlight: {
      position: 'absolute',
      left: 1,
      top: 2,
      width: 2,
      height: 15,
      borderRadius: 1,
      backgroundColor: '#FFFFFF',
      opacity: 0.85,
    },
    ringShade: {
      position: 'absolute',
      right: 0,
      top: 2,
      width: 1.5,
      height: 16,
      borderRadius: 1,
      backgroundColor: '#5B6168',
      opacity: 0.45,
    },
    stage: { position: 'relative' },
    stackSheet: {
      position: 'absolute',
      backgroundColor: colors.surface,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: colors.hairline,
    },
    stackBack1: { top: 4, bottom: -3, left: 2, right: 2, zIndex: 1 },
    stackBack2: { top: 7, bottom: -6, left: 4, right: 4, zIndex: 0, opacity: 0.85 },
    under: { position: 'relative', zIndex: 2 },
    peelClip: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      overflow: 'hidden',
      zIndex: 5,
      borderTopLeftRadius: 24,
      borderTopRightRadius: 24,
    },
    peelClipBottom: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      overflow: 'hidden',
      zIndex: 5,
    },
    peelBottomInner: { position: 'absolute', left: 0, right: 0, bottom: 0 },
    peelLip: {
      position: 'absolute',
      left: 0,
      right: 0,
      height: 12,
      borderBottomLeftRadius: 20,
      borderBottomRightRadius: 20,
      borderWidth: 1,
      borderTopWidth: 0,
      zIndex: 7,
      shadowColor: '#000000',
      shadowOpacity: 0.2,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 4 },
      elevation: 6,
    },
    peelFlap: {
      position: 'absolute',
      left: 0,
      right: 0,
      borderWidth: 1,
      borderTopWidth: 0,
      zIndex: 6,
      shadowColor: '#000000',
      shadowOpacity: 0.18,
      shadowRadius: 10,
      shadowOffset: { width: 0, height: 5 },
      elevation: 5,
    },
    peelFlapBottom: {
      borderTopWidth: 1,
      borderBottomWidth: 0,
      borderBottomLeftRadius: 22,
      borderBottomRightRadius: 22,
    },
    peelFlapTop: {
      borderBottomWidth: 0,
      borderTopLeftRadius: 22,
      borderTopRightRadius: 22,
    },
    peelLipTop: {
      borderTopWidth: 1,
      borderBottomWidth: 0,
      borderTopLeftRadius: 20,
      borderTopRightRadius: 20,
    },
    shade: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: '#000000',
      borderRadius: 24,
    },
    card: {
      backgroundColor: colors.surface,
      borderRadius: 24,
      borderWidth: 1,
      borderColor: colors.hairline,
      paddingHorizontal: 14,
      paddingTop: 20,
      paddingBottom: 14,
      zIndex: 2,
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
    monthLabel: { flexDirection: 'row', alignItems: 'baseline', gap: 6, flexShrink: 1 },
    monthName: { color: colors.ink, fontSize: 19, fontWeight: '700', letterSpacing: -0.4 },
    yearName: { color: colors.muted, fontSize: 18, fontWeight: '500' },
    nav: { flexDirection: 'row', alignItems: 'center', gap: 4 },
    todayButton: {
      height: 30,
      paddingHorizontal: 10,
      borderRadius: radius.full,
      borderWidth: 1,
      borderColor: colors.hairline,
      backgroundColor: colors.surfaceAlt,
      alignItems: 'center',
      justifyContent: 'center',
    },
    todayLabel: { color: colors.ink, fontSize: 12, fontWeight: '600' },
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
