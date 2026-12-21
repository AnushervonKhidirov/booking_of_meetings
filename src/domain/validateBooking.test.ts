import { describe, expect, it } from 'vitest';
import type { Booking, BookingInput } from './booking';
import { validateBooking } from './validateBooking';

const NOW = new Date(2030, 0, 15, 12, 0);
const TODAY = '2030-01-15';
const TOMORROW = '2030-01-16';
const YESTERDAY = '2030-01-14';

const existing: Booking = { id: '1', date: TOMORROW, start: '10:00', end: '11:00' };

function validate(input: Partial<BookingInput>, ignoredId?: string) {
  const booking = { date: TOMORROW, start: '13:00', end: '14:00', ...input };
  return validateBooking(booking, [existing], NOW, ignoredId)?.code ?? null;
}

describe('validateBooking', () => {
  it.each([
    ['обычная бронь', { start: '13:00', end: '14:00' }, null],
    ['окончание ровно в конце рабочего дня', { start: '16:00', end: '18:00' }, null],
    ['начало до рабочего дня', { start: '08:30', end: '09:30' }, 'VALIDATION'],
    ['окончание после рабочего дня', { start: '17:30', end: '18:30' }, 'VALIDATION'],
    ['начало равно окончанию', { start: '13:00', end: '13:00' }, 'VALIDATION'],
    ['начало позже окончания', { start: '14:00', end: '13:00' }, 'VALIDATION'],
    ['ровно 30 минут', { start: '13:00', end: '13:30' }, null],
    ['меньше 30 минут', { start: '13:00', end: '13:29' }, 'VALIDATION'],
    ['ровно 2 часа', { start: '13:00', end: '15:00' }, null],
    ['больше 2 часов', { start: '13:00', end: '15:01' }, 'VALIDATION'],
  ])('%s', (_name, input, expected) => {
    expect(validate(input)).toBe(expected);
  });

  it.each([
    ['совпадает', '10:00', '11:00', 'CONFLICT'],
    ['пересекает начало', '09:30', '10:30', 'CONFLICT'],
    ['пересекает конец', '10:30', '11:30', 'CONFLICT'],
    ['внутри', '10:15', '10:45', 'CONFLICT'],
    ['накрывает целиком', '09:30', '11:30', 'CONFLICT'],
    ['касается начала', '09:00', '10:00', null],
    ['касается конца', '11:00', '12:00', null],
  ])('пересечение: %s', (_name, start, end, expected) => {
    expect(validate({ start, end })).toBe(expected);
  });

  it('не считает конфликтом бронь на другую дату', () => {
    expect(validate({ date: '2030-01-17', start: '10:00', end: '11:00' })).toBeNull();
  });

  it('редактируемая бронь не конфликтует сама с собой', () => {
    expect(validate({ start: '10:30', end: '11:30' }, existing.id)).toBeNull();
  });

  it('запрещает прошедшее время', () => {
    expect(validate({ date: YESTERDAY })).toBe('VALIDATION');
    expect(validate({ date: TODAY, start: '11:30', end: '12:30' })).toBe('VALIDATION');
    expect(validate({ date: TODAY, start: '12:00', end: '13:00' })).toBeNull();
  });
});
