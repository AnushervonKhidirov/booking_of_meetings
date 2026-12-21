import dayjs from 'dayjs';
import 'dayjs/locale/ru';
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './index.css';

dayjs.locale('ru');

async function startMockApi() {
  if (import.meta.env.VITE_USE_MOCKS === 'false') {
    return;
  }

  const { worker } = await import('./mocks/browser');
  await worker.start({ onUnhandledFrame: 'bypass', quiet: true });
}

function renderApp() {
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <App />
    </StrictMode>,
  );
}

// Если mock API не запустился, приложение всё равно откроется и покажет ошибку загрузки.
startMockApi().catch(console.error).finally(renderApp);
