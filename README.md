# HadiBakıma — Müşteri PWA'sı

Müşterinin işletmenin **QR kodunu okutunca veya linkine dokununca** açtığı web uygulaması.
Hesap açmadan işletmenin profilini görür, beğenirse randevu isteği gönderir; berber
süreyi belirleyip onaylayınca randevu kesinleşir. Telefona "Ana ekrana ekle" ile
uygulama gibi kurulabilir (PWA).

İşletme sahibi ve berberler kendi işlerini **mobil uygulamadan** yönetir; bu web
sadece müşteri tarafıdır.

## Sayfalar

| Adres | İçerik |
| --- | --- |
| `/b/{slug}` | İşletme sayfası (QR buraya açılır): kapak, galeri/videolar, ekip, hizmetler, konum, **Randevu iste** |
| `/r/{token}` | Randevu isteğinin durumu: onay bekliyor / onaylandı / uygun değil; iptal, paylaş, ara |
| `/randevularim` | Bu cihazdan gönderilen istekler (hesap yok, bağlantılar cihazda saklanır) |
| `/ara` | İşletme kısa adıyla açma |
| `/` | Tanıtım sayfası (işletme sahipleri için) |

Randevu isteği 4 adım: **hizmet → berber (veya fark etmez) → gün + 30 dk'lık saat → ad/telefon**.

## Çalıştırma

```sh
npm install
npm run dev       # http://localhost:5173
```

Backend (`D:\berber-randevu-sistemi-BACKEND`) çalışıyor olmalı:

```sh
.\mvnw.cmd spring-boot:run   # http://localhost:8080
```

Örnek işletme: <http://localhost:5173/b/usta-berber>

### Telefonda denemek (aynı Wi-Fi)

1. Bilgisayarda `npm run dev` açıkken `ipconfig` ile Wi-Fi bağdaştırıcısının **IPv4 adresine** bak (örn. `192.168.1.20`).
2. Telefonda şunu aç: `http://192.168.1.20:5173/b/usta-berber`

Telefon sadece 5173 portuna ihtiyaç duyar; `/api` istekleri Vite üzerinden backend'e gider, ayrıca
CORS veya IP ayarı gerekmez. Açılmazsa neredeyse her zaman Windows Güvenlik Duvarı'dır:
`tools\telefon-izni.bat` (backend klasöründe) 5173 için izin ekler. Wi-Fi ağın "Genel" ise "Özel" yap.

Not: düz HTTP olduğu için telefonda **"Ana ekrana ekle" ve çevrimdışı mod çalışmaz**; randevu akışı çalışır.
Kurulum denemesi için HTTPS gerekir (canlı alan adı veya bir tünel servisi).

### Üretim

```sh
npm run build     # dist/ klasörü — herhangi bir statik barındırmaya (Netlify, Vercel, Nginx) konur
```

Sunucu, bilinmeyen tüm yolları `index.html`'e yönlendirmeli (tek sayfalık uygulama).
Backend'de `PUBLIC_BASE_URL` bu sitenin adresi olmalı ki QR kodlar doğru yere gitsin.
Service worker ve "Ana ekrana ekle" yalnızca HTTPS (veya localhost) üzerinde çalışır.

## Teknoloji

React 19 + Vite 8 + TypeScript, React Router 7, saf CSS, Leaflet (harita).

## Yapı

```
src/
├── core/        api istemcisi, tipler + biçimlendirme, cihaz depolaması (istek bağlantıları)
├── services/    publicService.ts — backend /api/public uçları
├── components/  BookingSheet (randevu isteği), MediaViewer, MapView, Header, ui
└── pages/       BusinessPage, AppointmentPage, MyAppointmentsPage, HomePage
public/
├── manifest.webmanifest, sw.js, icons/   PWA dosyaları
```
