export type SihirbazTur = 'kuafor' | 'guzellik' | 'spa' | 'nail';

export interface SihirbazHizmet {
  readonly name: string;
  readonly dur: string;
}

export interface SihirbazTurVeri {
  readonly key: SihirbazTur;
  readonly label: string;
  readonly hint: string;
  readonly img: string;
  readonly samples: readonly [string, string, string];
  readonly services: readonly SihirbazHizmet[];
}

export const SIHIRBAZ_TUR_SIRASI: readonly SihirbazTur[] = ['kuafor', 'guzellik', 'spa', 'nail'];

export const VARSAYILAN_HIZMET_SECIMI: readonly number[] = [0, 1, 2];

export const SIHIRBAZ_VERI: Record<SihirbazTur, SihirbazTurVeri> = {
  kuafor: {
    key: 'kuafor',
    label: 'Kuaför',
    hint: 'Kesim, fön, boya',
    img: '/media/tur-kuafor.webp',
    samples: ['Atölye Mira', 'Salon Deniz', 'Kuzey Kuaför'],
    services: [
      { name: 'Saç kesimi', dur: '45 dk' },
      { name: 'Fön ve şekillendirme', dur: '30 dk' },
      { name: 'Dip boya', dur: '75 dk' },
      { name: 'Ombre ve balyaj', dur: '150 dk' },
      { name: 'Keratin bakım', dur: '90 dk' },
      { name: 'Sakal tasarımı', dur: '25 dk' },
    ],
  },
  guzellik: {
    key: 'guzellik',
    label: 'Güzellik salonu',
    hint: 'Cilt, kaş, kirpik',
    img: '/media/tur-guzellik.webp',
    samples: ['Lina Güzellik', 'Sade Stüdyo', 'Vela Estetik'],
    services: [
      { name: 'Medikal cilt bakımı', dur: '60 dk' },
      { name: 'Kaş laminasyonu', dur: '40 dk' },
      { name: 'Kirpik lifting', dur: '45 dk' },
      { name: 'İpek kirpik', dur: '90 dk' },
      { name: 'Hydrafacial bakım', dur: '50 dk' },
      { name: 'Kalıcı makyaj', dur: '120 dk' },
    ],
  },
  spa: {
    key: 'spa',
    label: 'Spa ve masaj',
    hint: 'Masaj ve terapi',
    img: '/media/tur-spa.webp',
    samples: ['Sakin Spa', 'Ritim Masaj', 'Denge Wellness'],
    services: [
      { name: 'Aromaterapi masajı', dur: '60 dk' },
      { name: 'Derin doku masajı', dur: '50 dk' },
      { name: 'Refleksoloji', dur: '40 dk' },
      { name: 'Sıcak taş masajı', dur: '75 dk' },
      { name: 'Bali masajı', dur: '60 dk' },
      { name: 'Baş ve boyun masajı', dur: '30 dk' },
    ],
  },
  nail: {
    key: 'nail',
    label: 'Nail art',
    hint: 'Kalıcı oje, jel',
    img: '/media/tur-tirnak.webp',
    samples: ['Nude Nail Studio', 'İnci Tırnak', 'Fiora Nails'],
    services: [
      { name: 'Kalıcı oje', dur: '45 dk' },
      { name: 'Jel protez tırnak', dur: '90 dk' },
      { name: 'Rus manikürü', dur: '40 dk' },
      { name: 'Nail art tasarım', dur: '30 dk' },
      { name: 'Pedikür bakımı', dur: '50 dk' },
      { name: 'Jel yenileme', dur: '60 dk' },
    ],
  },
};

const TR_MAP: Record<string, string> = {
  ç: 'c', ğ: 'g', ı: 'i', ö: 'o', ş: 's', ü: 'u',
  Ç: 'c', Ğ: 'g', İ: 'i', I: 'i', Ö: 'o', Ş: 's', Ü: 'u',
};

export function slugOlustur(ad: string): string {
  let s = '';
  for (const ch of ad) {
    s += TR_MAP[ch] ?? ch;
  }
  s = s.toLowerCase();
  s = s.replace(/[^a-z0-9]+/g, '-');
  s = s.replace(/^-+|-+$/g, '');
  return s || 'isletmeniz';
}
