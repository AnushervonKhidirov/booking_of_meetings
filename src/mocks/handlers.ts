import dayjs from 'dayjs';
import { delay } from 'msw';
import { http, HttpResponse } from 'msw/http';
import { TITLE_MAX_LENGTH, type Booking, type BookingInput } from '../domain/booking';
import { DATE_FORMAT, isPastTime } from '../domain/time';
import { validateBooking, type BookingIssue } from '../domain/validateBooking';
import { readBookings, writeBookings } from './bookingsStore';

const RESPONSE_DELAY_MS = 500;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

/** Бронь с таким названием всегда получает 409: слот «успевает занять» кто-то другой. */
const CONFLICT_DEMO_TITLE = '409';

export const handlers = [
  http.get('*/api/bookings', async ({ request }) => {
    await delay(RESPONSE_DELAY_MS);
    const date = new URL(request.url).searchParams.get('date');

    if (!isValidDate(date)) {
      return errorResponse(400, 'Некорректная дата.');
    }

    return HttpResponse.json(readBookings().filter((booking) => booking.date === date));
  }),

  http.post('*/api/bookings', async ({ request }) => {
    const input = await readBody(request);
    await delay(RESPONSE_DELAY_MS);

    if (!isBookingInput(input)) {
      return errorResponse(400, 'Некорректные данные бронирования.');
    }

    simulateConflict(input);
    const bookings = readBookings();
    const issue = validateBooking(input, bookings, new Date());

    if (issue) {
      return issueResponse(issue);
    }

    const booking = toBooking(crypto.randomUUID(), input);
    writeBookings([...bookings, booking]);
    return HttpResponse.json(booking, { status: 201 });
  }),

  http.patch('*/api/bookings/:id', async ({ params, request }) => {
    const changes = await readBody(request);
    await delay(RESPONSE_DELAY_MS);

    const existing = readBookings().find((booking) => booking.id === params.id);

    if (!existing) {
      return notFoundResponse();
    }

    const input = { ...existing, ...changes };

    if (!isBookingInput(input)) {
      return errorResponse(400, 'Некорректные данные бронирования.');
    }

    if (isPastTime(existing.date, existing.start, new Date())) {
      return errorResponse(422, 'Нельзя изменить бронирование, которое уже началось.');
    }

    simulateConflict(input, existing.id);
    const bookings = readBookings();
    const issue = validateBooking(input, bookings, new Date(), existing.id);

    if (issue) {
      return issueResponse(issue);
    }

    const updated = toBooking(existing.id, input);
    writeBookings(bookings.map((booking) => (booking.id === updated.id ? updated : booking)));
    return HttpResponse.json(updated);
  }),

  http.delete('*/api/bookings/:id', async ({ params }) => {
    await delay(RESPONSE_DELAY_MS);
    const bookings = readBookings();
    const remaining = bookings.filter((booking) => booking.id !== params.id);

    if (remaining.length === bookings.length) {
      return notFoundResponse();
    }

    writeBookings(remaining);
    return new HttpResponse(null, { status: 204 });
  }),
];

function simulateConflict(input: BookingInput, ignoredId?: string): void {
  if (input.title?.trim() !== CONFLICT_DEMO_TITLE) {
    return;
  }

  const bookings = readBookings();
  const competitor = toBooking(crypto.randomUUID(), { ...input, title: 'Чужая бронь' });

  if (!validateBooking(competitor, bookings, new Date(), ignoredId)) {
    writeBookings([...bookings, competitor]);
  }
}

async function readBody(request: Request): Promise<object | null> {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

function isBookingInput(value: unknown): value is BookingInput {
  if (typeof value !== 'object' || value === null) {
    return false;
  }

  const { date, start, end, title } = value as Record<string, unknown>;
  const isValidTitle =
    title === undefined || (typeof title === 'string' && title.length <= TITLE_MAX_LENGTH);

  return isValidDate(date) && isValidTime(start) && isValidTime(end) && isValidTitle;
}

function isValidDate(value: unknown): value is string {
  return typeof value === 'string' && dayjs(value).format(DATE_FORMAT) === value;
}

function isValidTime(value: unknown): value is string {
  return typeof value === 'string' && TIME_PATTERN.test(value);
}

function toBooking(id: string, input: BookingInput): Booking {
  const { date, start, end, title } = input;
  return { id, date, start, end, title: title?.trim() || undefined };
}

function issueResponse(issue: BookingIssue) {
  return errorResponse(issue.code === 'CONFLICT' ? 409 : 422, issue.message);
}

function notFoundResponse() {
  return errorResponse(404, 'Бронирование не найдено. Возможно, его уже удалили.');
}

function errorResponse(status: number, message: string) {
  return HttpResponse.json({ message }, { status });
}
