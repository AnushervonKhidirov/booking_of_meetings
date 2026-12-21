import { useEffect, useState } from 'react';

const UPDATE_INTERVAL_MS = 15_000;

/** Текущее время: обновляется, чтобы прошедшие слоты становились недоступными без перезагрузки. */
export function useNow(): Date {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), UPDATE_INTERVAL_MS);
    return () => clearInterval(timer);
  }, []);

  return now;
}
