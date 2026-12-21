import dayjs from 'dayjs';
import type { Booking } from '../domain/booking';
import { DATE_FORMAT } from '../domain/time';

const STORAGE_KEY = 'mock-bookings';

/** localStorage вместо памяти: данные переживают перезагрузку и общие для всех вкладок. */
export function readBookings(): Booking[] {
  const saved = localStorage.getItem(STORAGE_KEY);

  if (saved) {
    return JSON.parse(saved);
  }

  const initial = createInitialBookings();
  writeBookings(initial);
  return initial;
}

export function writeBookings(bookings: Booking[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
}

function createInitialBookings(): Booking[] {
  const today = dayjs().format(DATE_FORMAT);
  const tomorrow = dayjs().add(1, 'day').format(DATE_FORMAT);

  return [
    { id: '1', date: today, start: '10:00', end: '11:00', title: 'Планёрка' },
    { id: '2', date: today, start: '11:00', end: '12:00', title: 'Собеседование' },
    { id: '3', date: today, start: '16:00', end: '17:30', title: 'Демо' },
    { id: '4', date: tomorrow, start: '12:00', end: '13:00', title: 'Встреча с клиентом' },
  ];
}
