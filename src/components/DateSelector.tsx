import { LeftOutlined, RightOutlined } from '@ant-design/icons';
import { Button, DatePicker } from 'antd';
import dayjs, { type Dayjs } from 'dayjs';
import { DATE_FORMAT, formatDate } from '../domain/time';

type Props = {
  date: string;
  onChange: (date: string) => void;
};

export function DateSelector({ date, onChange }: Props) {
  const selected = dayjs(date);

  function handleSelect(value: Dayjs | null) {
    if (value) {
      onChange(value.format(DATE_FORMAT));
    }
  }

  return (
    <div className="date-selector" role="group" aria-label="Выбор даты">
      <Button
        icon={<LeftOutlined />}
        aria-label="Предыдущий день"
        onClick={() => handleSelect(selected.subtract(1, 'day'))}
      />
      <DatePicker
        className="date-selector__picker"
        value={selected}
        onChange={handleSelect}
        format="DD.MM.YYYY"
        allowClear={false}
        inputReadOnly
        aria-label="Дата"
      />
      <Button
        icon={<RightOutlined />}
        aria-label="Следующий день"
        onClick={() => handleSelect(selected.add(1, 'day'))}
      />
      <Button onClick={() => onChange(formatDate(new Date()))}>Сегодня</Button>
    </div>
  );
}
