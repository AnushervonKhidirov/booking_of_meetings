import { useEffect, useState } from 'react';
import { getBookings } from '../api/bookingsApi';
import { getErrorMessage } from '../api/httpClient';
import type { Booking } from '../domain/booking';

/**
 * Загружает брони на дату. bookings === null, пока данные не получены.
 * При reload старый список остаётся на экране до прихода нового.
 */
export function useBookings(date: string) {
  const [bookings, setBookings] = useState<Booking[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [reloadCount, setReloadCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const loaded = await getBookings(date, controller.signal);

        if (!controller.signal.aborted) {
          setBookings(loaded);
        }
      } catch (loadError) {
        if (!controller.signal.aborted) {
          setError(getErrorMessage(loadError));
        }
      }
    }

    load();
    return () => controller.abort();
  }, [date, reloadCount]);

  function reload() {
    setError(null);
    setReloadCount((count) => count + 1);
  }

  return { bookings, error, reload };
}
