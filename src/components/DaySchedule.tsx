import { PlusOutlined } from '@ant-design/icons';
import { Alert, App, Button, Skeleton } from 'antd';
import { useState } from 'react';
import { MIN_DURATION_MINUTES, WORKDAY_END } from '../domain/booking';
import { addMinutes, isPastDate, isPastTime } from '../domain/time';
import { useBookings } from '../hooks/useBookings';
import { useNow } from '../hooks/useNow';
import { BookingFormModal, type BookingFormValues } from './BookingFormModal';
import { Timeline } from './Timeline';

const LAST_START = addMinutes(WORKDAY_END, -MIN_DURATION_MINUTES);

type Editor = {
  bookingId?: string;
  initialValues: BookingFormValues;
};

type Props = {
  date: string;
};

export function DaySchedule({ date }: Props) {
  const { message } = App.useApp();
  const now = useNow();
  const { bookings, error, reload } = useBookings(date);
  const [editor, setEditor] = useState<Editor | null>(null);

  const isDayOver = isPastTime(date, LAST_START, now);

  function handleSaved() {
    setEditor(null);
    message.success('Бронирование сохранено');
    reload();
  }

  return (
    <section aria-label="Бронирования на выбранную дату">
      {error && (
        <Alert
          className="notice"
          type="error"
          showIcon
          title="Не удалось загрузить бронирования"
          description={error}
          action={<Button onClick={reload}>Повторить</Button>}
        />
      )}

      {!bookings && !error && (
        <div role="status" aria-label="Загрузка бронирований">
          <Skeleton active paragraph={{ rows: 10 }} />
        </div>
      )}

      {bookings && (
        <>
          <div className="schedule-header">
            <p className="schedule-header__summary">
              {bookings.length > 0
                ? `Бронирований: ${bookings.length}`
                : 'На эту дату бронирований нет'}
            </p>
            <Button
              type="primary"
              icon={<PlusOutlined />}
              disabled={isDayOver}
              onClick={() => setEditor({ initialValues: {} })}
            >
              Забронировать
            </Button>
          </div>

          {isDayOver && (
            <Alert
              className="notice"
              type="info"
              showIcon
              title={
                isPastDate(date, now)
                  ? 'Эта дата уже прошла, новые брони недоступны.'
                  : 'На сегодня свободного времени не осталось, выберите другую дату.'
              }
            />
          )}

          <Timeline
            date={date}
            bookings={bookings}
            now={now}
            onSelectSlot={(start, end) => setEditor({ initialValues: { start, end } })}
            onEdit={({ id, start, end, title }) =>
              setEditor({ bookingId: id, initialValues: { start, end, title } })
            }
            onChanged={reload}
          />
        </>
      )}

      {bookings && editor && (
        <BookingFormModal
          date={date}
          bookings={bookings}
          now={now}
          bookingId={editor.bookingId}
          initialValues={editor.initialValues}
          onClose={() => setEditor(null)}
          onSaved={handleSaved}
          onStaleData={reload}
        />
      )}
    </section>
  );
}
