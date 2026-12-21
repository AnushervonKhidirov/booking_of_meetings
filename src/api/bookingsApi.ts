import type { Booking, BookingInput } from '../domain/booking';
import { request } from './httpClient';

export function getBookings(date: string, signal: AbortSignal): Promise<Booking[]> {
  return request(`/api/bookings?date=${encodeURIComponent(date)}`, { signal });
}

export function createBooking(input: BookingInput): Promise<Booking> {
  return request('/api/bookings', { method: 'POST', body: JSON.stringify(input) });
}

export function updateBooking(id: string, input: Partial<BookingInput>): Promise<Booking> {
  return request(`/api/bookings/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(input),
  });
}

export function deleteBooking(id: string): Promise<void> {
  return request(`/api/bookings/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
