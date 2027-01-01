/**
 * Müşterinin randevu sayfaları açık temada (gün ışığında telefonda okunur), satış sayfası ve
 * diğerleri koyu kalır. Kullanıcı tercihi localStorage'a yazılır; sonraki ziyaretlerde korunur.
 * Renkler styles/tokens.css ve styles/acikTema.css'te; burada yalnız <html data-theme> ve meta etiketleri güncellenir.
 */
import { useSyncExternalStore } from 'react';

export type ThemeMode = 'light' | 'dark';

const LIGHT_PATHS = [/^\/b\//, /^\/r\//, /^\/randevularim\/?$/, /^\/ara\/?$/];
const STORAGE_KEY = 'hb_site_theme';
const listeners = new Set<() => void>();

function readSaved(): ThemeMode | null {
  try {
    const v = localStorage.getItem(STORAGE_KEY);
    if (v === 'light' || v === 'dark') return v;
  } catch {
    /* ignore */
  }
  return null;
}

function writeDom(mode: ThemeMode): void {
  document.documentElement.dataset.theme = mode;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', mode === 'light' ? '#f7ede6' : '#17110f');
  document
    .querySelector('meta[name="color-scheme"]')
    ?.setAttribute('content', mode === 'light' ? 'light' : 'dark');
  listeners.forEach((fn) => fn());
}

export function applyThemeFor(pathname: string): void {
  const saved = readSaved();
  const mode: ThemeMode = saved ?? (LIGHT_PATHS.some((re) => re.test(pathname)) ? 'light' : 'dark');
  writeDom(mode);
}

export function toggleSiteTheme(): ThemeMode {
  const next: ThemeMode = document.documentElement.dataset.theme === 'light' ? 'dark' : 'light';
  try {
    localStorage.setItem(STORAGE_KEY, next);
  } catch {
    /* ignore */
  }
  writeDom(next);
  return next;
}

export function useSiteTheme(): ThemeMode {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
    () => (document.documentElement.dataset.theme === 'light' ? 'light' : 'dark'),
  );
}
