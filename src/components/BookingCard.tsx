import { DeleteOutlined, EditOutlined } from '@ant-design/icons';
import { App, Button, Popconfirm } from 'antd';
import { deleteBooking } from '../api/bookingsApi';
import { getErrorMessage, isStaleDataError } from '../api/httpClient';
import type { Booking } from '../domain/booking';

type Props = {
  booking: Booking;
  canEdit: boolean;
  onEdit: () => void;
  onChanged: () => void;
};

export function BookingCard({ booking, canEdit, onEdit, onChanged }: Props) {
  const { message } = App.useApp();
  const time = `${booking.start}–${booking.end}`;
  const title = booking.title ?? 'Без названия';

  async function handleDelete() {
    try {
      await deleteBooking(booking.id);
      message.success('Бронирование удалено');
      onChanged();
    } catch (error) {
      message.error(getErrorMessage(error));

      if (isStaleDataError(error)) {
        onChanged();
      }
    }
  }

  return (
    <article className="booking-card">
      <div className="booking-card__info">
        <span className="booking-card__time">{time}</span>
        <span className="booking-card__title" title={title}>
          {title}
        </span>
      </div>
      <div className="booking-card__actions">
        {canEdit && (
          <Button
            type="text"
            icon={<EditOutlined />}
            aria-label={`Редактировать: ${title}, ${time}`}
            onClick={onEdit}
          />
        )}
        <Popconfirm
          title="Удалить бронирование?"
          okText="Удалить"
          cancelText="Отмена"
          onConfirm={handleDelete}
        >
          <Button
            type="text"
            danger
            icon={<DeleteOutlined />}
            aria-label={`Удалить: ${title}, ${time}`}
          />
        </Popconfirm>
      </div>
    </article>
  );
}
