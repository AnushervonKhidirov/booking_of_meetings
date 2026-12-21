export type Booking = {
  id: string;
  date: string; // YYYY-MM-DD
  start: string; // HH:mm
  end: string; // HH:mm
  title?: string;
};

export type BookingInput = Omit<Booking, 'id'>;

export const WORKDAY_START = '09:00';
export const WORKDAY_END = '18:00';
export const MIN_DURATION_MINUTES = 30;
export const MAX_DURATION_MINUTES = 120;
export const SLOT_STEP_MINUTES = 30;
export const TITLE_MAX_LENGTH = 100;
