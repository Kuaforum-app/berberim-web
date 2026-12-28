import type { BusinessAudience, BusinessCategory } from './types';

/** İşletme türleri: sıra ve adlar mobil uygulamadaki seçimle aynı. `slug` adres çubuğunda (?tur=kuafor). */
export const CATEGORIES: { value: BusinessCategory; label: string; slug: string; image: string }[] = [
  { value: 'KUAFOR', label: 'Kuaför', slug: 'kuafor', image: '/media/tur-kuafor.webp' },
  { value: 'GUZELLIK', label: 'Güzellik salonu', slug: 'guzellik', image: '/media/tur-guzellik.webp' },
  { value: 'MASAJ_SPA', label: 'Masaj ve spa', slug: 'masaj', image: '/media/tur-spa.webp' },
  { value: 'NAIL_ART', label: 'Nail art', slug: 'nail-art', image: '/media/tur-tirnak.webp' },
];

/** Müşterinin cinsiyet cevabı (?cinsiyet=kadin). */
export type Gender = 'KADIN' | 'ERKEK' | 'BELIRTMIYOR';

export const GENDERS: { value: Gender; label: string; slug: string }[] = [
  { value: 'KADIN', label: 'Kadın', slug: 'kadin' },
  { value: 'ERKEK', label: 'Erkek', slug: 'erkek' },
  { value: 'BELIRTMIYOR', label: 'Belirtmek istemiyorum', slug: 'belirtmiyor' },
];

const AUDIENCE_LABEL: Record<BusinessAudience, string> = { KADIN: 'Kadın', ERKEK: 'Erkek', KARMA: 'Kadın ve erkek' };

/** "Kuaför · Erkek" gibi kısa etiket; bilgi girilmemişse boş. */
export function kindLabel(category: BusinessCategory | null, audience: BusinessAudience | null): string {
  const c = CATEGORIES.find((x) => x.value === category)?.label;
  const a = audience ? AUDIENCE_LABEL[audience] : undefined;
  return [c, a].filter(Boolean).join(' · ');
}

/**
 * Müşteriye gösterilir mi:
 *  - Kadın: kadına ya da herkese hizmet veren işletmeler
 *  - Erkek: erkeğe ya da herkese hizmet veren işletmeler
 *  - Belirtmek istemiyorum: yalnız hem kadına hem erkeğe hizmet verenler
 * Türü ya da kitlesi girilmemiş işletme bu akışta görünmez (uygulamadan girince listeye düşer).
 */
export function matchesFilter(
  b: { category: BusinessCategory | null; audience: BusinessAudience | null },
  category: BusinessCategory,
  gender: Gender,
): boolean {
  if (b.category !== category || !b.audience) return false;
  if (b.audience === 'KARMA') return true;
  return b.audience === gender;
}
