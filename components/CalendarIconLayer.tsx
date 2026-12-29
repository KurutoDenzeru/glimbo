import { Ionicons } from '@expo/vector-icons';
import { useRef, useState, type ComponentRef } from 'react';
import {
  PanResponder,
  StyleSheet,
  Text,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import { BrandIcon } from '@/components/BrandIcon';
import type { Subscription } from '@/db/schema';
import type { CalendarDay } from '@/lib/calendar-view';
import { useWebColors } from '@/lib/web-theme';
import type { ThemeColors } from '@/lib/theme';

const CELL_HEIGHT = 54;
const ICON_SIZE = 44;

interface CalendarIconLayerProps {
  days: CalendarDay[];
  renewals: Map<string, Subscription[]>;
  today: string;
  rows: number;
  onOpen: (id: number) => void;
  onMove?: (id: number, dateISO: string) => void;
  absolute?: boolean;
}

interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

interface DragState {
  subscription: Subscription;
  x: number;
  y: number;
  active: boolean;
}

export function CalendarIconLayer({
  days,
  renewals,
  today,
  rows,
  onOpen,
  onMove,
  absolute = false,
}: CalendarIconLayerProps) {
  const colors = useWebColors();
  const styles = createStyles(colors);
  const rootRef = useRef<ComponentRef<typeof View>>(null);
  const rectRef = useRef<Rect>({ x: 0, y: 0, width: 0, height: 0 });
  const [width, setWidth] = useState(0);
  const [drag, setDrag] = useState<DragState | null>(null);

  function measureRoot(callback?: (rect: Rect) => void) {
    rootRef.current?.measureInWindow((x, y, measuredWidth, measuredHeight) => {
      const rect = { x, y, width: measuredWidth, height: measuredHeight };
      rectRef.current = rect;
      setWidth(measuredWidth);
      callback?.(rect);
    });
  }

  function handleLayout(event: LayoutChangeEvent) {
    const nextWidth = event.nativeEvent.layout.width;
    if (nextWidth > 0) setWidth(nextWidth);
    measureRoot();
  }

  function startDrag(subscription: Subscription, x: number, y: number) {
    measureRoot();
    setDrag({ subscription, x, y, active: false });
  }

  function moveDrag(x: number, y: number) {
    setDrag((previous) => (previous ? { ...previous, x, y, active: true } : previous));
  }

  function clearDrag() {
    setDrag(null);
  }

  function endDrag(id: number, x: number, y: number) {
    const rect = rectRef.current;
    setDrag(null);
    if (!onMove || rect.width <= 0) return;
    const column = Math.floor((x - rect.x) / (rect.width / 7));
    const row = Math.floor((y - rect.y) / CELL_HEIGHT);
    if (column < 0 || column > 6 || row < 0 || row >= rows) return;
    const target = days[row * 7 + column];
    if (target) onMove(id, target.iso);
  }

  const cellWidth = width > 0 ? width / 7 : 0;
  const cells = width > 0
    ? days.flatMap((day, index) => {
        if (!day.inMonth) return [];
        const list = renewals.get(day.iso) ?? [];
        const primary = list[0];
        if (!primary) return [];
        const row = Math.floor(index / 7);
        const column = index % 7;
        return [
          {
            key: day.iso,
            day,
            primary,
            count: list.length,
            left: column * cellWidth + (cellWidth - ICON_SIZE) / 2,
            top: row * CELL_HEIGHT + (CELL_HEIGHT - ICON_SIZE) / 2,
          },
        ];
      })
    : [];

  return (
    <View
      ref={rootRef}
      onLayout={handleLayout}
      pointerEvents="box-none"
      style={[styles.root, { height: rows * CELL_HEIGHT }, absolute && styles.absolute]}
    >
      {cells.map((cell) => (
        <DraggableRenewal
          key={cell.key}
          day={cell.day}
          subscription={cell.primary}
          count={cell.count}
          today={today}
          left={cell.left}
          top={cell.top}
          dragging={drag?.subscription.id === cell.primary.id && drag.active}
          colors={colors}
          onStart={startDrag}
          onMove={moveDrag}
          onEnd={endDrag}
          onCancel={clearDrag}
          onOpen={onOpen}
        />
      ))}

      {drag?.active ? (
        <View
          pointerEvents="none"
          style={[
            styles.ghost,
            {
              left: drag.x - rectRef.current.x - ICON_SIZE / 2,
              top: drag.y - rectRef.current.y - ICON_SIZE / 2,
            },
          ]}
        >
          <BrandIcon
            name={drag.subscription.name}
            brandId={drag.subscription.brandId}
            brandImage={drag.subscription.brandImage}
            brandColor={drag.subscription.brandColor}
            category={drag.subscription.category}
            size={32}
          />
        </View>
      ) : null}
    </View>
  );
}

function DraggableRenewal({
  day,
  subscription,
  count,
  today,
  left,
  top,
  dragging,
  colors,
  onStart,
  onMove,
  onEnd,
  onCancel,
  onOpen,
}: {
  day: CalendarDay;
  subscription: Subscription;
  count: number;
  today: string;
  left: number;
  top: number;
  dragging: boolean;
  colors: ThemeColors;
  onStart: (subscription: Subscription, x: number, y: number) => void;
  onMove: (x: number, y: number) => void;
  onEnd: (id: number, x: number, y: number) => void;
  onCancel: () => void;
  onOpen: (id: number) => void;
}) {
  const styles = createStyles(colors);
  const moved = useRef(false);
  const latest = useRef({
    day,
    subscription,
    today,
    onStart,
    onMove,
    onEnd,
    onCancel,
    onOpen,
  });
  latest.current = { day, subscription, today, onStart, onMove, onEnd, onCancel, onOpen };

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onStartShouldSetPanResponderCapture: () => true,
      onMoveShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponderCapture: () => true,
      onPanResponderGrant: (event) => {
        moved.current = false;
        latest.current.onStart(
          latest.current.subscription,
          event.nativeEvent.pageX,
          event.nativeEvent.pageY,
        );
      },
      onPanResponderMove: (event, gesture) => {
        if (Math.abs(gesture.dx) + Math.abs(gesture.dy) > 6) moved.current = true;
        if (moved.current) {
          latest.current.onMove(event.nativeEvent.pageX, event.nativeEvent.pageY);
        }
      },
      onPanResponderRelease: (event) => {
        if (moved.current) {
          latest.current.onEnd(
            latest.current.subscription.id,
            event.nativeEvent.pageX,
            event.nativeEvent.pageY,
          );
        } else {
          latest.current.onCancel();
          latest.current.onOpen(latest.current.subscription.id);
        }
      },
      onPanResponderTerminate: () => {
        latest.current.onCancel();
      },
      onPanResponderTerminationRequest: () => false,
    }),
  ).current;

  const isPast = day.iso < today;
  const badgeBackground = day.isToday
    ? colors.ink
    : isPast
      ? colors.successSoft
      : colors.surface;
  const badgeColor = day.isToday ? colors.onAccent : isPast ? colors.success : colors.ink;

  return (
    <View
      {...responder.panHandlers}
      accessible
      accessibilityRole="button"
      accessibilityLabel={`Move ${subscription.name} renewal`}
      style={[styles.iconCell, { left, top, opacity: dragging ? 0.25 : 1 }]}
    >
      <BrandIcon
        name={subscription.name}
        brandId={subscription.brandId}
        brandImage={subscription.brandImage}
        brandColor={subscription.brandColor}
        category={subscription.category}
        size={32}
      />
      {count > 1 ? (
        <View style={styles.countPill}>
          <Text style={styles.countText}>{count}</Text>
        </View>
      ) : null}
      <View style={[styles.dayBadge, { backgroundColor: badgeBackground }]}>
        {isPast && !day.isToday ? (
          <Ionicons name="checkmark" size={8} color={colors.success} />
        ) : null}
        <Text style={[styles.dayBadgeText, { color: badgeColor }]}>{day.day}</Text>
      </View>
    </View>
  );
}

function createStyles(colors: ThemeColors) {
  return StyleSheet.create({
    root: {
      width: '100%',
      position: 'relative',
      overflow: 'visible',
    },
    absolute: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
    },
    iconCell: {
      position: 'absolute',
      width: ICON_SIZE,
      height: ICON_SIZE,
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
      borderWidth: 1,
      borderColor: colors.hairline,
      shadowColor: '#000000',
      shadowOpacity: 0.12,
      shadowRadius: 2,
      shadowOffset: { width: 0, height: 1 },
      elevation: 1,
    },
    dayBadgeText: { fontSize: 9, fontWeight: '700' },
    ghost: {
      position: 'absolute',
      width: ICON_SIZE,
      height: ICON_SIZE,
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 20,
      transform: [{ scale: 1.15 }],
      shadowColor: '#000000',
      shadowOpacity: 0.22,
      shadowRadius: 8,
      shadowOffset: { width: 0, height: 4 },
      elevation: 6,
    },
  });
}
