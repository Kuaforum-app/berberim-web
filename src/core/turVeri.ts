export type TurAnahtar = 'kuafor' | 'guzellik' | 'spa' | 'nail';

export interface TurBilgi {
  anahtar: TurAnahtar;
  yol: string;
  ad: string;
  baslik: string;
  basVurgusuz: string;
  basVurgulu: string;
  aciklama: string;
  seo: string;
  temaRengi: string;
}

export const TURLER: readonly TurBilgi[] = [
  {
    anahtar: 'kuafor',
    yol: '/kuafor',
    ad: 'Kuaför',
    baslik: 'Kuaför randevu sistemi | HadiBakıma',
    basVurgusuz: 'Boya da kesim de ',
    basVurgulu: 'birbirine girmesin',
    aciklama: 'Müşteriniz boş saati ister; randevu süresini onaylarken siz belirlersiniz.',
    seo: 'HadiBakıma ile kuaförler için online randevu sistemi. Müşteriniz uygulama indirmeden boş saati ister, siz telefonunuzdan onaylarsınız. İlk ay ücretsiz.',
    temaRengi: '#150F0C',
  },
  {
    anahtar: 'guzellik',
    yol: '/guzellik-salonu',
    ad: 'Güzellik salonu',
    baslik: 'Güzellik salonu randevu sistemi | HadiBakıma',
    basVurgusuz: 'Her hizmet ',
    basVurgulu: 'doğru personele yazılsın',
    aciklama: 'Müşteriniz hizmeti seçtiğinde yalnız o işlemi yapan personelinizi görür.',
    seo: 'HadiBakıma ile güzellik salonları için online randevu sistemi. Müşteriniz uygulama indirmeden boş saati ister, siz telefonunuzdan onaylarsınız. İlk ay ücretsiz.',
    temaRengi: '#EFE0D5',
  },
  {
    anahtar: 'spa',
    yol: '/spa-masaj',
    ad: 'Spa ve masaj',
    baslik: 'Spa ve masaj randevu sistemi | HadiBakıma',
    basVurgusuz: 'Seanstayken ',
    basVurgulu: 'telefona koşmayın',
    aciklama: 'Müşteriniz boş saati seçip ister; siz uygun olunca onaylarsınız.',
    seo: 'HadiBakıma ile spa ve masaj işletmeleri için online randevu sistemi. Müşteriniz uygulama indirmeden boş saati ister, siz telefonunuzdan onaylarsınız. İlk ay ücretsiz.',
    temaRengi: '#111714',
  },
  {
    anahtar: 'nail',
    yol: '/nail-art',
    ad: 'Nail art',
    baslik: 'Nail art randevu sistemi | HadiBakıma',
    basVurgusuz: 'Beğenilen tırnak ',
    basVurgulu: 'randevuya dönüşsün',
    aciklama: 'Müşteriniz beğendiği işinize dokunup aynı hizmet için randevu ister.',
    seo: 'HadiBakıma ile nail art stüdyoları için online randevu sistemi. Müşteriniz uygulama indirmeden boş saati ister, siz telefonunuzdan onaylarsınız. İlk ay ücretsiz.',
    temaRengi: '#191014',
  },
];

export function sureKisa(dk: number): string {
  if (dk < 60) return `${dk} dk`;
  if (dk % 60 === 0) return `${dk / 60} sa`;
  const saat = Math.floor(dk / 60);
  const kalan = dk % 60;
  if (kalan === 30) return `${saat},5 sa`;
  return `${saat} sa ${kalan} dk`;
}

export function sureUzun(dk: number): string {
  if (dk < 60) return `${dk} dk`;
  if (dk % 60 === 0) return `${dk / 60} saat`;
  const saat = Math.floor(dk / 60);
  const kalan = dk % 60;
  if (kalan === 30) return `${saat},5 saat`;
  return `${saat} saat ${kalan} dk`;
}

export function bitisSaati(dk: number): string {
  const toplam = 15 * 60 + dk;
  const saat = Math.floor(toplam / 60);
  const dakika = toplam % 60;
  return `${String(saat).padStart(2, '0')}:${String(dakika).padStart(2, '0')}`;
}

const KISA_GUNLER = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
const UZUN_GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const AYLAR = [
  'Ocak',
  'Şubat',
  'Mart',
  'Nisan',
  'Mayıs',
  'Haziran',
  'Temmuz',
  'Ağustos',
  'Eylül',
  'Ekim',
  'Kasım',
  'Aralık',
];

export function ornekGunler(bugun: Date): { kisa: string; gun: number; uzun: string; kapali: boolean }[] {
  const gunler: { kisa: string; gun: number; uzun: string; kapali: boolean }[] = [];
  for (let i = 0; i < 4; i += 1) {
    const tarih = new Date(bugun.getFullYear(), bugun.getMonth(), bugun.getDate() + i);
    const haftaGunu = tarih.getDay();
    gunler.push({
      kisa: KISA_GUNLER[haftaGunu],
      gun: tarih.getDate(),
      uzun: `${UZUN_GUNLER[haftaGunu]}, ${tarih.getDate()} ${AYLAR[tarih.getMonth()]}`,
      kapali: haftaGunu === 0,
    });
  }
  return gunler;
}

export function ornekSecili(gunler: readonly { kapali: boolean }[]): number {
  if (!gunler[2] || gunler[2].kapali) return 1;
  return 2;
}
