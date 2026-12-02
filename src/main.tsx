import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import { isNative } from './services/platform';
import App from './App';
import './index.css';

// Service worker hanya untuk PWA di browser (di Capacitor, aset sudah ada di dalam APK).
if (!isNative()) registerSW({ immediate: true });

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
