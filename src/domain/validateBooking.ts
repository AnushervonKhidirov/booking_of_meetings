import {
  MAX_DURATION_MINUTES,
  MIN_DURATION_MINUTES,
  WORKDAY_END,
  WORKDAY_START,
  type Booking,
  type BookingInput,
} from './booking';
import { isPastTime, toMinutes } from './time';

export type BookingIssue = {
  code: 'VALIDATION' | 'CONFLICT';
  message: string;
};

type TimeRange = Pick<Booking, 'start' | 'end'>;

/** Касание границ (10:00–11:00 и 11:00–12:00) пересечением не считается. */
export function isOverlapping(a: TimeRange, b: TimeRange): boolean {
  return a.start < b.end && b.start < a.end;
}

/**
 * Проверяет бронь по всем бизнес-правилам и возвращает первую найденную проблему.
 * ignoredId — id редактируемой брони, чтобы она не конфликтовала сама с собой.
 */
export function validateBooking(
  input: BookingInput,
  bookings: Booking[],
  now: Date,
  ignoredId?: string,
): BookingIssue | null {
  const { date, start, end } = input;

  if (start < WORKDAY_START || end > WORKDAY_END) {
    return invalid(`Время должно быть в пределах рабочего дня: ${WORKDAY_START}–${WORKDAY_END}.`);
  }

  if (start >= end) {
    return invalid('Время начала должно быть раньше времени окончания.');
  }

  const duration = toMinutes(end) - toMinutes(start);

  if (duration < MIN_DURATION_MINUTES) {
    return invalid('Минимальная длительность — 30 минут.');
  }

  if (duration > MAX_DURATION_MINUTES) {
    return invalid('Максимальная длительность — 2 часа.');
  }

  if (isPastTime(date, start, now)) {
    return invalid('Нельзя забронировать прошедшее время.');
  }

  const hasConflict = bookings.some(
    (booking) =>
      booking.id !== ignoredId && booking.date === date && isOverlapping(booking, input),
  );

  if (hasConflict) {
    return { code: 'CONFLICT', message: 'Это время уже занято. Выберите другое.' };
  }

  return null;
}

function invalid(message: string): BookingIssue {
  return { code: 'VALIDATION', message };
}
