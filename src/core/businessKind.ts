import type { BusinessAudience, BusinessCategory } from './types';

/** İşletme türleri: sıra ve adlar mobil uygulamadaki seçimle aynı. `slug` adres çubuğunda (?tur=kuafor). */
export const CATEGORIES: { value: BusinessCategory; label: string; slug: string }[] = [
  { value: 'KUAFOR', label: 'Kuaför', slug: 'kuafor' },
  { value: 'GUZELLIK', label: 'Güzellik salonu', slug: 'guzellik' },
  { value: 'MASAJ_SPA', label: 'Masaj ve spa', slug: 'masaj' },
];

/** Kitle filtresi: "Karma" (kadın ve erkek) işletme iki filtrede de görünür. */
export const AUDIENCES: { value: Exclude<BusinessAudience, 'KARMA'>; label: string; slug: string }[] = [
  { value: 'KADIN', label: 'Kadın', slug: 'kadin' },
  { value: 'ERKEK', label: 'Erkek', slug: 'erkek' },
];

const AUDIENCE_LABEL: Record<BusinessAudience, string> = { KADIN: 'Kadın', ERKEK: 'Erkek', KARMA: 'Kadın ve erkek' };

/** "Kuaför · Erkek" gibi kısa etiket; bilgi girilmemişse boş. */
export function kindLabel(category: BusinessCategory | null, audience: BusinessAudience | null): string {
  const c = CATEGORIES.find((x) => x.value === category)?.label;
  const a = audience ? AUDIENCE_LABEL[audience] : undefined;
  return [c, a].filter(Boolean).join(' · ');
}

/** Filtreye uyuyor mu. Türü/kitlesi girilmemiş işletme yalnız "Tümü"nde görünür. */
export function matchesFilter(
  b: { category: BusinessCategory | null; audience: BusinessAudience | null },
  category: BusinessCategory | null,
  audience: Exclude<BusinessAudience, 'KARMA'> | null,
): boolean {
  if (category && b.category !== category) return false;
  if (audience && b.audience !== audience && b.audience !== 'KARMA') return false;
  return true;
}
