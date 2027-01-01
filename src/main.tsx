import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter } from 'react-router-dom';

import App from './App';
import { ErrorBoundary } from './components/ErrorBoundary';
import { applyThemeFor } from './core/theme';
import './index.css';
import './styles/acikTema.css';
import './styles/acikTemaCila.css';

// Yenilemede (F5) tarayıcı eski kaydırma yerine dönmesin; sayfa en baştan açılır.
if ('scrollRestoration' in window.history) window.history.scrollRestoration = 'manual';

// İlk çizimden önce: randevu sayfası açık temayla açılsın (koyu yanıp sönmesin)
applyThemeFor(window.location.pathname);

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </ErrorBoundary>
  </StrictMode>,
);

// PWA: üretim derlemesinde service worker'ı kaydet (ana ekrana ekleme + hızlı açılış).
// Geliştirmede kaydetmiyoruz ki eski dosyalar önbellekte kalıp kafa karıştırmasın.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => undefined);
  });
}
