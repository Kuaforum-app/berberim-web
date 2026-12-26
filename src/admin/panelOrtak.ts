import type { AdminBusiness, AuditEntry, InvoiceProfile, PaymentMethod, Plan } from './adminApi';

export interface FazlaKart { kayit: AuditEntry; isletme: AdminBusiness | null; ad: string; sebep: string }

export type Durum = 'denemede' | 'ucretli' | 'suresi_doldu' | 'durduruldu' | 'odeme_hatasi';
export type Filtre = 'tumu' | Durum | 'yayinda_degil';

export interface Ilgi {
  isletme: AdminBusiness;
  onem: 'warn' | 'clay' | 'danger';
  rozetler: { sinif: 'yp-badge-warn' | 'yp-badge-denemede' | 'yp-badge-suresi_doldu' | 'yp-badge-odeme_hatasi'; metin: string }[];
  sebep: string;
}

export const FIYATLAR: Record<Plan, { ay: number; yil: number }> = {
  BASLANGIC: { ay: 599, yil: 5990 },
  PRO: { ay: 1199, yil: 11990 },
};

const MONTHS_TR = [
  'Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran',
  'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık',
];

const MONTHS_LOCATIVE = [
  "Ocak'ta", "Şubat'ta", "Mart'ta", "Nisan'da", "Mayıs'ta", "Haziran'da",
  "Temmuz'da", "Ağustos'ta", "Eylül'de", "Ekim'de", "Kasım'da", "Aralık'ta",
];

const GUNLER = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];

const PLAN_AD: Record<string, string> = { BASLANGIC: 'Başlangıç', PRO: 'Pro' };

export function bugunIso(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function gunEkle(iso: string, gun: number): string {
  const d = new Date(iso + 'T00:00:00');
  d.setDate(d.getDate() + gun);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function gunFarki(bas: string, son: string): number {
  const a = new Date(bas + 'T00:00:00');
  const b = new Date(son + 'T00:00:00');
  return Math.round((b.getTime() - a.getTime()) / 86400000);
}

export function tarihMetni(iso: string, yil?: boolean): string {
  if (!iso) return '';
  const d = iso.slice(0, 10);
  const parts = d.split('-');
  if (parts.length !== 3) return iso;
  const y = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  return `${day} ${MONTHS_TR[m]}${yil ? ' ' + y : ''}`;
}

export function tarihBulunma(iso: string): string {
  if (!iso) return '';
  const d = iso.slice(0, 10);
  const parts = d.split('-');
  if (parts.length !== 3) return iso;
  const m = parseInt(parts[1], 10) - 1;
  const day = parseInt(parts[2], 10);
  return `${day} ${MONTHS_LOCATIVE[m]}`;
}

export function bugunUzun(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = d.getMonth();
  const day = d.getDate();
  const gun = GUNLER[d.getDay()];
  return `${day} ${MONTHS_TR[m]} ${y}, ${gun}`;
}

export function ayMetni(ay: string): string {
  const parts = ay.split('-');
  if (parts.length !== 2) return ay;
  const y = parseInt(parts[0], 10);
  const m = parseInt(parts[1], 10) - 1;
  return `${MONTHS_TR[m]} ${y}`;
}

export function tl(n: number): string {
  const v = Math.round(Number(n) || 0);
  return v.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' ₺';
}

export function sadelestir(s: string): string {
  return String(s || '')
    .toLocaleLowerCase('tr-TR')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c')
    .replace(/\s+/g, ' ')
    .trim();
}

export function telefonMetni(p: string | null): string {
  if (!p) return '—';
  let d = p.replace(/\D/g, '');
  if (d.startsWith('90') && d.length === 12) d = '0' + d.slice(2);
  else if (d.length === 10) d = '0' + d;
  if (d.length === 11) return `${d.slice(0, 4)} ${d.slice(4, 7)} ${d.slice(7, 9)} ${d.slice(9, 11)}`;
  return p;
}

export function telAdresi(p: string): string {
  let d = p.replace(/\D/g, '');
  if (d.startsWith('90') && d.length === 12) d = d.slice(2);
  if (d.startsWith('0')) d = d.slice(1);
  return 'tel:0' + d;
}

export function waAdresi(p: string): string {
  let d = p.replace(/\D/g, '');
  if (d.startsWith('90') && d.length === 12) d = d.slice(2);
  if (d.startsWith('0')) d = d.slice(1);
  return 'https://wa.me/90' + d;
}

export function durum(b: AdminBusiness): Durum {
  if (!b.active) return 'durduruldu';
  if (!b.subscriptionActive) return 'suresi_doldu';
  if (b.card?.status === 'PAST_DUE') return 'odeme_hatasi';
  if (b.trial) return 'denemede';
  return 'ucretli';
}

export function durumMetni(b: AdminBusiness): string {
  const d = durum(b);
  if (d === 'suresi_doldu') return b.trial ? 'Denemesi bitti' : 'Süresi doldu';
  if (d === 'denemede') return 'Denemede';
  if (d === 'ucretli') return 'Ücretli';
  if (d === 'odeme_hatasi') return 'Ödemesi alınamadı';
  return 'Durduruldu';
}

export function tarihNotu(b: AdminBusiness, bugun = bugunIso()): string {
  const durumB = durum(b);
  const buYil = parseInt(bugun.slice(0, 4), 10);

  if (durumB === 'odeme_hatasi' && b.card?.graceEndsOn) {
    const g = b.card.graceEndsOn.slice(0, 10);
    const gYil = parseInt(g.slice(0, 4), 10);
    return 'Ek süre sonu ' + tarihMetni(g, gYil !== buYil);
  }

  if ((durumB === 'denemede' || durumB === 'ucretli') && b.card && (b.card.status === 'SCHEDULED' || b.card.status === 'ACTIVE') && b.card.nextChargeOn) {
    const n = b.card.nextChargeOn.slice(0, 10);
    if (n >= bugun) {
      const nYil = parseInt(n.slice(0, 4), 10);
      return nYil === buYil ? tarihBulunma(n) + ' çekilecek' : tarihMetni(n, true) + ' çekim';
    }
  }

  if (!b.subscriptionEndsAt) return '—';
  const bitis = b.subscriptionEndsAt.slice(0, 10);
  const bitisYil = parseInt(bitis.slice(0, 4), 10);
  if (bitisYil !== buYil) return tarihMetni(bitis, true) + ' bitiş';
  const gun = gunFarki(bugun, bitis);
  if (gun < 0) return tarihBulunma(bitis) + ' bitti';
  return tarihBulunma(bitis) + ' bitiyor';
}

export function filtreyeUyar(b: AdminBusiness, f: Filtre): boolean {
  if (f === 'tumu') return true;
  if (f === 'yayinda_degil') return b.active && !b.published;
  return durum(b) === f;
}

export function ara(liste: AdminBusiness[], metin: string): AdminBusiness[] {
  const q = sadelestir(metin);
  if (!q) return liste;
  const qRakam = q.replace(/\D/g, '');
  const qRakamKisa = qRakam.startsWith('0') ? qRakam.slice(1) : qRakam;
  const rakamAra = qRakam.length >= 3;
  return liste.filter((b) => {
    const alanlar = [b.name, b.slug, b.ownerName ?? '', b.ownerEmail ?? ''];
    if (alanlar.some((a) => sadelestir(a).includes(q))) return true;
    if (rakamAra) {
      const tel = (b.ownerPhone ?? '').replace(/\D/g, '');
      const telKisa = tel.startsWith('0') ? tel.slice(1) : tel;
      if (telKisa.includes(qRakamKisa)) return true;
    }
    return false;
  });
}

export function ilgilenilecekler(liste: AdminBusiness[], bugun?: string): Ilgi[] {
  const bugunStr = bugun ?? bugunIso();
  const sonuc: { ilgi: Ilgi; bitis: string | null; grup: number; grace: string | null }[] = [];
  for (const b of liste) {
    if (!b.active) continue;
    const followUp = b.followUpOn ?? null;
    if (followUp && followUp > bugunStr) continue;
    const bitis = b.subscriptionEndsAt ? b.subscriptionEndsAt.slice(0, 10) : null;
    const kalan = bitis ? gunFarki(bugunStr, bitis) : null;
    const arama = followUp != null && followUp <= bugunStr;
    const durumB = durum(b);
    const suresiDoldu = durumB === 'suresi_doldu';
    const odemeHatasi = durumB === 'odeme_hatasi';
    const kartYenileniyor = b.card && (b.card.status === 'SCHEDULED' || b.card.status === 'ACTIVE' || b.card.status === 'PAST_DUE');
    const bitmekUzere = kalan != null && kalan >= 0 && kalan <= 3 && !kartYenileniyor;

    if (!arama && !suresiDoldu && !bitmekUzere && !odemeHatasi) continue;

    const rozetler: Ilgi['rozetler'] = [];
    if (arama && followUp) {
      const gecikmis = followUp < bugunStr;
      rozetler.push({ sinif: 'yp-badge-warn', metin: gecikmis ? 'Araması gecikti' : 'Bugün aranacak' });
    }
    if (suresiDoldu) {
      rozetler.push({ sinif: 'yp-badge-suresi_doldu', metin: durumMetni(b) });
    }
    if (bitmekUzere && kalan != null) {
      const deneme = b.trial;
      const metin = kalan === 0
        ? (deneme ? 'Denemesi bugün bitiyor' : 'Süresi bugün bitiyor')
        : (deneme ? `Denemesi ${kalan} gün sonra bitiyor` : `Süresi ${kalan} gün sonra bitiyor`);
      rozetler.push({ sinif: 'yp-badge-denemede', metin });
    }
    if (odemeHatasi) {
      rozetler.push({ sinif: 'yp-badge-odeme_hatasi', metin: 'Ödemesi alınamadı' });
    }

    let onem: Ilgi['onem'] = 'warn';
    if (odemeHatasi) onem = 'danger';
    else if (suresiDoldu && !arama) onem = 'clay';

    let sebep = '';
    if (odemeHatasi) {
      if (b.card?.graceEndsOn) {
        const g = b.card.graceEndsOn.slice(0, 10);
        sebep = `Karttan ödeme alınamadı, ek süre ${tarihBulunma(g)} bitiyor.`;
      } else {
        sebep = 'Karttan ödeme alınamadı.';
      }
    } else if (suresiDoldu) {
      const tarih = bitis ? tarihBulunma(bitis) : '';
      sebep = (b.trial ? 'Ücretsiz deneme' : 'Aboneliği') + (tarih ? ' ' + tarih : '') + ' bitti.';
    } else if (bitmekUzere) {
      const tarih = bitis ? tarihBulunma(bitis) : '';
      sebep = (b.trial ? 'Ücretsiz deneme' : 'Aboneliği') + (tarih ? ' ' + tarih : '') + ' bitiyor.';
    }

    if (arama && followUp) {
      const gecikmis = followUp < bugunStr;
      const aramaCumle = gecikmis ? `${tarihBulunma(followUp)} arayacaktın.` : 'Bugün için arama notun var.';
      sebep = sebep ? sebep + ' ' + aramaCumle : aramaCumle;
    }

    let grup = 1;
    if (odemeHatasi) grup = -1;
    else if (suresiDoldu || bitmekUzere) grup = 0;

    sonuc.push({
      ilgi: { isletme: b, onem, rozetler, sebep },
      bitis,
      grup,
      grace: odemeHatasi ? (b.card?.graceEndsOn?.slice(0, 10) ?? null) : null
    });
  }
  sonuc.sort((a, b) => {
    if (a.grup !== b.grup) return a.grup - b.grup;
    if (a.grup === -1) {
      const cmp = (a.grace ?? '').localeCompare(b.grace ?? '');
      if (cmp !== 0) return cmp;
    } else if (a.grup === 0) {
      const cmp = (a.bitis ?? '').localeCompare(b.bitis ?? '');
      if (cmp !== 0) return cmp;
    }
    return a.ilgi.isletme.id - b.ilgi.isletme.id;
  });
  return sonuc.map((x) => x.ilgi);
}

export function sonGorulme(iso: string | null | undefined): string {
  if (!iso) return 'Hiç girmedi';
  const d = new Date(iso);
  if (isNaN(d.getTime())) return 'Hiç girmedi';
  const bugun = new Date();
  const a = new Date(bugun.getFullYear(), bugun.getMonth(), bugun.getDate());
  const b = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const gun = Math.round((a.getTime() - b.getTime()) / 86400000);
  if (gun <= 0) return 'Bugün';
  if (gun === 1) return 'Dün';
  return `${gun} gün önce`;
}

export function yolMetni(m: PaymentMethod): string {
  switch (m) {
    case 'HAVALE': return 'Havale';
    case 'NAKIT': return 'Nakit';
    case 'KART': return 'Kart';
    default: return 'Diğer';
  }
}

export function yolIkonu(m: PaymentMethod): 'card' | 'bank' | 'cash' {
  if (m === 'KART') return 'card';
  if (m === 'HAVALE') return 'bank';
  return 'cash';
}

function abonelikCumlesi(detail: string | null): string {
  if (!detail) return 'Abonelik güncellendi';
  const parcalar = detail.split(', ').filter(Boolean);
  const cumleler: string[] = [];
  for (const p of parcalar) {
    const idx = p.indexOf('=');
    if (idx === -1) {
      cumleler.push(p);
      continue;
    }
    const key = p.slice(0, idx);
    const val = p.slice(idx + 1);
    switch (key) {
      case 'endsAt':
        cumleler.push(`Bitiş tarihi ${tarihMetni(val, true)} oldu`);
        break;
      case 'extendMonths':
        cumleler.push(`Süre ${val} ay uzadı`);
        break;
      case 'extendYears':
        cumleler.push(`Süre ${val} yıl uzadı`);
        break;
      case 'active':
        cumleler.push(val === 'true' ? 'İşletme yeniden açıldı' : 'İşletme durduruldu');
        break;
      case 'published':
        cumleler.push(val === 'true' ? 'Sayfa yayına alındı' : 'Sayfa yayından kaldırıldı');
        break;
      case 'plan':
        cumleler.push(`Paket ${PLAN_AD[val] ?? val} oldu`);
        break;
      case 'trial':
        cumleler.push(val === 'true' ? 'Denemeye alındı' : 'Denemeden çıktı');
        break;
      case 'followUpOn':
        cumleler.push(`Tekrar arama ${tarihMetni(val, true)}`);
        break;
      case 'clearFollowUp':
        if (val === 'true') cumleler.push('Tekrar arama kaldırıldı');
        else cumleler.push(p);
        break;
      default:
        cumleler.push(p);
    }
  }
  return cumleler.length ? cumleler.join(' · ') : 'Abonelik güncellendi';
}

export function islemMetni(a: AuditEntry): string {
  const d = a.detail;
  switch (a.action) {
    case 'ISLETME_ACILDI':
      return d === 'deneme' ? 'İşletme ücretsiz denemeyle açıldı' : 'İşletme açıldı';
    case 'ODEME_EKLENDI':
      return 'Ödeme kaydedildi';
    case 'ODEME_SILINDI':
      return 'Ödeme silindi';
    case 'NOT_EKLENDI':
      return 'Not eklendi';
    case 'NOT_SILINDI':
      return 'Not silindi';
    case 'PROFIL_DUZENLENDI':
      return d ? `Profil düzenlendi: ${d}` : 'Profil düzenlendi';
    case 'FOTO_YUKLENDI':
      return 'Fotoğraf yüklendi';
    case 'MEDYA_SILINDI':
      return 'Fotoğraf silindi';
    case 'ABONELIK_GUNCELLENDI':
      return abonelikCumlesi(d);
    case 'KART_FORMU':
      return d ? `Kart formu açıldı: ${d}` : 'Kart formu açıldı';
    case 'KART_BAGLANDI':
      return d ? `Kart bağlandı: ${d}` : 'Kart bağlandı';
    case 'KART_ODEMESI': {
      const m = /^([\d.]+) TL (.+), son gün (\d{4}-\d{2}-\d{2})$/.exec(d ?? '');
      if (m) return `Karttan ${tl(Number(m[1]))} çekildi: ${m[2]}, süre sonu ${tarihMetni(m[3], true)}`;
      return d ? `Karttan ödeme alındı: ${d}` : 'Karttan ödeme alındı';
    }
    case 'KART_DURDU':
      return d ? `Kart aboneliği durdu: ${d}` : 'Kart aboneliği durdu';
    case 'KART_IPTAL':
      return d ? `Kart aboneliği iptal edildi: ${d}` : 'Kart aboneliği iptal edildi';
    case 'KART_FAZLA':
      if (a.resolvedAt) return 'İkinci bir kart aboneliği açıldı, ilgilenildi' + (d ? `: ${d}` : '');
      return 'İkinci bir kart aboneliği açıldı, elle iade gerekebilir' + (d ? `: ${d}` : '');
    default:
      return a.action;
  }
}

export function hataMetni(e: unknown): string {
  if (e instanceof Error) return e.message;
  return 'Beklenmeyen hata.';
}

/** "İlgilendim" kaç gün gizler: ödemesi alınamayanda ek süre 3 gün olduğundan yalnız 1. */
export function gizlemeGunu(b: AdminBusiness): number {
  return durum(b) === 'odeme_hatasi' ? 1 : 7;
}

export function kartDurumu(b: AdminBusiness, bugun = bugunIso()): { metin: string; alt: string | null } {
  const card = b.card;
  if (card === undefined) return { metin: '—', alt: null };
  if (card === null) return { metin: 'Kart yok', alt: null };

  const status = card.status;
  const next = card.nextChargeOn;
  const grace = card.graceEndsOn;

  if (status === 'SCHEDULED') {
    return {
      metin: 'Kart bağlı',
      alt: next ? `İlk çekim ${tarihMetni(next, true)}` : null
    };
  }
  if (status === 'ACTIVE') {
    if (next && next >= bugun) {
      return {
        metin: 'Kart bağlı',
        alt: `Sonraki çekim ${tarihMetni(next, true)}`
      };
    }
    return {
      metin: 'Kart bağlı',
      alt: 'Çekimin sonucu bekleniyor'
    };
  }
  if (status === 'PAST_DUE') {
    if (grace) {
      return {
        metin: 'Ödemesi alınamadı',
        alt: `Ek süre sonu ${tarihMetni(grace, true)}, her gün yeniden deneniyor`
      };
    }
    return {
      metin: 'Ödemesi alınamadı',
      alt: 'Her gün yeniden deneniyor'
    };
  }
  if (status === 'CANCELED') {
    if (b.active && b.subscriptionActive && b.subscriptionEndsAt) {
      return {
        metin: 'Kart iptal edildi',
        alt: `${tarihMetni(b.subscriptionEndsAt, true)} gününe kadar açık`
      };
    }
    return {
      metin: 'Kart iptal edildi',
      alt: null
    };
  }
  if (status === 'STOPPED') {
    return {
      metin: 'Kart aboneliği durdu',
      alt: 'Ödeme alınamadığı için bitti'
    };
  }
  return { metin: '—', alt: null };
}

export function islemTonu(a: AuditEntry): '' | 'yp-ok' | 'yp-danger' {
  if (a.action === 'ODEME_EKLENDI' || a.action === 'KART_ODEMESI') return 'yp-ok';
  if (a.action === 'KART_DURDU') return 'yp-danger';
  if (a.action === 'KART_FAZLA' && !a.resolvedAt) return 'yp-danger';
  return '';
}

export function kisaKayitlar(liste: AuditEntry[], n = 8): AuditEntry[] {
  const ilk = liste.slice(0, n);
  const kalan = liste.slice(n).filter(x => x.action === 'KART_FAZLA' && !x.resolvedAt);
  return [...ilk, ...kalan];
}

export function fazlaKartlar(kayitlar: AuditEntry[] | undefined, liste: AdminBusiness[]): FazlaKart[] {
  if (!kayitlar) return [];
  const sonuc: FazlaKart[] = [];
  for (const kayit of kayitlar) {
    if (kayit.resolvedAt) continue;
    const isletme = liste.find((b) => b.id === kayit.businessId) ?? null;
    const ad = isletme?.name ?? kayit.businessName ?? 'Silinmiş işletme';
    const sebep = `${tarihBulunma(kayit.createdAt)} ikinci bir kart aboneliği açıldı. iyzico panelinde çekim var mı bak, varsa elle iade et.`;
    sonuc.push({ kayit, isletme, ad, sebep });
  }
  return sonuc;
}

export function faturaSatirlari(p: InvoiceProfile): { ad: string; deger: string }[] {
  const satirlar: { ad: string; deger: string }[] = [];
  const add = (ad: string, deger: string | null | undefined) => {
    if (deger && deger.trim() !== '') {
      satirlar.push({ ad, deger: deger.trim() });
    }
  };

  if (p.type === 'SIRKET') {
    add('Fatura türü', 'Şirket');
    add('Unvan', p.companyTitle);
    add('Vergi no', p.taxNumber);
    add('Vergi dairesi', p.taxOffice);
    add('Yetkili', `${p.firstName} ${p.lastName}`.trim());
    add('Telefon', telefonMetni(p.phone));
    add('Adres', p.address);
    add('Şehir', p.city);
  } else {
    add('Fatura türü', 'Şahıs');
    add('Ad soyad', `${p.firstName} ${p.lastName}`.trim());
    add('Vergi no', p.taxNumber);
    add('Vergi dairesi', p.taxOffice);
    add('Telefon', telefonMetni(p.phone));
    add('Adres', p.address);
    add('Şehir', p.city);
  }
  return satirlar;
}

export function faturaMetni(p: InvoiceProfile): string {
  return faturaSatirlari(p).map(s => `${s.ad}: ${s.deger}`).join('\n');
}
