/** Satış sayfasındaki örnek işletme sayfası verisi (masaüstü telefon + /deneyin). Temsilidir. */
export type Tur = 'kuafor' | 'guzellik' | 'spa';

export const TUR_LIST: readonly Tur[] = ['kuafor', 'guzellik', 'spa'];

export const TUR_LABELS: Record<Tur, string> = {
  kuafor: 'Kuaför',
  guzellik: 'Güzellik salonu',
  spa: 'Masaj ve spa',
};

export const HIZMETLER: Record<Tur, { title: string; meta: string }[]> = {
  kuafor: [
    { title: 'Saç kesimi', meta: '45 dk' },
    { title: 'Fön ve şekillendirme', meta: '30 dk' },
    { title: 'Saç boyama', meta: '90 dk' },
  ],
  guzellik: [
    { title: 'Cilt bakımı', meta: '60 dk' },
    { title: 'Kaş tasarımı', meta: '30 dk' },
    { title: 'Manikür', meta: '45 dk' },
  ],
  spa: [
    { title: 'Aromaterapi masajı', meta: '60 dk' },
    { title: 'Derin doku masajı', meta: '50 dk' },
    { title: 'Refleksoloji', meta: '40 dk' },
  ],
};
