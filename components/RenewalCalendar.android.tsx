import {
  Box,
  Column,
  Icon,
  IconButton,
  RNHostView,
  Row,
  Shape,
  Surface,
  Text,
} from '@expo/ui/jetpack-compose';
import {
  align,
  alpha,
  animated,
  background,
  border,
  clip,
  clickable,
  fillMaxWidth,
  graphicsLayer,
  height,
  offset,
  padding,
  Shapes,
  size,
  tween,
  weight,
  width,
  zIndex,
} from '@expo/ui/jetpack-compose/modifiers';
import CheckIcon from '@expo/material-symbols/check.xml';
import ChevronLeftIcon from '@expo/material-symbols/chevron_left.xml';
import ChevronRightIcon from '@expo/material-symbols/chevron_right.xml';
import { useEffect, useState } from 'react';
import { BrandIcon } from '@/components/BrandIcon';
import { useAndroidPalette, type AndroidPalette } from '@/components/native/android';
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
  const palette = useAndroidPalette();
  const title = monthTitle(cursor);
  const days = buildMonthGrid(cursor, today);
  const renewals = renewalsInMonth(subscriptions, cursor);
  const weeks: CalendarDay[][] = [];
  for (let index = 0; index < days.length; index += 7) {
    weeks.push(days.slice(index, index + 7));
  }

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
    <Column modifiers={[fillMaxWidth()]}>
      <Row
        horizontalArrangement="spaceBetween"
        modifiers={[
          fillMaxWidth(),
          padding(22, 0, 22, 0),
          offset(0, 7),
          zIndex(2),
        ]}
      >
        {RINGS.map((ring) => (
          <Box
            key={ring}
            modifiers={[
              width(4),
              height(15),
              clip(Shapes.RoundedCorner(2)),
              background(palette.muted),
              alpha(0.5),
            ]}
          />
        ))}
      </Row>

      <Surface
        color={palette.surface}
        shape={Shape.RoundedCorner({ cornerRadii: { topStart: 28, topEnd: 28, bottomStart: 28, bottomEnd: 28 } })}
        border={{ width: 1, color: palette.hairline }}
        shadowElevation={3}
        modifiers={[fillMaxWidth()]}
      >
        <Column modifiers={[padding(14, 20, 14, 14)]}>
          <Row
            verticalAlignment="center"
            modifiers={[fillMaxWidth(), padding(6, 0, 6, 14)]}
          >
            <Row
              verticalAlignment="center"
              horizontalArrangement={{ spacedBy: 6 }}
              modifiers={[weight(1)]}
            >
              <Text
                color={palette.ink}
                style={{ fontSize: 19, fontWeight: '700', letterSpacing: -0.4 }}
              >
                {title.month}
              </Text>
              <Text color={palette.muted} style={{ fontSize: 18, fontWeight: '500' }}>
                {title.year}
              </Text>
            </Row>
            <Row verticalAlignment="center" horizontalArrangement={{ spacedBy: 4 }}>
              <IconButton onClick={() => changeMonth(-1)}>
                <Icon source={ChevronLeftIcon} size={20} tint={palette.muted} contentDescription="Previous month" />
              </IconButton>
              <IconButton onClick={() => changeMonth(1)}>
                <Icon source={ChevronRightIcon} size={20} tint={palette.muted} contentDescription="Next month" />
              </IconButton>
            </Row>
          </Row>

          <Row modifiers={[fillMaxWidth()]}>
            {WEEKDAYS.map((weekday) => (
              <Text
                key={weekday}
                color={palette.muted}
                style={{ fontSize: 11, fontWeight: '500', textAlign: 'center' }}
                modifiers={[weight(1)]}
              >
                {weekday}
              </Text>
            ))}
          </Row>

          <Column
            modifiers={[
              fillMaxWidth(),
              graphicsLayer({
                rotationY: animated(flipAngle, tween({ durationMillis: 220 })),
                cameraDistance: 12,
              }),
            ]}
          >
            {weeks.map((week) => (
              <Row key={week[0].iso} modifiers={[fillMaxWidth()]}>
                {week.map((day) => (
                  <CalendarCell
                    key={day.iso}
                    day={day}
                    renewals={day.inMonth ? (renewals.get(day.iso) ?? []) : []}
                    today={today}
                    palette={palette}
                    onOpen={onOpen}
                  />
                ))}
              </Row>
            ))}
          </Column>
        </Column>
      </Surface>
    </Column>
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
  palette: AndroidPalette;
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
      <Box
        contentAlignment="center"
        modifiers={[weight(1), height(54), clickable(() => onOpen(primary.id))]}
      >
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
        <Row
          verticalAlignment="center"
          horizontalArrangement={{ spacedBy: 1 }}
          modifiers={[
            align('bottomEnd'),
            padding(4, 1, 4, 1),
            clip(Shapes.RoundedCorner(8)),
            background(badgeBackground),
            border(1, day.isToday ? palette.ink : isPast ? palette.successSoft : palette.hairline),
          ]}
        >
          {isPast && !day.isToday ? (
            <Icon source={CheckIcon} size={8} tint={palette.success} contentDescription="" />
          ) : null}
          <Text color={badgeColor} style={{ fontSize: 9, fontWeight: '700' }}>
            {String(day.day)}
          </Text>
        </Row>
        {renewals.length > 1 ? (
          <Text
            color={palette.onAccent}
            style={{ fontSize: 8, fontWeight: '700' }}
            modifiers={[
              align('topEnd'),
              padding(4, 1, 4, 1),
              clip(Shapes.RoundedCorner(8)),
              background(palette.ink),
              border(1, palette.surface),
            ]}
          >
            {String(renewals.length)}
          </Text>
        ) : null}
      </Box>
    );
  }

  return (
    <Box contentAlignment="center" modifiers={[weight(1), height(54)]}>
      {day.isToday && day.inMonth ? (
        <Box
          contentAlignment="center"
          modifiers={[size(36, 36), clip(Shapes.Circle), background(palette.ink)]}
        >
          <Text color={palette.onAccent} style={{ fontSize: 14, fontWeight: '700' }}>
            {String(day.day)}
          </Text>
        </Box>
      ) : (
        <Text
          color={day.inMonth ? palette.ink : palette.muted}
          style={{
            fontSize: 14,
            fontWeight: day.inMonth ? '500' : '400',
          }}
          modifiers={[alpha(day.inMonth ? 1 : 0.4)]}
        >
          {String(day.day)}
        </Text>
      )}
    </Box>
  );
}
