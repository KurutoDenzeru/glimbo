import {
  HStack,
  Image,
  RNHostView,
  Spacer,
  Text,
  VStack,
  ZStack,
} from '@expo/ui/swift-ui';
import {
  Animation,
  animation,
  background,
  font,
  foregroundStyle,
  frame,
  offset,
  opacity,
  onTapGesture,
  padding,
  rotation3DEffect,
  shadow,
  shapes,
  strokeBorder,
  zIndex,
} from '@expo/ui/swift-ui/modifiers';
import { Fragment, useEffect, useState } from 'react';
import { BrandIcon } from '@/components/BrandIcon';
import { useIosPalette, type IosPalette } from '@/components/native/ios';
import type { Subscription } from '@/db/schema';
import {
  buildMonthGrid,
  monthTitle,
  renewalsInMonth,
  shiftMonth,
  type CalendarDay,
  type MonthCursor,
} from '@/lib/calendar-view';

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
  const palette = useIosPalette();
  const title = monthTitle(cursor);
  const days = buildMonthGrid(cursor, today);
  const renewals = renewalsInMonth(subscriptions, cursor);
  const columns = WEEKDAYS.map((_, columnIndex) =>
    days.filter((_, index) => index % 7 === columnIndex),
  );

  const [flipAngle, setFlipAngle] = useState(0);
  const [phase, setPhase] = useState<'idle' | 'out' | 'in'>('idle');
  const [pending, setPending] = useState<MonthCursor | null>(null);
  const [direction, setDirection] = useState(1);

  useEffect(() => {
    if (phase === 'out' && pending) {
      const timer = setTimeout(() => {
        onChangeCursor(pending);
        setPending(null);
        setFlipAngle(direction > 0 ? 90 : -90);
        setPhase('in');
      }, 220);
      return () => clearTimeout(timer);
    }
    if (phase === 'in') {
      const timer = setTimeout(() => {
        setFlipAngle(0);
        setPhase('idle');
      }, 20);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [phase, pending, direction, onChangeCursor]);

  function changeMonth(delta: number) {
    if (phase !== 'idle') return;
    setDirection(delta);
    setPending(shiftMonth(cursor, delta));
    setFlipAngle(delta > 0 ? -90 : 90);
    setPhase('out');
  }

  return (
    <VStack spacing={0} modifiers={[frame({ maxWidth: 9999 })]}>
      <HStack
        spacing={0}
        modifiers={[
          padding({ horizontal: 22 }),
          zIndex(2),
          offset({ y: 7 }),
        ]}
      >
        {RINGS.map((ring, index) => (
          <Fragment key={ring}>
            {index > 0 ? <Spacer /> : null}
            <VStack
              spacing={0}
              modifiers={[
                frame({ width: 4, height: 15 }),
                background(palette.muted, shapes.capsule()),
                opacity(0.5),
                shadow({ radius: 1, x: 0, y: 1, color: '#00000030' }),
              ]}
            >
              {null}
            </VStack>
          </Fragment>
        ))}
      </HStack>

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
          modifiers={[
            frame({ maxWidth: 9999 }),
            padding({ horizontal: 6, bottom: 14 }),
          ]}
        >
          <HStack spacing={6} alignment="firstTextBaseline">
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
            <Image
              systemName="chevron.left"
              size={18}
              color={palette.muted}
              onPress={() => changeMonth(-1)}
              modifiers={[frame({ width: 30, height: 30 })]}
            />
            <Image
              systemName="chevron.right"
              size={18}
              color={palette.muted}
              onPress={() => changeMonth(1)}
              modifiers={[frame({ width: 30, height: 30 })]}
            />
          </HStack>
        </HStack>

        <HStack
          spacing={0}
          modifiers={[
            frame({ maxWidth: 9999 }),
            rotation3DEffect({
              angle: flipAngle,
              axis: { x: 0, y: 1, z: 0 },
              perspective: 0.7,
            }),
            animation(Animation.easeInOut({ duration: 0.22 }), flipAngle),
          ]}
        >
          {columns.map((column, columnIndex) => (
            <VStack
              key={WEEKDAYS[columnIndex]}
              spacing={0}
              modifiers={[frame({ maxWidth: 9999 })]}
            >
              <Text
                modifiers={[
                  font({ size: 11, weight: 'medium' }),
                  foregroundStyle(palette.muted),
                  frame({ maxWidth: 9999 }),
                  padding({ bottom: 4 }),
                ]}
              >
                {WEEKDAYS[columnIndex]}
              </Text>
              {column.map((day) => (
                <CalendarCell
                  key={day.iso}
                  day={day}
                  renewals={day.inMonth ? (renewals.get(day.iso) ?? []) : []}
                  today={today}
                  palette={palette}
                  onOpen={onOpen}
                />
              ))}
            </VStack>
          ))}
        </HStack>
      </VStack>
    </VStack>
  );
}

function CalendarCell({
  day,
  renewals,
  today,
  palette,
  onOpen,
}: {
  day: CalendarDay;
  renewals: Subscription[];
  today: string;
  palette: IosPalette;
  onOpen: (id: number) => void;
}) {
  const primary = renewals[0];
  const isPast = day.iso < today;

  if (primary) {
    const badgeBackground = day.isToday
      ? palette.ink
      : isPast
        ? palette.successSoft
        : palette.surface;
    const badgeColor = day.isToday
      ? palette.onAccent
      : isPast
        ? palette.success
        : palette.ink;

    return (
      <VStack
        spacing={0}
        modifiers={[
          frame({ maxWidth: 9999 }),
          frame({ height: 54 }),
          onTapGesture(() => onOpen(primary.id)),
        ]}
      >
        <ZStack alignment="center" modifiers={[frame({ width: 44, height: 44 })]}>
          <RNHostView matchContents>
            <BrandIcon
              name={primary.name}
              brandId={primary.brandId}
              brandImage={primary.brandImage}
              brandColor={primary.brandColor}
              category={primary.category}
              size={32}
            />
          </RNHostView>
          <HStack
            spacing={1}
            modifiers={[
              padding({ horizontal: 4, vertical: 1 }),
              background(badgeBackground, shapes.capsule()),
              shadow({ radius: 2, x: 0, y: 1, color: '#00000024' }),
              offset({ x: 11, y: 12 }),
            ]}
          >
            {isPast && !day.isToday ? (
              <Image systemName="checkmark" size={8} color={palette.success} />
            ) : null}
            <Text modifiers={[font({ size: 9, weight: 'bold' }), foregroundStyle(badgeColor)]}>
              {String(day.day)}
            </Text>
          </HStack>
          {renewals.length > 1 ? (
            <Text
              modifiers={[
                font({ size: 8, weight: 'bold' }),
                foregroundStyle(palette.onAccent),
                padding({ horizontal: 4, vertical: 1 }),
                background(palette.ink, shapes.capsule()),
                shadow({ radius: 2, x: 0, y: 1, color: '#00000024' }),
                offset({ x: 12, y: -12 }),
              ]}
            >
              {String(renewals.length)}
            </Text>
          ) : null}
        </ZStack>
      </VStack>
    );
  }

  return (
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
}
