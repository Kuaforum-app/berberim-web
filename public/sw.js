/*
 * HadiBakıma service worker — sade ve güvenli:
 *  - Uygulama kabuğu (HTML/JS/CSS/ikonlar): önce ağ, olmazsa önbellek (çevrimdışı açılış).
 *  - API istekleri (/api/...), yüklenen fotoğraf ve videolar ve başka sitelere giden istekler önbelleğe ALINMAZ;
 *    randevu durumu her zaman canlı gelir.
 * Yeni sürüm yayınlarken CACHE adını değiştirmek eski önbelleği temizler.
 */
const CACHE = 'hadibakima-shell-v5';
const SHELL = ['/', '/manifest.webmanifest', '/icons/favicon-64.png?v=3', '/icons/icon-192.png?v=3', '/icons/icon-512.png?v=3'];

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  const url = new URL(req.url);
  // İşletme fotoğraf ve videoları (/uploads, /thumbs) da alınmaz: önbellek sınırsız büyüyüp müşterinin telefonunu dolduruyordu.
  if (req.method !== 'GET' || url.origin !== self.location.origin || /^\/(api|uploads|thumbs)\//.test(url.pathname)) {
    return; // tarayıcı normal şekilde halleder
  }

  // Sayfa gezinmeleri (/b/..., /r/...) tek sayfalık uygulama: index.html döner
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put('/', copy));
          return res;
        })
        .catch(() => caches.match('/')),
    );
    return;
  }

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res.ok) {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
        }
        return res;
      })
      .catch(() => caches.match(req)),
  );
});
