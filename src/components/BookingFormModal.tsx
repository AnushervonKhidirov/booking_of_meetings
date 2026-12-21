import { Alert, Button, Form, Input, Modal, Select } from 'antd';
import dayjs from 'dayjs';
import { useState } from 'react';
import { createBooking, updateBooking } from '../api/bookingsApi';
import { getErrorMessage, isStaleDataError } from '../api/httpClient';
import {
  MIN_DURATION_MINUTES,
  TITLE_MAX_LENGTH,
  type Booking,
  type BookingInput,
} from '../domain/booking';
import { addMinutes, getWorkdayTimes } from '../domain/time';
import { validateBooking } from '../domain/validateBooking';

export type BookingFormValues = {
  start?: string;
  end?: string;
  title?: string;
};

type Props = {
  date: string;
  bookings: Booking[];
  now: Date;
  /** id редактируемой брони; не задан при создании. */
  bookingId?: string;
  initialValues: BookingFormValues;
  onClose: () => void;
  onSaved: () => void;
  /** Сервер сообщил, что список на экране устарел. */
  onStaleData: () => void;
};

export function BookingFormModal({
  date,
  bookings,
  now,
  bookingId,
  initialValues,
  onClose,
  onSaved,
  onStaleData,
}: Props) {
  const [form] = Form.useForm<BookingFormValues>();
  const start = Form.useWatch('start', form);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function isAvailable(startTime: string, endTime: string): boolean {
    const input = { date, start: startTime, end: endTime };
    return validateBooking(input, bookings, now, bookingId) === null;
  }

  const startOptions = getWorkdayTimes().map((time) => ({
    value: time,
    label: time,
    disabled: !isAvailable(time, addMinutes(time, MIN_DURATION_MINUTES)),
  }));

  const endOptions = getWorkdayTimes().map((time) => ({
    value: time,
    label: time,
    disabled: !start || !isAvailable(start, time),
  }));

  function handleStartChange(newStart: string) {
    const end = form.getFieldValue('end');

    if (end && !isAvailable(newStart, end)) {
      form.setFieldValue('end', undefined);
    }
  }

  async function handleSubmit(values: BookingFormValues) {
    const input: BookingInput = {
      date,
      start: values.start ?? '',
      end: values.end ?? '',
      title: values.title?.trim() ?? '',
    };
    const issue = validateBooking(input, bookings, new Date(), bookingId);

    if (issue) {
      setError(issue.message);
      return;
    }

    setError(null);
    setIsSubmitting(true);

    try {
      if (bookingId) {
        await updateBooking(bookingId, input);
      } else {
        await createBooking(input);
      }

      onSaved();
    } catch (submitError) {
      // Форма остаётся открытой, введённые данные не сбрасываются.
      setError(getErrorMessage(submitError));
      setIsSubmitting(false);

      if (isStaleDataError(submitError)) {
        onStaleData();
      }
    }
  }

  return (
    <Modal
      open
      title={bookingId ? 'Редактирование бронирования' : 'Новое бронирование'}
      footer={null}
      mask={{ closable: false }}
      closable={!isSubmitting}
      keyboard={!isSubmitting}
      onCancel={onClose}
    >
      <p className="booking-form__date">{dayjs(date).format('D MMMM YYYY, dddd')}</p>

      <Form
        form={form}
        layout="vertical"
        requiredMark={false}
        initialValues={initialValues}
        disabled={isSubmitting}
        onValuesChange={() => setError(null)}
        onFinish={handleSubmit}
      >
        <div className="booking-form__times">
          <Form.Item
            name="start"
            label="Начало"
            rules={[{ required: true, message: 'Выберите время начала' }]}
          >
            <Select options={startOptions} placeholder="Начало" onChange={handleStartChange} />
          </Form.Item>
          <Form.Item
            name="end"
            label="Окончание"
            rules={[{ required: true, message: 'Выберите время окончания' }]}
          >
            <Select options={endOptions} placeholder="Окончание" />
          </Form.Item>
        </div>
        <p className="booking-form__hint">Длительность — от 30 минут до 2 часов.</p>

        <Form.Item name="title" label="Название (необязательно)">
          <Input maxLength={TITLE_MAX_LENGTH} placeholder="Например, планёрка" />
        </Form.Item>

        {error && <Alert className="booking-form__error" type="error" showIcon title={error} />}

        <div className="booking-form__actions">
          <Button onClick={onClose}>Отмена</Button>
          <Button type="primary" htmlType="submit" loading={isSubmitting}>
            {bookingId ? 'Сохранить' : 'Забронировать'}
          </Button>
        </div>
      </Form>
    </Modal>
  );
}
