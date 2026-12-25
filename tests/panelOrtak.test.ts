import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  durum, durumMetni, ara, ilgilenilecekler, islemMetni, tl, tarihBulunma,
  telefonMetni, telAdresi, waAdresi, gunEkle,
} from '../src/admin/panelOrtak.ts';
import type { AdminBusiness, AuditEntry } from '../src/admin/adminApi.ts';

function b(partial: Partial<AdminBusiness>): AdminBusiness {
  return {
    id: 1, name: 'Test', slug: 'test', publicUrl: '', ownerName: null, ownerEmail: null,
    ownerPhone: null, staffCount: 0, active: true, subscriptionEndsAt: null,
    subscriptionActive: true, trial: false, createdAt: '', published: true,
    appointmentsLast30Days: 0, ...partial,
  };
}

test('durum: dörtlü', () => {
  assert.equal(durum(b({ active: false })), 'durduruldu');
  assert.equal(durum(b({ subscriptionActive: false })), 'suresi_doldu');
  assert.equal(durum(b({ trial: true })), 'denemede');
  assert.equal(durum(b({})), 'ucretli');
});

test('durumMetni: suresi_doldu trial ayrımı', () => {
  assert.equal(durumMetni(b({ subscriptionActive: false, trial: true })), 'Denemesi bitti');
  assert.equal(durumMetni(b({ subscriptionActive: false, trial: false })), 'Süresi doldu');
});

test('ara: Türkçe harf sadeleştirme', () => {
  const list = [b({ name: 'Işıl Kuaför' })];
  assert.equal(ara(list, 'isil').length, 1);
});

test('ara: telefon rakamı (0 başı atılır)', () => {
  const list = [b({ ownerPhone: '05321234567' })];
  assert.equal(ara(list, '5321234567').length, 1);
});

test('ara: boş metin hepsini döndürür', () => {
  const list = [b({ id: 1 }), b({ id: 2 })];
  assert.equal(ara(list, '').length, 2);
});

test('ilgilenilecekler: ertelenmiş arama hariç', () => {
  const list = [b({ followUpOn: '2026-12-30' })];
  assert.equal(ilgilenilecekler(list, '2026-12-25').length, 0);
});

test('ilgilenilecekler: süresi dolmuş dahil, rozet ve sebep', () => {
  const list = [b({ subscriptionActive: false, subscriptionEndsAt: '2026-12-22T00:00:00', trial: true })];
  const r = ilgilenilecekler(list, '2026-12-25');
  assert.equal(r.length, 1);
  assert.equal(r[0].onem, 'clay');
  assert.equal(r[0].rozetler[0].sinif, 'yp-badge-suresi_doldu');
  assert.equal(r[0].rozetler[0].metin, 'Denemesi bitti');
  assert.equal(r[0].sebep, 'Ücretsiz deneme 22 Aralık\'ta bitti.');
});

test('ilgilenilecekler: bitmek üzere rozet metni', () => {
  const list = [b({ subscriptionEndsAt: '2026-12-27T00:00:00', trial: true })];
  const r = ilgilenilecekler(list, '2026-12-25');
  assert.equal(r[0].rozetler[0].metin, 'Denemesi 2 gün sonra bitiyor');
  assert.equal(r[0].sebep, 'Ücretsiz deneme 27 Aralık\'ta bitiyor.');
});

test('ilgilenilecekler: yalnız arama gecikmiş', () => {
  const list = [b({ followUpOn: '2026-12-24' })];
  const r = ilgilenilecekler(list, '2026-12-25');
  assert.equal(r[0].rozetler[0].metin, 'Araması gecikti');
  assert.equal(r[0].sebep, '24 Aralık\'ta arayacaktın.');
});

test('ilgilenilecekler: sıralama grup 0 önce', () => {
  const list = [
    b({ id: 2, followUpOn: '2026-12-25' }),
    b({ id: 1, subscriptionActive: false, subscriptionEndsAt: '2026-12-20T00:00:00' }),
  ];
  const r = ilgilenilecekler(list, '2026-12-25');
  assert.equal(r[0].isletme.id, 1);
});

test('islemMetni: ISLETME_ACILDI deneme', () => {
  const a: AuditEntry = { id: 1, actor: '', businessId: null, businessName: null, action: 'ISLETME_ACILDI', detail: 'deneme', createdAt: '' };
  assert.equal(islemMetni(a), 'İşletme ücretsiz denemeyle açıldı');
});

test('islemMetni: ABONELIK_GUNCELLENDI endsAt', () => {
  const a: AuditEntry = { id: 1, actor: '', businessId: null, businessName: null, action: 'ABONELIK_GUNCELLENDI', detail: 'endsAt=2027-01-01', createdAt: '' };
  assert.equal(islemMetni(a), 'Bitiş tarihi 1 Ocak 2027 oldu');
});

test('islemMetni: bilinmeyen action', () => {
  const a: AuditEntry = { id: 1, actor: '', businessId: null, businessName: null, action: 'BILINMEYEN', detail: null, createdAt: '' };
  assert.equal(islemMetni(a), 'BILINMEYEN');
});

test('tl: binlik ayırıcı', () => {
  assert.equal(tl(1499), '1.499 ₺');
});

test('tarihBulunma: 12 ay eki', () => {
  assert.equal(tarihBulunma('2026-01-15'), '15 Ocak\'ta');
  assert.equal(tarihBulunma('2026-09-15'), '15 Eylül\'de');
});

test('telefonMetni: 10 hane 0 ekler', () => {
  assert.equal(telefonMetni('5321234567'), '0532 123 45 67');
});

test('telAdresi: 90 başı düşer', () => {
  assert.equal(telAdresi('905321234567'), 'tel:05321234567');
});

test('waAdresi: 90 başı düşer', () => {
  assert.equal(waAdresi('905321234567'), 'https://wa.me/905321234567');
});

test('gunEkle: yıl dönümü', () => {
  assert.equal(gunEkle('2026-12-25', 7), '2027-01-01');
});

test('ilgilenilecekler: 3 gün kala girer, 4 gün kala ve durdurulmuşken girmez', () => {
  const kac = (p: Partial<AdminBusiness>) => ilgilenilecekler([b(p)], '2026-12-25').length;
  assert.equal(kac({ subscriptionEndsAt: '2026-12-28' }), 1);
  assert.equal(kac({ subscriptionEndsAt: '2026-12-29' }), 0);
  assert.equal(kac({ active: false, subscriptionActive: false, subscriptionEndsAt: '2026-12-20' }), 0);
});
