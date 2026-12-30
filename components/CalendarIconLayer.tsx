import { Ionicons } from '@expo/vector-icons';
import { useEffect, useRef, useState, type ComponentRef } from 'react';
import {
  Modal,
  PanResponder,
  Pressable,
  StyleSheet,
  Text,
  View,
  useWindowDimensions,
  type LayoutChangeEvent,
} from 'react-native';
import { BrandIcon } from '@/components/BrandIcon';
import type { Subscription } from '@/db/schema';
import { parseISODate } from '@/lib/billing';
import type { CalendarDay } from '@/lib/calendar-view';
import { formatMoney } from '@/lib/money';
import { useWebColors } from '@/lib/web-theme';
import { radius, type ThemeColors } from '@/lib/theme';

const CELL_HEIGHT = 54;
const ICON_SIZE = 44;
const STICKER_SIZE = 30;
const LONG_PRESS_MS = 420;

interface CalendarIconLayerProps {
  days: CalendarDay[];
  renewals: Map<string, Subscription[]>;
  today: string;
  rows: number;
  onOpen: (id: number) => void;
  onMove?: (id: number, dateISO: string) => void;
  onAddAtDate?: (dateISO: string) => void;
  onOpenDay?: (dateISO: string) => void;
  onShowDayExternal?: (day: CalendarDay, rows: Subscription[]) => void;
  onDismissDayPopover?: () => void;
  disableDayPopover?: boolean;
  monthKey?: string;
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

interface DayPopoverState {
  day: CalendarDay;
  rows: Subscription[];
  left: number;
  top: number;
  above: boolean;
  stemX: number;
  cardHeight: number;
}

export function CalendarIconLayer({
  days,
  renewals,
  today,
  rows,
  onOpen,
  onMove,
  onAddAtDate,
  onOpenDay,
  onShowDayExternal,
  onDismissDayPopover,
  disableDayPopover = false,
  monthKey,
  absolute = false,
}: CalendarIconLayerProps) {
  const colors = useWebColors();
  const { width: windowWidth, height: windowHeight } = useWindowDimensions();
  const styles = createStyles(colors);
  const rootRef = useRef<ComponentRef<typeof View>>(null);
  const rectRef = useRef<Rect>({ x: 0, y: 0, width: 0, height: 0 });
  const touchRef = useRef({ x: 0, y: 0 });
  const [width, setWidth] = useState(0);
  const [drag, setDrag] = useState<DragState | null>(null);
  const [popover, setPopover] = useState<DayPopoverState | null>(null);

  useEffect(() => {
    setPopover(null);
  }, [monthKey]);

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
    touchRef.current = { x, y };
    setPopover(null);
    onDismissDayPopover?.();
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

  const iconSize =
    width > 0 ? Math.min(ICON_SIZE, Math.max(28, width / 7 - 8)) : ICON_SIZE;

  function showDay(day: CalendarDay, dayRows: Subscription[], left: number, top: number) {
    const rect = rectRef.current;
    const hasTouch = touchRef.current.x > 0 && touchRef.current.y > 0;
    const centerX = hasTouch ? touchRef.current.x : rect.x + left + iconSize / 2;
    const globalTop = hasTouch ? touchRef.current.y - iconSize / 2 : rect.y + top;
    const cardWidth = Math.min(300, Math.max(0, windowWidth - 16));
    const estimatedHeight = 58 + dayRows.length * 42 + 48;
    const above = globalTop > estimatedHeight + 16;
    const cardLeft = Math.max(8, Math.min(windowWidth - cardWidth - 8, centerX - cardWidth / 2));
    const minTop = 56;
    const maxTop = Math.max(minTop, windowHeight - estimatedHeight - 16);
    const cardTop = above
      ? Math.max(minTop, globalTop - estimatedHeight - 6)
      : Math.min(maxTop, globalTop + iconSize + 6);
    setPopover({
      day,
      rows: dayRows,
      left: cardLeft,
      top: cardTop,
      above,
      stemX: centerX - cardLeft,
      cardHeight: estimatedHeight,
    });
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
            rows: list,
            left: column * cellWidth + (cellWidth - iconSize) / 2,
            top: row * CELL_HEIGHT + (CELL_HEIGHT - iconSize) / 2,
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
          rows={cell.rows}
          iconSize={iconSize}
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
          onOpenDay={onOpenDay}
          onShowDay={(day, dayRows) => {
            if (onShowDayExternal) {
              onShowDayExternal(day, dayRows);
              return;
            }
            if (disableDayPopover) return;
            showDay(day, dayRows, cell.left, cell.top);
          }}
        />
      ))}

      {drag?.active ? (
        <View
          pointerEvents="none"
          style={[
            styles.ghost,
            {
              left: drag.x - rectRef.current.x - iconSize / 2,
              top: drag.y - rectRef.current.y - iconSize / 2,
              width: iconSize,
              height: iconSize,
            },
          ]}
        >
          <BrandIcon
            name={drag.subscription.name}
            brandId={drag.subscription.brandId}
            brandImage={drag.subscription.brandImage}
            brandColor={drag.subscription.brandColor}
            category={drag.subscription.category}
            size={Math.min(STICKER_SIZE, Math.max(22, iconSize - 8))}
          />
        </View>
      ) : null}

      <Modal
        transparent
        visible={popover !== null}
        animationType="none"
        statusBarTranslucent
        onRequestClose={() => setPopover(null)}
      >
        <View style={styles.modalRoot}>
          {popover ? (
            <>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel="Close day list"
                onPress={() => setPopover(null)}
                style={styles.modalBackdrop}
              />
              <View
                pointerEvents="none"
                style={[
                  styles.popoverStem,
                  {
                    top: popover.above
                      ? popover.top + popover.cardHeight - 7
                      : popover.top - 7,
                    left: Math.max(
                      16,
                      Math.min(
                        Math.min(300, Math.max(0, windowWidth - 16)) - 16,
                        popover.stemX,
                      ),
                    ) - 7,
                    backgroundColor: colors.surface,
                    borderColor: colors.hairline,
                  },
                ]}
              />
              <View
                accessibilityViewIsModal
                onAccessibilityEscape={() => setPopover(null)}
                style={[
                  styles.popover,
                  {
                    left: popover.left,
                    top: popover.top,
                    width: Math.min(300, Math.max(0, windowWidth - 16)),
                    backgroundColor: colors.surface,
                    borderColor: colors.hairline,
                  },
                ]}
              >
            <View style={styles.popoverHeader}>
              <Text style={styles.popoverDate}>
                {parseISODate(popover.day.iso).toLocaleDateString('en-US', {
                  month: 'long',
                  day: 'numeric',
                })}
              </Text>
              <Text style={styles.popoverTotal}>
                {formatMoney(
                  popover.rows.reduce((sum, row) => sum + row.amountCents, 0),
                  popover.rows[0]?.currency ?? 'USD',
                )}
              </Text>
            </View>
            <View style={styles.popoverDivider} />
            {popover.rows.map((row) => (
              <Pressable
                key={row.id}
                accessibilityRole="button"
                accessibilityLabel={`Open ${row.name}`}
                onPress={() => {
                  setPopover(null);
                  onOpen(row.id);
                }}
                style={({ pressed }) => [styles.popoverRow, pressed && { opacity: 0.65 }]}
              >
                <BrandIcon
                  name={row.name}
                  brandId={row.brandId}
                  brandImage={row.brandImage}
                  brandColor={row.brandColor}
                  category={row.category}
                  size={30}
                />
                <Text style={styles.popoverName} numberOfLines={1}>
                  {row.name}
                </Text>
                <Text style={styles.popoverPrice}>
                  {formatMoney(row.amountCents, row.currency)}
                </Text>
              </Pressable>
            ))}
            {onAddAtDate ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Add subscription on ${popover.day.iso}`}
                onPress={() => {
                  const iso = popover.day.iso;
                  setPopover(null);
                  onAddAtDate(iso);
                }}
                style={({ pressed }) => [styles.popoverAdd, pressed && { opacity: 0.65 }]}
              >
                <Ionicons name="add-circle" size={18} color={colors.accent} />
                <Text style={styles.popoverAddLabel}>Add subscription</Text>
              </Pressable>
            ) : null}
              </View>
            </>
          ) : null}
        </View>
      </Modal>
    </View>
  );
}

function DraggableRenewal({
  day,
  subscription,
  rows,
  iconSize,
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
  onOpenDay,
  onShowDay,
}: {
  day: CalendarDay;
  subscription: Subscription;
  rows: Subscription[];
  iconSize: number;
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
  onOpenDay?: (dateISO: string) => void;
  onShowDay: (day: CalendarDay, rows: Subscription[]) => void;
}) {
  const styles = createStyles(colors);
  const moved = useRef(false);
  const longPressed = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latest = useRef({
    day,
    subscription,
    rows,
    today,
    onStart,
    onMove,
    onEnd,
    onCancel,
    onOpen,
    onOpenDay,
    onShowDay,
  });
  latest.current = {
    day,
    subscription,
    rows,
    today,
    onStart,
    onMove,
    onEnd,
    onCancel,
    onOpen,
    onOpenDay,
    onShowDay,
  };

  useEffect(() => () => {
    clearTimeout(timer.current);
  }, []);

  const responder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onStartShouldSetPanResponderCapture: () => true,
      onMoveShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponderCapture: () => true,
      onPanResponderGrant: (event) => {
        moved.current = false;
        longPressed.current = false;
        clearTimeout(timer.current);
        timer.current = setTimeout(() => {
          if (!moved.current) {
            longPressed.current = true;
            latest.current.onCancel();
            latest.current.onShowDay(latest.current.day, latest.current.rows);
          }
        }, LONG_PRESS_MS);
        latest.current.onStart(
          latest.current.subscription,
          event.nativeEvent.pageX,
          event.nativeEvent.pageY,
        );
      },
      onPanResponderMove: (event, gesture) => {
        if (Math.abs(gesture.dx) + Math.abs(gesture.dy) > 6) {
          moved.current = true;
          clearTimeout(timer.current);
        }
        if (moved.current) {
          latest.current.onMove(event.nativeEvent.pageX, event.nativeEvent.pageY);
        }
      },
      onPanResponderRelease: (event) => {
        clearTimeout(timer.current);
        if (moved.current) {
          latest.current.onEnd(
            latest.current.subscription.id,
            event.nativeEvent.pageX,
            event.nativeEvent.pageY,
          );
        } else if (longPressed.current) {
          latest.current.onCancel();
        } else {
          latest.current.onCancel();
          if (latest.current.rows.length > 1) {
            latest.current.onShowDay(latest.current.day, latest.current.rows);
          } else if (latest.current.onOpenDay) {
            latest.current.onOpenDay(latest.current.day.iso);
          } else {
            latest.current.onOpen(latest.current.subscription.id);
          }
        }
      },
      onPanResponderTerminate: () => {
        clearTimeout(timer.current);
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
  const tilt = subscription.name.charCodeAt(0) % 2 === 0 ? '-7deg' : '7deg';
  const stickerSize = Math.min(STICKER_SIZE, Math.max(22, iconSize - 8));

  return (
    <View
      {...responder.panHandlers}
      accessible
      accessibilityRole="button"
      accessibilityLabel={`${subscription.name} on ${day.iso}`}
      accessibilityHint="Long press for all renewals on this day"
      style={[
        styles.iconCell,
        { left, top, width: iconSize, height: iconSize, opacity: dragging ? 0.25 : 1 },
      ]}
    >
      <View style={{ transform: [{ rotate: tilt }] }}>
        <BrandIcon
          name={subscription.name}
          brandId={subscription.brandId}
          brandImage={subscription.brandImage}
          brandColor={subscription.brandColor}
          category={subscription.category}
          size={stickerSize}
        />
      </View>
      {rows.length > 1 ? (
        <View style={styles.countPill}>
          <Text style={styles.countText}>+{rows.length - 1}</Text>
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
      top: 1,
      left: 1,
      minWidth: 16,
      height: 14,
      borderRadius: radius.full,
      paddingHorizontal: 3,
      backgroundColor: colors.ink,
      alignItems: 'center',
      justifyContent: 'center',
    },
    countText: { color: colors.onAccent, fontSize: 8, fontWeight: '700' },
    dayBadge: {
      position: 'absolute',
      bottom: 1,
      right: 1,
      minWidth: 17,
      height: 17,
      borderRadius: 5,
      paddingHorizontal: 3,
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      gap: 1,
      shadowColor: '#000000',
      shadowOpacity: 0.16,
      shadowRadius: 1.5,
      shadowOffset: { width: 0, height: 1 },
      elevation: 2,
    },
    dayBadgeText: { fontSize: 10, fontWeight: '700' },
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
    modalRoot: { flex: 1 },
    modalBackdrop: {
      position: 'absolute',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
    },
    popoverStem: {
      position: 'absolute',
      width: 14,
      height: 14,
      borderWidth: 1,
      transform: [{ rotate: '45deg' }],
      zIndex: 39,
    },
    popover: {
      position: 'absolute',
      zIndex: 40,
      borderWidth: 1,
      borderRadius: 18,
      paddingHorizontal: 16,
      paddingTop: 12,
      paddingBottom: 8,
      shadowColor: '#000000',
      shadowOpacity: 0.14,
      shadowRadius: 16,
      shadowOffset: { width: 0, height: 8 },
      elevation: 12,
    },
    popoverHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      gap: 8,
      paddingBottom: 10,
    },
    popoverDate: { color: colors.ink, fontSize: 17, fontWeight: '700', letterSpacing: -0.3 },
    popoverTotal: { color: colors.ink, fontSize: 18, fontWeight: '700' },
    popoverDivider: { height: StyleSheet.hairlineWidth, backgroundColor: colors.hairline },
    popoverRow: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 10,
      paddingVertical: 8,
    },
    popoverName: { flex: 1, color: colors.ink, fontSize: 15, fontWeight: '500' },
    popoverPrice: { color: colors.muted, fontSize: 15 },
    popoverAdd: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: 6,
      paddingVertical: 9,
      borderTopWidth: StyleSheet.hairlineWidth,
      borderTopColor: colors.hairline,
    },
    popoverAddLabel: { color: colors.accent, fontSize: 13, fontWeight: '600' },
  });
}
