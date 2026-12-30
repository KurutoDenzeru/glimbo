import {
  Button,
  HStack,
  Image,
  Popover,
  RNHostView,
  Spacer,
  VStack,
  ZStack,
} from '@expo/ui/swift-ui';
import { AppText as Text } from '@/components/native/AppText.ios';
import {
  Animation,
  animation,
  background,
  buttonBorderShape,
  buttonStyle,
  clipped,
  controlSize,
  fixedSize,
  font,
  foregroundStyle,
  frame,
  glassEffect,
  offset,
  onGeometryChange,
  onTapGesture,
  opacity,
  overlay,
  padding,
  shadow,
  shapes,
  strokeBorder,
  zIndex,
} from '@expo/ui/swift-ui/modifiers';
import { Fragment, useEffect, useRef, useState } from 'react';
import { BrandIcon } from '@/components/BrandIcon';
import { CalendarIconLayer } from '@/components/CalendarIconLayer';
import { useIosPalette, type IosPalette } from '@/components/native/ios';
import { useApp } from '@/lib/app-context';
import {
  CALENDAR_FLAP_MAX,
  CALENDAR_FLAP_RATIO,
  CALENDAR_FLIP_MS,
  CALENDAR_RING_COUNT,
} from '@/lib/calendar-flip';
import { tapHaptic } from '@/lib/haptics';
import type { Subscription } from '@/db/schema';
import {
  buildMonthGrid,
  monthOf,
  monthTitle,
  renewalsInMonth,
  shiftMonth,
  weekdayLabels,
  type CalendarDay,
  type MonthCursor,
} from '@/lib/calendar-view';
import { parseISODate } from '@/lib/billing';
import { formatMoney } from '@/lib/money';

const RINGS = Array.from({ length: CALENDAR_RING_COUNT }, (_, index) => index);


interface RenewalCalendarProps {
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
  const palette = useIosPalette();
  const { settings } = useApp();
  const [page, setPage] = useState<MonthCursor>(cursor);
  const [phase, setPhase] = useState<Phase>('idle');
  const [target, setTarget] = useState<MonthCursor | null>(null);
  const [peel, setPeel] = useState(0);
  const [pageHeight, setPageHeight] = useState(0);
  const busy = useRef(false);
  const timers = useRef<number[]>([]);

  useEffect(() => () => {
    timers.current.forEach(clearTimeout);
  }, []);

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
    timers.current.forEach(clearTimeout);
    timers.current = [];
    const forward = delta > 0;
    const schedule = (fn: () => void, delay: number) => {
      timers.current.push(setTimeout(fn, delay));
    };

    setTarget(next);
    setPeel(0);
    setPhase(forward ? 'forward' : 'backward');
    schedule(() => setPeel(1), 20);
    schedule(() => {
      busy.current = false;
      setPage(next);
      onChangeCursor(next);
      setTarget(null);
      setPhase('idle');
      setPeel(0);
      tapHaptic();
    }, CALENDAR_FLIP_MS + 60);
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
  const peelHeight = foldHeight * (forward ? 1 - peel : peel);
  const flapHeight =
    Math.min(CALENDAR_FLAP_MAX, foldHeight * CALENDAR_FLAP_RATIO) *
    Math.max(0, Math.sin(Math.PI * peel));
  const flapY = forward
    ? Math.max(0, peelHeight - flapHeight)
    : Math.max(0, foldHeight - peelHeight);

  return (
    <VStack spacing={0} modifiers={[frame({ maxWidth: 9999 })]}>
      <HStack
        spacing={0}
        modifiers={[padding({ horizontal: 20 }), zIndex(2), offset({ y: 6 })]}
      >
        {RINGS.map((ring, index) => (
          <Fragment key={ring}>
            {index > 0 ? <Spacer /> : null}
            <ZStack modifiers={[frame({ width: 12, height: 26 })]}>
              <VStack
                spacing={0}
                modifiers={[
                  frame({ width: 11, height: 11 }),
                  background('#B9BEC3', shapes.circle()),
                  strokeBorder({ content: '#7D8389', shape: 'circle' }),
                  offset({ y: 7 }),
                ]}
              >
                {null}
              </VStack>
              <VStack
                spacing={0}
                modifiers={[
                  frame({ width: 7, height: 21 }),
                  background('#C9CDD1', shapes.capsule()),
                  strokeBorder({ content: '#7D8389', shape: 'capsule' }),
                  shadow({ radius: 2, x: 0, y: 1, color: '#00000030' }),
                  offset({ y: -2 }),
                ]}
              >
                {null}
              </VStack>
              <VStack
                spacing={0}
                modifiers={[
                  frame({ width: 2, height: 15 }),
                  background('#FFFFFF', shapes.capsule()),
                  opacity(0.85),
                  offset({ x: -1, y: -4 }),
                ]}
              >
                {null}
              </VStack>
            </ZStack>
          </Fragment>
        ))}
      </HStack>

      <ZStack alignment="top" modifiers={[frame({ maxWidth: 9999 })]}>
        <VStack
          spacing={0}
          modifiers={[
            frame({ maxWidth: 9999 }),
            onGeometryChange((bounds) => setPageHeight(bounds.height)),
            ...(animating ? [overlay({ color: '#00000030' })] : []),
          ]}
        >
          <CalendarPage
            cursor={underCursor}
            subscriptions={subscriptions}
            today={today}
            palette={palette}
            onOpen={onOpen}
            onMove={onMove}
            onAddAtDate={onAddAtDate}
            onOpenDay={onOpenDay}
            onPrev={animating ? () => {} : () => changeMonth(-1)}
            onNext={animating ? () => {} : () => changeMonth(1)}
            onToday={animating ? () => {} : goToday}
            popoverEnabled={!animating}
          />
        </VStack>

        {animating ? (
          <VStack
            key={`turn-${phase}-${turningCursor.year}-${turningCursor.month}`}
            spacing={0}
            modifiers={[
              frame({ maxWidth: 9999 }),
              frame({ height: Math.max(0, peelHeight), alignment: forward ? 'top' : 'bottom' }),
              offset({ y: forward ? 0 : Math.max(0, foldHeight - peelHeight) }),
              clipped(true),
              background(palette.surface, shapes.roundedRectangle({ cornerRadius: 24 })),
              shadow({ radius: 14, x: 0, y: 8, color: '#00000030' }),
              zIndex(3),
              animation(Animation.easeInOut({ duration: CALENDAR_FLIP_MS / 1000 }), peel),
            ]}
          >
            <VStack
              spacing={0}
              modifiers={[
                frame({ maxWidth: 9999 }),
                fixedSize({ horizontal: false, vertical: true }),
              ]}
            >
              <CalendarPage
                cursor={turningCursor}
                subscriptions={subscriptions}
                today={today}
                palette={palette}
                onOpen={onOpen}
                onMove={onMove}
                onAddAtDate={onAddAtDate}
                onOpenDay={onOpenDay}
                onPrev={() => {}}
                onNext={() => {}}
                onToday={() => {}}
              />
            </VStack>
          </VStack>
        ) : null}
        {animating ? (
          <VStack
            spacing={0}
            modifiers={[
              frame({ maxWidth: 9999 }),
              frame({ height: Math.max(0, flapHeight) }),
              background(
                {
                  type: 'linearGradient',
                  colors: [
                    palette.surfaceAlt,
                    palette.surface,
                    palette.surfaceAlt,
                    palette.background,
                  ],
                  startPoint: { x: 0, y: 0 },
                  endPoint: { x: 0, y: 1 },
                },
                shapes.roundedRectangle({ cornerRadius: 22 }),
              ),
              shadow({ radius: 10, x: 0, y: 5, color: '#00000030' }),
              offset({ y: flapY }),
              zIndex(4),
              animation(Animation.easeInOut({ duration: CALENDAR_FLIP_MS / 1000 }), peel),
            ]}
          >
            {null}
          </VStack>
        ) : null}
        {animating ? (
          <VStack
            spacing={0}
            modifiers={[
              frame({ maxWidth: 9999 }),
              frame({ height: 6 }),
              background(palette.surface, shapes.capsule()),
              strokeBorder({ content: palette.hairline, shape: 'capsule' }),
              offset({
                y: Math.max(0, (forward ? peelHeight : foldHeight - peelHeight) - 3),
              }),
              zIndex(4),
              animation(Animation.easeInOut({ duration: CALENDAR_FLIP_MS / 1000 }), peel),
            ]}
          >
            {null}
          </VStack>
        ) : null}
      </ZStack>
    </VStack>
  );
}

function CalendarPage({
  cursor,
  subscriptions,
  today,
  palette,
  onOpen,
  onMove,
  onAddAtDate,
  onOpenDay,
  onPrev,
  onNext,
  onToday,
  popoverEnabled = false,
}: {
  cursor: MonthCursor;
  subscriptions: Subscription[];
  today: string;
  palette: IosPalette;
  onOpen: (id: number) => void;
  onMove?: (id: number, dateISO: string) => void;
  onAddAtDate?: (dateISO: string) => void;
  onOpenDay?: (dateISO: string) => void;
  onPrev: () => void;
  onNext: () => void;
  onToday: () => void;
  popoverEnabled?: boolean;
}) {
  const { settings } = useApp();
  const title = monthTitle(cursor);
  const days = buildMonthGrid(cursor, today, settings.weekStartsOn);
  const weekdays = weekdayLabels(settings.weekStartsOn);
  const renewals = renewalsInMonth(subscriptions, cursor);
  const [dayPopover, setDayPopover] = useState<{
    day: CalendarDay;
    rows: Subscription[];
  } | null>(null);

  useEffect(() => {
    setDayPopover(null);
  }, [cursor.year, cursor.month]);
  const columns = weekdays.map((_, columnIndex) =>
    days.filter((_, index) => index % 7 === columnIndex),
  );
  const rows = columns[0]?.length ?? 0;
  const currentMonth = monthOf(today);
  const isCurrentMonth = cursor.year === currentMonth.year && cursor.month === currentMonth.month;

  return (
    <VStack
      spacing={0}
      modifiers={[
        frame({ maxWidth: 9999 }),
        padding({ horizontal: 14, top: 20, bottom: 14 }),
        background(palette.surface, shapes.roundedRectangle({ cornerRadius: 28 })),
        strokeBorder({
          content: palette.hairline,
          shape: 'roundedRectangle',
          cornerRadius: 28,
        }),
        shadow({ radius: 18, x: 0, y: 8, color: '#00000012' }),
      ]}
    >
      <HStack
        spacing={0}
        modifiers={[frame({ maxWidth: 9999 }), padding({ horizontal: 6, bottom: 14 })]}
      >
        <HStack
          spacing={6}
          alignment="firstTextBaseline"
          modifiers={[onTapGesture(onToday)]}
        >
          <Text
            modifiers={[
              font({ size: 19, weight: 'bold', design: 'rounded' }),
              foregroundStyle(palette.ink),
            ]}
          >
            {title.month}
          </Text>
          <Text modifiers={[font({ size: 18, weight: 'medium' }), foregroundStyle(palette.muted)]}>
            {title.year}
          </Text>
        </HStack>
        <Spacer />
        <HStack spacing={4}>
          {!isCurrentMonth ? (
            <Button
              label="Today"
              onPress={onToday}
              modifiers={[
                buttonStyle('glass'),
                controlSize('small'),
                buttonBorderShape('capsule'),
              ]}
            />
          ) : null}
          <Button
            onPress={onPrev}
            modifiers={[
              buttonStyle('plain'),
              frame({ width: 32, height: 32 }),
              glassEffect({ glass: { variant: 'regular', interactive: true }, shape: 'circle' }),
            ]}
          >
            <Image systemName="chevron.backward" size={16} color={palette.muted} />
          </Button>
          <Button
            onPress={onNext}
            modifiers={[
              buttonStyle('plain'),
              frame({ width: 32, height: 32 }),
              glassEffect({ glass: { variant: 'regular', interactive: true }, shape: 'circle' }),
            ]}
          >
            <Image systemName="chevron.forward" size={16} color={palette.muted} />
          </Button>
        </HStack>
      </HStack>

      <HStack spacing={0} modifiers={[frame({ maxWidth: 9999 })]}>
        {weekdays.map((weekday) => (
          <Text
            key={weekday}
            modifiers={[
              font({ size: 11, weight: 'medium' }),
              foregroundStyle(palette.muted),
              frame({ maxWidth: 9999 }),
              padding({ bottom: 4 }),
            ]}
          >
            {weekday}
          </Text>
        ))}
      </HStack>

      <ZStack alignment="center" modifiers={[frame({ maxWidth: 9999 })]}>
        <HStack spacing={0} modifiers={[frame({ maxWidth: 9999 })]}>
          {columns.map((column, columnIndex) => (
            <VStack
              key={weekdays[columnIndex]}
              spacing={0}
              modifiers={[frame({ maxWidth: 9999 })]}
            >
              {column.map((day) => (
                <CalendarCell
                  key={day.iso}
                  day={day}
                  palette={palette}
                  rows={renewals.get(day.iso) ?? []}
                  popoverOpen={popoverEnabled && dayPopover?.day.iso === day.iso}
                  onPopoverChange={(open) =>
                    setDayPopover(open ? { day, rows: renewals.get(day.iso) ?? [] } : null)
                  }
                  onOpen={onOpen}
                  onAddAtDate={onAddAtDate}
                />
              ))}
            </VStack>
          ))}
        </HStack>

        <RNHostView matchContents={{ vertical: true }}>
          <CalendarIconLayer
            days={days}
            renewals={renewals}
            today={today}
            rows={rows}
            onOpen={onOpen}
            onMove={onMove}
            onAddAtDate={onAddAtDate}
            onOpenDay={onOpenDay}
            onShowDayExternal={
              popoverEnabled
                ? (day, dayRows) => setDayPopover({ day, rows: dayRows })
                : undefined
            }
            onDismissDayPopover={() => setDayPopover(null)}
            disableDayPopover={!popoverEnabled}
            monthKey={`${cursor.year}-${cursor.month}`}
          />
        </RNHostView>
      </ZStack>
    </VStack>
  );
}

function CalendarCell({
  day,
  palette,
  rows,
  popoverOpen,
  onPopoverChange,
  onOpen,
  onAddAtDate,
}: {
  day: CalendarDay;
  palette: IosPalette;
  rows: Subscription[];
  popoverOpen: boolean;
  onPopoverChange: (open: boolean) => void;
  onOpen: (id: number) => void;
  onAddAtDate?: (dateISO: string) => void;
}) {
  const cell = (
    <VStack spacing={0} modifiers={[frame({ maxWidth: 9999 }), frame({ height: 54 })]}>
      {day.isToday && day.inMonth ? (
        <Text
          modifiers={[
            font({ size: 14, weight: 'bold' }),
            foregroundStyle(palette.onAccent),
            frame({ width: 36, height: 36 }),
            background(palette.ink, shapes.circle()),
          ]}
        >
          {String(day.day)}
        </Text>
      ) : (
        <Text
          modifiers={[
            font({ size: 14, weight: day.inMonth ? 'medium' : 'regular' }),
            foregroundStyle(day.inMonth ? palette.ink : palette.muted),
            opacity(day.inMonth ? 1 : 0.4),
          ]}
        >
          {String(day.day)}
        </Text>
      )}
    </VStack>
  );

  if (rows.length === 0) return cell;

  return (
    <Popover
      isPresented={popoverOpen}
      onIsPresentedChange={onPopoverChange}
      attachmentAnchor="top"
      arrowEdge="bottom"
    >
      <Popover.Trigger>{cell}</Popover.Trigger>
      <Popover.Content>
        <DayPopover
          day={day}
          rows={rows}
          palette={palette}
          onOpen={onOpen}
          onAddAtDate={onAddAtDate}
          onClose={() => onPopoverChange(false)}
        />
      </Popover.Content>
    </Popover>
  );
}

function DayPopover({
  day,
  rows,
  palette,
  onOpen,
  onAddAtDate,
  onClose,
}: {
  day: CalendarDay;
  rows: Subscription[];
  palette: IosPalette;
  onOpen: (id: number) => void;
  onAddAtDate?: (dateISO: string) => void;
  onClose: () => void;
}) {
  const label = parseISODate(day.iso).toLocaleDateString('en-US', {
    month: 'long',
    day: 'numeric',
  });
  const total = rows.reduce((sum, row) => sum + row.amountCents, 0);
  return (
    <VStack
      spacing={8}
      alignment="leading"
      modifiers={[frame({ width: 280 }), padding({ all: 14 })]}
    >
      <HStack spacing={8} modifiers={[frame({ maxWidth: 9999 })]}>
        <Text
          modifiers={[
            font({ size: 17, weight: 'bold', design: 'rounded' }),
            foregroundStyle(palette.ink),
          ]}
        >
          {label}
        </Text>
        <Spacer />
        <Text
          modifiers={[
            font({ size: 17, weight: 'semibold', design: 'rounded' }),
            foregroundStyle(palette.ink),
          ]}
        >
          {formatMoney(total, rows[0]?.currency ?? 'USD')}
        </Text>
      </HStack>
      {rows.map((row) => (
        <Button
          key={row.id}
          onPress={() => {
            onClose();
            onOpen(row.id);
          }}
          modifiers={[buttonStyle('plain'), frame({ maxWidth: 9999 })]}
        >
          <HStack spacing={10} modifiers={[frame({ maxWidth: 9999 })]}>
            <RNHostView matchContents>
              <BrandIcon
                name={row.name}
                brandId={row.brandId}
                brandImage={row.brandImage}
                brandColor={row.brandColor}
                category={row.category}
                size={30}
              />
            </RNHostView>
            <Text
              modifiers={[
                font({ size: 15, weight: 'medium' }),
                foregroundStyle(palette.ink),
              ]}
            >
              {row.name}
            </Text>
            <Spacer />
            <Text
              modifiers={[
                font({ size: 14, weight: 'medium' }),
                foregroundStyle(palette.muted),
              ]}
            >
              {formatMoney(row.amountCents, row.currency)}
            </Text>
          </HStack>
        </Button>
      ))}
      {onAddAtDate ? (
        <Button
          onPress={() => {
            onClose();
            onAddAtDate(day.iso);
          }}
          modifiers={[buttonStyle('plain'), frame({ maxWidth: 9999 })]}
        >
          <HStack spacing={6} modifiers={[frame({ maxWidth: 9999 })]}>
            <Image systemName="plus.circle.fill" size={17} color={palette.accent} />
            <Text
              modifiers={[
                font({ size: 15, weight: 'semibold' }),
                foregroundStyle(palette.accent),
              ]}
            >
              Add subscription
            </Text>
          </HStack>
        </Button>
      ) : null}
    </VStack>
  );
}
