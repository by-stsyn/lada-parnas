import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { YMInitializer } from 'react-yandex-metrika';
import { captureUtmParams } from './utils/utm';
import App from './App.tsx';
import './index.css';

captureUtmParams();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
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
  </StrictMode>
);
