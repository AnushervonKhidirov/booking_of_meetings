import { App as AntdApp, ConfigProvider } from 'antd';
import ruRU from 'antd/locale/ru_RU';
import { useState } from 'react';
import { DateSelector } from './components/DateSelector';
import { DaySchedule } from './components/DaySchedule';
import { formatDate } from './domain/time';

export default function App() {
  const [date, setDate] = useState(() => formatDate(new Date()));

  return (
    <ConfigProvider locale={ruRU}>
      {/* Уведомления внизу экрана, чтобы не перекрывать выбор даты */}
      <AntdApp message={{ top: 'calc(100vh - 72px)' }}>
        <main className="page">
          <header className="page__header">
            <h1>Переговорная комната</h1>
            <DateSelector date={date} onChange={setDate} />
          </header>
          {/* key сбрасывает состояние дня: при смене даты не видно чужих броней */}
          <DaySchedule key={date} date={date} />
        </main>
      </AntdApp>
    </ConfigProvider>
  );
}
