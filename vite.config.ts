import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import type { ProxyOptions } from 'vite'

// Backend adresi (geliştirme): /api ve /uploads istekleri Vite sunucusundan buraya aktarılır.
const API_TARGET = process.env.API_TARGET ?? 'http://localhost:8080'

// Tarayıcı, aynı kaynaktan gönderilen POST isteklerine bile "Origin" başlığı ekler.
// Telefondan açıldığında bu başlık http://192.168.x.x:5173 olur ve backend'in CORS listesinde
// yoktur; bu yüzden başlığı silip isteği backend'e "sunucudan sunucuya" gibi iletiyoruz.
const dropOrigin: ProxyOptions['configure'] = (proxy) => {
  proxy.on('proxyReq', (proxyReq) => {
    proxyReq.removeHeader('origin')
  })
}

const proxy: Record<string, ProxyOptions> = {
  '/api': { target: API_TARGET, changeOrigin: true, configure: dropOrigin },
  '/uploads': { target: API_TARGET, changeOrigin: true, configure: dropOrigin },
  // Arama motoru dosyaları backend'de üretilir (canlıda Caddy aynısını yapar)
  '/robots.txt': { target: API_TARGET, changeOrigin: true, rewrite: (p) => `/paylas${p}` },
  '/sitemap.xml': { target: API_TARGET, changeOrigin: true, rewrite: (p) => `/paylas${p}` },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // host: true -> aynı Wi-Fi'deki telefondan http://<bilgisayar-ip>:5173 ile açılabilir.
  // Telefon sadece 5173 portuna ihtiyaç duyar; backend'e Vite aracılık eder (CORS ayarı gerekmez).
  server: { port: 5173, host: true, proxy },
  preview: { port: 5173, host: true, proxy },
})
