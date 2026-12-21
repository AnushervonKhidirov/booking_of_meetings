import type { CSSProperties } from 'react';
import { SLOT_STEP_MINUTES, WORKDAY_START, type Booking } from '../domain/booking';
import { addMinutes, getWorkdayTimes, isPastTime, toMinutes } from '../domain/time';
import { isOverlapping } from '../domain/validateBooking';
import { BookingCard } from './BookingCard';

type Props = {
  date: string;
  bookings: Booking[];
  now: Date;
  onSelectSlot: (start: string, end: string) => void;
  onEdit: (booking: Booking) => void;
  onChanged: () => void;
};

type Slot = { start: string; end: string };

export function Timeline({ date, bookings, now, onSelectSlot, onEdit, onChanged }: Props) {
  // Общая сортировка нужна, чтобы порядок в DOM (и обход по Tab) совпадал с хронологическим.
  const items: (Slot | Booking)[] = [...getFreeSlots(bookings), ...bookings];
  items.sort((a, b) => a.start.localeCompare(b.start));

  return (
    <ol className="timeline" aria-label="Расписание дня">
      {items.map((item) => (
        <li key={item.start} className="timeline__item" style={getGridPosition(item)}>
          {'id' in item ? (
            <BookingCard
              booking={item}
              canEdit={!isPastTime(date, item.start, now)}
              onEdit={() => onEdit(item)}
              onChanged={onChanged}
            />
          ) : (
            <SlotButton
              slot={item}
              isPast={isPastTime(date, item.start, now)}
              onSelect={() => onSelectSlot(item.start, item.end)}
            />
          )}
        </li>
      ))}
    </ol>
  );
}

type SlotButtonProps = {
  slot: Slot;
  isPast: boolean;
  onSelect: () => void;
};

function SlotButton({ slot, isPast, onSelect }: SlotButtonProps) {
  return (
    <button type="button" className="slot" disabled={isPast} onClick={onSelect}>
      <span>
        {slot.start}–{slot.end}
      </span>
      <span>{isPast ? 'Прошло' : 'Забронировать'}</span>
    </button>
  );
}

function getFreeSlots(bookings: Booking[]): Slot[] {
  return getWorkdayTimes()
    .slice(0, -1) // 18:00 — конец дня, слот с него не начинается
    .map((start) => ({ start, end: addMinutes(start, SLOT_STEP_MINUTES) }))
    .filter((slot) => !bookings.some((booking) => isOverlapping(slot, booking)));
}

/** Одна строка сетки — одна минута, поэтому корректно отображаются брони с любым временем. */
function getGridPosition({ start, end }: Slot): CSSProperties {
  const firstRow = toMinutes(start) - toMinutes(WORKDAY_START) + 1;
  const rowCount = toMinutes(end) - toMinutes(start);
  return { gridRow: `${firstRow} / span ${rowCount}` };
}
