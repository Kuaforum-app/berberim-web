import { test } from 'node:test';
import assert from 'node:assert/strict';

import { fazlaKartlar, islemMetni, islemTonu, kisaKayitlar, ilgilenilecekler } from '../src/admin/panelOrtak.ts';
import type { AdminBusiness, AuditEntry } from '../src/admin/adminApi.ts';

function b(partial: Partial<AdminBusiness>): AdminBusiness {
  return {
    id: 1, name: 'Test', slug: 'test', publicUrl: '', ownerName: null, ownerEmail: null,
    ownerPhone: null, staffCount: 0, active: true, subscriptionEndsAt: null,
    subscriptionActive: true, trial: false, createdAt: '', published: true,
    appointmentsLast30Days: 0, ...partial,
  };
}

function a(partial: Partial<AuditEntry>): AuditEntry {
  return { id: 1, actor: '', businessId: null, businessName: null, action: 'KART_FAZLA', detail: null, createdAt: '', ...partial };
}

test('fazlaKartlar: undefined → []', () => {
  assert.deepEqual(fazlaKartlar(undefined, []), []);
});

test('fazlaKartlar: işletme listede', () => {
  const isletme = b({ id: 42, name: 'Berber Ali', ownerName: 'Ali', ownerPhone: '05321234567' });
  const kayit = a({ id: 1, businessId: 42, businessName: 'Berber Ali', createdAt: '2026-12-20T08:00:00' });
  const r = fazlaKartlar([kayit], [isletme]);
  assert.equal(r.length, 1);
  assert.equal(r[0].ad, 'Berber Ali');
  assert.equal(r[0].isletme?.id, 42);
});

test('fazlaKartlar: işletme silinmiş ama businessName var', () => {
  const kayit = a({ id: 2, businessId: 99, businessName: 'Eski Berber', createdAt: '2026-12-20T08:00:00' });
  const r = fazlaKartlar([kayit], []);
  assert.equal(r.length, 1);
  assert.equal(r[0].ad, 'Eski Berber');
  assert.equal(r[0].isletme, null);
});

test('fazlaKartlar: ad ve businessId null → Silinmiş işletme', () => {
  const kayit = a({ id: 3, businessId: null, businessName: null, createdAt: '2026-12-20T08:00:00' });
  const r = fazlaKartlar([kayit], []);
  assert.equal(r.length, 1);
  assert.equal(r[0].ad, 'Silinmiş işletme');
});

test('fazlaKartlar: ileri tarihli followUpOn ve active:false işletmede de görünür', () => {
  const isletme = b({ id: 5, active: false, followUpOn: '2027-06-01' });
  const kayit = a({ id: 10, businessId: 5, businessName: 'Test', createdAt: '2026-12-26T10:00:00' });
  const r = fazlaKartlar([kayit], [isletme]);
  assert.equal(r.length, 1);
  assert.equal(r[0].isletme?.id, 5);
  assert.equal(ilgilenilecekler([isletme], '2026-12-25').length, 0);
});

test('fazlaKartlar: resolvedAt dolu olan atlanır', () => {
  const kayit = a({ id: 4, businessId: 1, businessName: 'X', createdAt: '2026-12-20T08:00:00', resolvedAt: '2026-12-21T12:00:00' });
  const r = fazlaKartlar([kayit], []);
  assert.equal(r.length, 0);
});

test('fazlaKartlar: sebep metni', () => {
  const kayit = a({ id: 5, businessId: 1, businessName: 'X', createdAt: '2026-12-26T10:00:00' });
  const r = fazlaKartlar([kayit], []);
  assert.equal(r[0].sebep, "26 Aralık'ta ikinci bir kart aboneliği açıldı. iyzico panelinde çekim var mı bak, varsa elle iade et.");
});

test('islemMetni: KART_FAZLA kapatılmış', () => {
  const kayit = a({ action: 'KART_FAZLA', detail: 'iyzico ref 123', resolvedAt: '2026-12-21T12:00:00' });
  assert.equal(islemMetni(kayit), 'İkinci bir kart aboneliği açıldı, ilgilenildi: iyzico ref 123');
});

test('islemMetni: KART_FAZLA kapatılmamış', () => {
  const kayit = a({ action: 'KART_FAZLA', detail: 'iyzico ref 123' });
  assert.equal(islemMetni(kayit), 'İkinci bir kart aboneliği açıldı, elle iade gerekebilir: iyzico ref 123');
});

test('islemTonu: KART_FAZLA kapatılmış → boş', () => {
  const kayit = a({ action: 'KART_FAZLA', resolvedAt: '2026-12-21T12:00:00' });
  assert.equal(islemTonu(kayit), '');
});

test('islemTonu: KART_FAZLA kapatılmamış → yp-danger', () => {
  const kayit = a({ action: 'KART_FAZLA' });
  assert.equal(islemTonu(kayit), 'yp-danger');
});

test('kisaKayitlar: 8den sonraki KART_FAZLA kapatılmışsa eklenmez', () => {
  const liste: AuditEntry[] = [];
  for (let i = 1; i <= 9; i++) {
    liste.push(a({ id: i, action: i === 9 ? 'KART_FAZLA' : 'NOT_EKLENDI', resolvedAt: i === 9 ? '2026-12-21T12:00:00' : undefined }));
  }
  const r = kisaKayitlar(liste, 8);
  assert.equal(r.length, 8);
});

test('kisaKayitlar: 8den sonraki KART_FAZLA kapatılmamışsa eklenir', () => {
  const liste: AuditEntry[] = [];
  for (let i = 1; i <= 9; i++) {
    liste.push(a({ id: i, action: i === 9 ? 'KART_FAZLA' : 'NOT_EKLENDI' }));
  }
  const r = kisaKayitlar(liste, 8);
  assert.equal(r.length, 9);
  assert.equal(r[8].action, 'KART_FAZLA');
});
