export type Paket = 'BASLANGIC' | 'PRO';
export type Donem = 'AYLIK' | 'YILLIK';
export type KartDurumu = 'SCHEDULED' | 'ACTIVE' | 'PAST_DUE';
export type FaturaTuru = 'SAHIS' | 'SIRKET';

export interface Abonelik {
  available: boolean;
  status: KartDurumu | null;
  plan: Paket | null;
  period: Donem | null;
  nextChargeOn: string | null;
  graceEndsOn: string | null;
  endsAt: string | null;
  trial: boolean;
  chargesNow: boolean;
  currentPlan?: Paket | null;
}

export interface Fatura {
  tur: FaturaTuru;
  ad: string;
  soyad: string;
  telefon: string;
  tckn: string;
  adres: string;
  il: string;
  unvan: string;
  vergiNo: string;
  vergiDairesi: string;
}

export type FaturaHatalari = Partial<Record<keyof Fatura | 'onay', string>>;

export const PAKETLER: Record<Paket, { ad: string; ay: number; yil: number; kime: string; ozellikler: { metin: string; var: boolean }[] }> = {
  BASLANGIC: {
    ad: 'Başlangıç',
    ay: 599,
    yil: 5990,
    kime: '1-2 kişilik işletmeler için',
    ozellikler: [
      { metin: '2 personele kadar', var: true },
      { metin: 'İstatistik yok', var: false },
      { metin: 'Sesle randevu yok', var: false },
      { metin: 'WhatsApp onay ve hatırlatmayı siz gönderirsiniz', var: true },
    ],
  },
  PRO: {
    ad: 'Pro',
    ay: 1199,
    yil: 11990,
    kime: 'Büyüyen ekipler için',
    ozellikler: [
      { metin: 'Sınırsız personel', var: true },
      { metin: 'İstatistik', var: true },
      { metin: 'Sesle randevu', var: true },
      { metin: 'Otomatik WhatsApp onay ve hatırlatma (yakında)', var: true },
    ],
  },
};

export const FATURA_ALANLARI: Record<FaturaTuru, (keyof Fatura)[]> = {
  SAHIS: ['ad', 'soyad', 'telefon', 'tckn', 'vergiDairesi', 'adres', 'il'],
  SIRKET: ['unvan', 'vergiNo', 'vergiDairesi', 'ad', 'soyad', 'tckn', 'telefon', 'adres', 'il'],
};

export const ORTAK_OZELLIKLER: string[] = [
  'Sınırsız randevu',
  'QR ve randevu sayfası',
  'İstekler ve takvim',
  'Mola ve mesai',
  'Portföyde video',
];

export const ILLER: string[] = [
  'Adana', 'Adıyaman', 'Afyonkarahisar', 'Ağrı', 'Aksaray', 'Amasya', 'Ankara', 'Antalya',
  'Ardahan', 'Artvin', 'Aydın', 'Balıkesir', 'Bartın', 'Batman', 'Bayburt', 'Bilecik',
  'Bingöl', 'Bitlis', 'Bolu', 'Burdur', 'Bursa', 'Çanakkale', 'Çankırı', 'Çorum',
  'Denizli', 'Diyarbakır', 'Düzce', 'Edirne', 'Elazığ', 'Erzincan', 'Erzurum', 'Eskişehir',
  'Gaziantep', 'Giresun', 'Gümüşhane', 'Hakkâri', 'Hatay', 'Iğdır', 'Isparta', 'İstanbul',
  'İzmir', 'Kahramanmaraş', 'Karabük', 'Karaman', 'Kars', 'Kastamonu', 'Kayseri', 'Kırıkkale',
  'Kırklareli', 'Kırşehir', 'Kilis', 'Kocaeli', 'Konya', 'Kütahya', 'Malatya', 'Manisa',
  'Mardin', 'Mersin', 'Muğla', 'Muş', 'Nevşehir', 'Niğde', 'Ordu', 'Osmaniye', 'Rize',
  'Sakarya', 'Samsun', 'Siirt', 'Sinop', 'Sivas', 'Şanlıurfa', 'Şırnak', 'Tekirdağ',
  'Tokat', 'Trabzon', 'Tunceli', 'Uşak', 'Van', 'Yalova', 'Yozgat', 'Zonguldak',
];

export const BOS_FATURA: Fatura = {
  tur: 'SAHIS',
  ad: '',
  soyad: '',
  telefon: '',
  tckn: '',
  adres: '',
  il: '',
  unvan: '',
  vergiNo: '',
  vergiDairesi: '',
};

export function tutar(p: Paket, d: Donem): number {
  const paket = PAKETLER[p];
  return d === 'YILLIK' ? paket.yil : paket.ay;
}

/** Ödenmiş Pro sürerken Başlangıç paketi seçilemez. */
export function baslangicKilitli(a: Pick<Abonelik, 'currentPlan' | 'trial' | 'chargesNow'>): boolean {
  return a.currentPlan === 'PRO' && !a.trial && !a.chargesNow;
}

export function tl(n: number): string {
  return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' ₺';
}

export function donemAdi(d: Donem): string {
  return d === 'YILLIK' ? 'Yıllık' : 'Aylık';
}

export function donemBirimi(d: Donem): string {
  return d === 'YILLIK' ? '/ yıl' : '/ ay';
}

export function yenileme(d: Donem): string {
  return d === 'YILLIK' ? 'Her yıl kendiliğinden yenilenir' : 'Her ay kendiliğinden yenilenir';
}

const AYLAR = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

export function tarih(iso: string | null): string {
  if (!iso) return '—';
  const [y, m, d] = iso.split('-');
  const ay = AYLAR[Number(m) - 1];
  if (!y || !ay || !d) return '—';
  return `${Number(d)} ${ay} ${y}`;
}

export function rakamlar(s: string): string {
  return s.replace(/\D/g, '');
}

/** Başındaki +90 / 0090 ne olursa olsun 05XXXXXXXXX biçimine getirir. */
export function telefonRakamlari(s: string): string {
  let d = rakamlar(s);
  if (d.startsWith('0090') && d.length === 14) d = '0' + d.slice(4);
  else if (d.startsWith('90') && d.length === 12) d = '0' + d.slice(2);
  else if (d.length === 10 && d.charAt(0) !== '0') d = '0' + d;
  return d;
}

export function telefonGecerli(s: string): boolean {
  return /^0[23458]\d{9}$/.test(telefonRakamlari(s));
}

export function tcknGecerli(s: string): boolean {
  const t = rakamlar(s);
  if (!/^[1-9]\d{10}$/.test(t)) return false;
  const d: number[] = [];
  for (let i = 0; i < 11; i++) d.push(Number(t.charAt(i)));
  const tek = d[0] + d[2] + d[4] + d[6] + d[8];
  const cift = d[1] + d[3] + d[5] + d[7];
  const onuncu = ((tek * 7 - cift) % 10 + 10) % 10;
  let ilkOn = 0;
  for (let i = 0; i < 10; i++) ilkOn += d[i];
  const onbirinci = ilkOn % 10;
  return d[9] === onuncu && d[10] === onbirinci;
}

export function vergiNoGecerli(s: string): boolean {
  const t = rakamlar(s);
  if (t.length !== 10) return false;
  const d: number[] = [];
  for (let i = 0; i < 10; i++) d.push(Number(t.charAt(i)));
  let toplam = 0;
  for (let i = 0; i < 9; i++) {
    const t2 = (d[i] + 9 - i) % 10;
    if (t2 === 0) continue;
    let v = (t2 * Math.pow(2, 9 - i)) % 9;
    if (v === 0) v = 9;
    toplam += v;
  }
  return (10 - (toplam % 10)) % 10 === d[9];
}

export function faturaHatalari(f: Fatura, onay: boolean): FaturaHatalari {
  const h: FaturaHatalari = {};
  const sirket = f.tur === 'SIRKET';

  const ad = f.ad.trim();
  if (!ad) h.ad = sirket ? 'Yetkilinin adını yazın.' : 'Adınızı yazın.';
  else if (ad.length < 2) h.ad = 'Adınız en az 2 harf olmalıdır.';
  else if (ad.length > 50) h.ad = 'En çok 50 karakter yazabilirsiniz.';

  const soyad = f.soyad.trim();
  if (!soyad) h.soyad = sirket ? 'Yetkilinin soyadını yazın.' : 'Soyadınızı yazın.';
  else if (soyad.length < 2) h.soyad = 'Soyadınız en az 2 harf olmalıdır.';
  else if (soyad.length > 50) h.soyad = 'En çok 50 karakter yazabilirsiniz.';

  const tel = f.telefon.trim();
  if (!tel || !rakamlar(tel)) h.telefon = 'Telefon numaranızı yazın.';
  else if (!telefonGecerli(tel)) h.telefon = 'Geçerli bir telefon numarası yazın (ör. 05XX XXX XX XX).';

  const tcRaw = f.tckn.trim();
  const tc = rakamlar(tcRaw);
  if (!tcRaw || !tc) h.tckn = sirket ? 'Yetkilinin TC kimlik numarasını yazın.' : 'TC kimlik numaranızı yazın.';
  else if (tc.length !== 11) h.tckn = 'TC kimlik numarası 11 haneli olmalıdır.';
  else if (!tcknGecerli(tc)) h.tckn = 'TC kimlik numarası geçersiz görünüyor. Rakamları kontrol edin.';

  const adres = f.adres.trim();
  if (!adres) h.adres = 'Fatura adresinizi yazın.';
  else if (adres.length < 10) h.adres = 'Adresi mahalle, sokak ve kapı numarasıyla yazın.';
  else if (adres.length > 300) h.adres = 'En çok 300 karakter yazabilirsiniz.';

  if (!f.il) h.il = 'İlinizi seçin.';

  const vd = f.vergiDairesi.trim();
  if (sirket && !vd) h.vergiDairesi = 'Vergi dairesini yazın.';
  else if (vd.length > 100) h.vergiDairesi = 'En çok 100 karakter yazabilirsiniz.';

  if (sirket) {
    const unvan = f.unvan.trim();
    if (!unvan) h.unvan = 'Şirket unvanını yazın.';
    else if (unvan.length > 200) h.unvan = 'En çok 200 karakter yazabilirsiniz.';

    const vnRaw = f.vergiNo.trim();
    const vn = rakamlar(vnRaw);
    if (!vnRaw || !vn) h.vergiNo = 'Vergi numarasını yazın.';
    else if (vn.length !== 10) h.vergiNo = 'Vergi numarası 10 haneli olmalıdır.';
    else if (!vergiNoGecerli(vn)) h.vergiNo = 'Vergi numarası geçersiz görünüyor. Rakamları kontrol edin.';
  }

  if (!onay) h.onay = 'Devam etmek için sözleşme onay kutusunu işaretleyin.';

  return h;
}

export function faturaSahibi(f: Fatura): string {
  if (f.tur === 'SIRKET') return f.unvan.trim();
  return `${f.ad.trim()} ${f.soyad.trim()}`.trim();
}

export function yillikKazanc(p: Paket): number {
  const paket = PAKETLER[p];
  return paket.ay * 12 - paket.yil;
}

export function epostaGecerli(s: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s.trim());
}

/** Yerel saatle bugün, yyyy-MM-dd. */
export function bugunIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function sureyi(saniye: number): string {
  const s = Math.max(0, Math.floor(saniye));
  const mm = String(Math.floor(s / 60)).padStart(2, '0');
  const ss = String(s % 60).padStart(2, '0');
  return `${mm}:${ss}`;
}
