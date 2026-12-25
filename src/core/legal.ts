/**
 * Yasal metinlerde geçen işletmeci (platform sahibi) bilgileri.
 * Derleme sırasında .env'den gelir (bkz. .env.example). Boş olanlar köşeli parantezle görünür:
 * yayına almadan önce doldurulmalı.
 */
function v(value: string | undefined, placeholder: string): string {
  return value && value.trim() ? value.trim() : placeholder;
}

const env = import.meta.env;

export const legal = {
  /** Platformu işleten kişi / şirketin tam unvanı */
  company: v(env.VITE_LEGAL_COMPANY, 'SİSTEK Bilişim ve Güvenlik'),
  address: v(env.VITE_LEGAL_ADDRESS, '[AÇIK ADRES]'),
  email: v(env.VITE_LEGAL_EMAIL, 'destek@hadibakima.com'),
  phone: '0553 180 41 87',
  phoneHref: 'tel:+905531804187',
  /** KEP adresi ve meslek odası boşsa sayfada satırı çıkmaz, taslak uyarısı da vermez. */
  kep: v(env.VITE_LEGAL_KEP, ''),
  chamber: v(env.VITE_LEGAL_CHAMBER, ''),
  /** Vergi dairesi ve numarası / MERSİS */
  taxInfo: v(env.VITE_LEGAL_TAX, '[VERGİ DAİRESİ VE NUMARASI]'),
  /** Sunucuların bulunduğu ülke (yurt dışıysa aydınlatma metni bunu söyler) */
  hostingCountry: v(env.VITE_LEGAL_HOSTING_COUNTRY, '[SUNUCU ÜLKESİ]'),
  /** Uyuşmazlıklarda yetkili mahkeme ili */
  courtCity: v(env.VITE_LEGAL_COURT_CITY, '[İL]'),
  updated: '25 Aralık 2026',
  retentionMonths: 24,
};

/** Bilgilerden biri eksikse sayfada "taslak" uyarısı gösterilir. */
export const legalIsDraft = [legal.company, legal.address, legal.email, legal.taxInfo, legal.hostingCountry, legal.courtCity].some((x) =>
  x.startsWith('['),
);

export const hostedInTurkey = /türkiye|turkiye|turkey/i.test(legal.hostingCountry);
