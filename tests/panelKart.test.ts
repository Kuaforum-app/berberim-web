import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  gizlemeGunu, kartDurumu, durum, durumMetni, filtreyeUyar, tarihNotu, ilgilenilecekler,
  islemMetni, islemTonu, kisaKayitlar, faturaSatirlari, faturaMetni, telefonMetni,
} from '../src/admin/panelOrtak.ts';
import type { AdminBusiness, AuditEntry, InvoiceProfile } from '../src/admin/adminApi.ts';

function b(partial: Partial<AdminBusiness>): AdminBusiness {
  return {
    id: 1, name: 'Test', slug: 'test', publicUrl: '', ownerName: null, ownerEmail: null,
    ownerPhone: null, staffCount: 0, active: true, subscriptionEndsAt: null,
    subscriptionActive: true, trial: false, createdAt: '', published: true,
    appointmentsLast30Days: 0, ...partial,
  };
}

function a(action: string, detail: string | null): AuditEntry {
  return { id: 1, actor: '', businessId: null, businessName: null, action, detail, createdAt: '' };
}

test('kartDurumu: bütün hâller', () => {
  assert.deepEqual(kartDurumu(b({}), '2026-12-25'), { metin: '—', alt: null });
  assert.deepEqual(kartDurumu(b({ card: null }), '2026-12-25'), { metin: 'Kart yok', alt: null });
  assert.deepEqual(kartDurumu(b({ card: { status: 'SCHEDULED', nextChargeOn: '2027-01-10', graceEndsOn: null } }), '2026-12-25'), { metin: 'Kart bağlı', alt: 'İlk çekim 10 Ocak 2027' });
  assert.deepEqual(kartDurumu(b({ card: { status: 'SCHEDULED', nextChargeOn: null, graceEndsOn: null } }), '2026-12-25'), { metin: 'Kart bağlı', alt: null });
  assert.deepEqual(kartDurumu(b({ card: { status: 'ACTIVE', nextChargeOn: '2027-01-10', graceEndsOn: null } }), '2026-12-25'), { metin: 'Kart bağlı', alt: 'Sonraki çekim 10 Ocak 2027' });
  assert.deepEqual(kartDurumu(b({ card: { status: 'ACTIVE', nextChargeOn: '2026-12-20', graceEndsOn: null } }), '2026-12-25'), { metin: 'Kart bağlı', alt: 'Çekimin sonucu bekleniyor' });
  assert.deepEqual(kartDurumu(b({ card: { status: 'PAST_DUE', nextChargeOn: null, graceEndsOn: '2027-01-10' } }), '2026-12-25'), { metin: 'Ödemesi alınamadı', alt: 'Ek süre sonu 10 Ocak 2027, her gün yeniden deneniyor' });
  assert.deepEqual(kartDurumu(b({ card: { status: 'PAST_DUE', nextChargeOn: null, graceEndsOn: null } }), '2026-12-25'), { metin: 'Ödemesi alınamadı', alt: 'Her gün yeniden deneniyor' });
  assert.deepEqual(kartDurumu(b({ active: true, subscriptionActive: true, subscriptionEndsAt: '2027-01-10', card: { status: 'CANCELED', nextChargeOn: null, graceEndsOn: null } }), '2026-12-25'), { metin: 'Kart iptal edildi', alt: '10 Ocak 2027 gününe kadar açık' });
  assert.deepEqual(kartDurumu(b({ active: false, subscriptionActive: false, subscriptionEndsAt: null, card: { status: 'CANCELED', nextChargeOn: null, graceEndsOn: null } }), '2026-12-25'), { metin: 'Kart iptal edildi', alt: null });
  assert.deepEqual(kartDurumu(b({ card: { status: 'STOPPED', nextChargeOn: null, graceEndsOn: null } }), '2026-12-25'), { metin: 'Kart aboneliği durdu', alt: 'Ödeme alınamadığı için bitti' });
});

test('gizlemeGunu: ödemesi alınamayan 1 gün, ötekiler 7 gün', () => {
  assert.equal(gizlemeGunu(b({ card: { status: 'PAST_DUE', nextChargeOn: null, graceEndsOn: '2027-01-10' } })), 1);
  assert.equal(gizlemeGunu(b({ card: { status: 'ACTIVE', nextChargeOn: '2027-01-10', graceEndsOn: null } })), 7);
  assert.equal(gizlemeGunu(b({})), 7);
});

test('durum / durumMetni / filtreyeUyar: PAST_DUE', () => {
  const b1 = b({ card: { status: 'PAST_DUE', nextChargeOn: null, graceEndsOn: null } });
  assert.equal(durum(b1), 'odeme_hatasi');
  assert.equal(durumMetni(b1), 'Ödemesi alınamadı');
  assert.equal(filtreyeUyar(b1, 'odeme_hatasi'), true);
});

test('PAST_DUE: durdurulmuş ve süresi dolmuşta önceki durum değişmez', () => {
  const durdurulmus = b({ active: false, card: { status: 'PAST_DUE', nextChargeOn: null, graceEndsOn: null } });
  assert.equal(durum(durdurulmus), 'durduruldu');
  const suresiDoldu = b({ subscriptionActive: false, card: { status: 'PAST_DUE', nextChargeOn: null, graceEndsOn: null } });
  assert.equal(durum(suresiDoldu), 'suresi_doldu');
});

test('tarihNotu: odeme_hatasi aynı yıl ve farklı yıl', () => {
  const ayniYil = b({ card: { status: 'PAST_DUE', nextChargeOn: null, graceEndsOn: '2026-12-30' } });
  assert.equal(tarihNotu(ayniYil, '2026-12-25'), 'Ek süre sonu 30 Aralık');
  const farkliYil = b({ card: { status: 'PAST_DUE', nextChargeOn: null, graceEndsOn: '2027-01-10' } });
  assert.equal(tarihNotu(farkliYil, '2026-12-25'), 'Ek süre sonu 10 Ocak 2027');
});

test('tarihNotu: denemede/ucretli kart SCHEDULED/ACTIVE aynı yıl ve farklı yıl', () => {
  const ayniYil = b({ trial: true, card: { status: 'SCHEDULED', nextChargeOn: '2026-12-30', graceEndsOn: null } });
  assert.equal(tarihNotu(ayniYil, '2026-12-25'), '30 Aralık\'ta çekilecek');
  const farkliYil = b({ card: { status: 'ACTIVE', nextChargeOn: '2027-01-10', graceEndsOn: null } });
  assert.equal(tarihNotu(farkliYil, '2026-12-25'), '10 Ocak 2027 çekim');
});

test('ilgilenilecekler: PAST_DUE en önde, rozet/onem/sebep', () => {
  const list = [
    b({ id: 2, subscriptionActive: false, subscriptionEndsAt: '2026-12-20T00:00:00' }),
    b({ id: 1, card: { status: 'PAST_DUE', nextChargeOn: null, graceEndsOn: '2027-01-10' } }),
  ];
  const r = ilgilenilecekler(list, '2026-12-25');
  assert.equal(r.length, 2);
  assert.equal(r[0].isletme.id, 1);
  assert.equal(r[0].onem, 'danger');
  assert.equal(r[0].rozetler[0].sinif, 'yp-badge-odeme_hatasi');
  assert.equal(r[0].rozetler[0].metin, 'Ödemesi alınamadı');
  assert.equal(r[0].sebep, 'Karttan ödeme alınamadı, ek süre 10 Ocak\'ta bitiyor.');
});

test('ilgilenilecekler: ACTIVE kartlı ve 2 gün kalan listede yok', () => {
  const list = [b({ subscriptionEndsAt: '2026-12-27T00:00:00', card: { status: 'ACTIVE', nextChargeOn: '2027-01-10', graceEndsOn: null } })];
  assert.equal(ilgilenilecekler(list, '2026-12-25').length, 0);
});

test('ilgilenilecekler: kart null ve 2 gün kalan listede var', () => {
  const list = [b({ subscriptionEndsAt: '2026-12-27T00:00:00', card: null })];
  assert.equal(ilgilenilecekler(list, '2026-12-25').length, 1);
});

test('islemMetni: altı kod ve KART_ODEMESI tanınmayan biçim', () => {
  assert.equal(islemMetni(a('KART_FORMU', 'x')), 'Kart formu açıldı: x');
  assert.equal(islemMetni(a('KART_BAGLANDI', 'x')), 'Kart bağlandı: x');
  assert.equal(islemMetni(a('KART_ODEMESI', '1199.00 TL Pro aylık, son gün 2027-04-10')), 'Karttan 1.199 ₺ çekildi: Pro aylık, süre sonu 10 Nisan 2027');
  assert.equal(islemMetni(a('KART_ODEMESI', 'bilinmeyen')), 'Karttan ödeme alındı: bilinmeyen');
  assert.equal(islemMetni(a('KART_DURDU', 'x')), 'Kart aboneliği durdu: x');
  assert.equal(islemMetni(a('KART_IPTAL', 'x')), 'Kart aboneliği iptal edildi: x');
  assert.equal(islemMetni(a('KART_FAZLA', 'x')), 'İkinci bir kart aboneliği açıldı, elle iade gerekebilir: x');
});

test('islemTonu', () => {
  assert.equal(islemTonu(a('ODEME_EKLENDI', null)), 'yp-ok');
  assert.equal(islemTonu(a('KART_ODEMESI', null)), 'yp-ok');
  assert.equal(islemTonu(a('KART_DURDU', null)), 'yp-danger');
  assert.equal(islemTonu(a('KART_FAZLA', null)), 'yp-danger');
  assert.equal(islemTonu(a('NOT_EKLENDI', null)), '');
});

test('kisaKayitlar: 10 kayıt, 10.su KART_FAZLA → 9 kayıt', () => {
  const liste: AuditEntry[] = [];
  for (let i = 1; i <= 10; i++) {
    liste.push(a(i === 10 ? 'KART_FAZLA' : 'NOT_EKLENDI', null));
  }
  const r = kisaKayitlar(liste, 8);
  assert.equal(r.length, 9);
  assert.equal(r[8].action, 'KART_FAZLA');
});

test('faturaSatirlari / faturaMetni: şirket ve şahıs (boş satır yok)', () => {
  const sirket: InvoiceProfile = {
    type: 'SIRKET', firstName: 'Ali', lastName: 'Veli', companyTitle: 'Örnek Ltd. Şti.',
    taxNumber: '1234567890', taxOffice: 'Kadıköy', phone: '+905321234567', address: 'Cadde 1', city: 'İstanbul', updatedAt: ''
  };
  const s = faturaSatirlari(sirket);
  assert.equal(s.length, 8);
  assert.equal(s[0].ad, 'Fatura türü');
  assert.equal(s[0].deger, 'Şirket');
  assert.equal(s[1].ad, 'Unvan');
  assert.equal(s[1].deger, 'Örnek Ltd. Şti.');
  assert.equal(s[4].ad, 'Yetkili');
  assert.equal(s[4].deger, 'Ali Veli');
  assert.equal(s[5].ad, 'Telefon');
  assert.equal(s[5].deger, '0532 123 45 67');
  assert.equal(faturaMetni(sirket), 'Fatura türü: Şirket\nUnvan: Örnek Ltd. Şti.\nVergi no: 1234567890\nVergi dairesi: Kadıköy\nYetkili: Ali Veli\nTelefon: 0532 123 45 67\nAdres: Cadde 1\nŞehir: İstanbul');

  const sahis: InvoiceProfile = {
    type: 'SAHIS', firstName: 'Ayşe', lastName: 'Yılmaz', companyTitle: null,
    taxNumber: '9876543210', taxOffice: null, phone: '05321234567', address: 'Sokak 2', city: 'Ankara', updatedAt: ''
  };
  const sh = faturaSatirlari(sahis);
  assert.equal(sh.length, 6);
  assert.equal(sh[0].ad, 'Fatura türü');
  assert.equal(sh[0].deger, 'Şahıs');
  assert.equal(sh[1].ad, 'Ad soyad');
  assert.equal(sh[1].deger, 'Ayşe Yılmaz');
  assert.equal(sh[2].ad, 'Vergi no');
  assert.equal(sh[2].deger, '9876543210');
  assert.equal(sh[3].ad, 'Telefon');
  assert.equal(sh[3].deger, '0532 123 45 67');
  assert.equal(faturaMetni(sahis), 'Fatura türü: Şahıs\nAd soyad: Ayşe Yılmaz\nVergi no: 9876543210\nTelefon: 0532 123 45 67\nAdres: Sokak 2\nŞehir: Ankara');
});

test('telefonMetni: +905321234567', () => {
  assert.equal(telefonMetni('+905321234567'), '0532 123 45 67');
});
