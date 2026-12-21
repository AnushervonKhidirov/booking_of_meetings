import dayjs from 'dayjs';
import { SLOT_STEP_MINUTES, WORKDAY_END, WORKDAY_START } from './booking';

export const DATE_FORMAT = 'YYYY-MM-DD';
const TIME_FORMAT = 'HH:mm';

export function formatDate(date: Date): string {
  return dayjs(date).format(DATE_FORMAT);
}

export function toMinutes(time: string): number {
  const [hours, minutes] = time.split(':').map(Number);
  return hours * 60 + minutes;
}

export function toTime(totalMinutes: number): string {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}`;
}

export function addMinutes(time: string, minutes: number): string {
  return toTime(toMinutes(time) + minutes);
}

/** Строки YYYY-MM-DD и HH:mm можно сравнивать напрямую: их порядок совпадает с хронологическим. */
export function isPastDate(date: string, now: Date): boolean {
  return date < formatDate(now);
}

export function isPastTime(date: string, time: string, now: Date): boolean {
  return `${date} ${time}` < dayjs(now).format(`${DATE_FORMAT} ${TIME_FORMAT}`);
}

/** Все отметки времени рабочего дня с шагом сетки: 09:00, 09:30, ..., 18:00. */
export function getWorkdayTimes(): string[] {
  const times: string[] = [];
  const end = toMinutes(WORKDAY_END);

  for (let minutes = toMinutes(WORKDAY_START); minutes <= end; minutes += SLOT_STEP_MINUTES) {
    times.push(toTime(minutes));
  }

  return times;
}
