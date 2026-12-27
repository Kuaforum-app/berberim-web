const WHATSAPP = 'https://wa.me/905531804187?text=';

export function kurulumHref(ad = '', tur = ''): string {
  // Yarım kalmış emoji (karakter sınırında bölünen) encodeURIComponent'i hata verdirir; önce atılır.
  const temizAd = ad.replace(/\p{Surrogate}/gu, '').trim().replace(/\s+/g, ' ');
  let mesaj = 'Merhaba, HadiBakıma için ücretsiz kurulum istiyorum.';
  if (temizAd) {
    mesaj += ` İşletme adı: ${temizAd}.`;
  }
  if (tur) {
    mesaj += ` Tür: ${tur}.`;
  }
  return WHATSAPP + encodeURIComponent(mesaj);
}

export function soruHref(): string {
  return WHATSAPP + encodeURIComponent('Merhaba, HadiBakıma hakkında bir sorum var.');
}

export function basHarfler(ad: string): string {
  const temiz = ad.trim().replace(/[^\p{L}\p{N}\s]+/gu, ' ').trim();
  if (!temiz) {
    return 'İA';
  }
  const parcalar = temiz.split(/\s+/).filter(Boolean);
  if (parcalar.length >= 2) {
    const ilk = Array.from(parcalar[0])[0] || '';
    const ikinci = Array.from(parcalar[1])[0] || '';
    return (ilk + ikinci).toLocaleUpperCase('tr-TR');
  }
  const karakterler = Array.from(parcalar[0]);
  return ((karakterler[0] || '') + (karakterler[1] || '')).toLocaleUpperCase('tr-TR');
}
