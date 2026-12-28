/** Hizmetin adına göre simge (fotoğrafı olmayan hizmetlerde). Yalnız dekoratif; sıra önemli, ilk eşleşen kazanır. */
import type { BusinessCategory } from './types';

export type HizmetIkonu = 'scissors' | 'droplet' | 'wind' | 'eye' | 'hand' | 'face' | 'palette' | 'leaf' | 'sparkle';

const KURALLAR: [RegExp, HizmetIkonu][] = [
  [/masaj|spa|aroma|refleks|hamam|kese|sıcak taş/, 'leaf'],
  [/manikür|pedikür|tırnak|oje|nail/, 'hand'],
  [/kaş|kirpik/, 'eye'],
  [/boya|röfle|ombre|balyaj|renk/, 'palette'],
  [/yıka|keratin|saç bakım|saç maske/, 'droplet'],
  [/fön|şekillen|maşa/, 'wind'],
  [/cilt|yüz|maske|peeling|makyaj/, 'face'],
  [/saç|sakal|tıraş|traş|kesim/, 'scissors'],
];

export function hizmetIkonu(ad: string, kategori?: BusinessCategory | null): HizmetIkonu {
  const lower = ad.toLocaleLowerCase('tr-TR');
  for (const [regex, ikon] of KURALLAR) {
    if (regex.test(lower)) {
      return ikon;
    }
  }
  if (kategori === 'KUAFOR') {
    return 'scissors';
  }
  if (kategori === 'MASAJ_SPA') {
    return 'leaf';
  }
  if (kategori === 'NAIL_ART') {
    return 'hand';
  }
  return 'sparkle';
}
