/**
 * Müşterinin randevu sayfaları açık temada (gün ışığında telefonda okunur), satış sayfası ve
 * diğerleri koyu kalır. Renkler styles/tokens.css'te; burada yalnız <html data-theme> ayarlanır.
 */
const LIGHT_PATHS = [/^\/b\//, /^\/r\//, /^\/randevularim\/?$/, /^\/ara\/?$/];

export function applyThemeFor(pathname: string): void {
  const light = LIGHT_PATHS.some((re) => re.test(pathname));
  const root = document.documentElement;
  if (light) root.dataset.theme = 'light';
  else delete root.dataset.theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', light ? '#f7ede6' : '#17110f');
  document.querySelector('meta[name="color-scheme"]')?.setAttribute('content', light ? 'light' : 'dark');
}
