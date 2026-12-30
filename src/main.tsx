import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { YMInitializer } from 'react-yandex-metrika';
import { captureUtmParams } from './utils/utm';
import { ErrorBoundary } from './components/ErrorBoundary';
import App from './App.tsx';
import './index.css';

try {
  captureUtmParams();
} catch {
  // Ignore URL/storage errors on restricted environments
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      {/* Инициализатор Метрики (ставится перед приложением) */}
      <YMInitializer
        accounts={[108984142]}
        options={{
          clickmap: true,
          trackLinks: true,
          accurateTrackBounce: true,
          webvisor: true
        }}
        version="2"
      />
      <App />
    </ErrorBoundary>
  </StrictMode>
);
