import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  tutar,
  tl,
  tarih,
  tcknGecerli,
  telefonRakamlari,
  telefonGecerli,
  faturaHatalari,
  epostaGecerli,
  sureyi,
  ILLER,
  BOS_FATURA,
  vergiNoGecerli,
  faturaSahibi,
  yillikKazanc,
  baslangicKilitli,
  type Fatura,
} from '../src/abonelik/abonelikOrtak.ts';

test('tutar dört fiyatı döndürür', () => {
  assert.equal(tutar('BASLANGIC', 'AYLIK'), 599);
  assert.equal(tutar('BASLANGIC', 'YILLIK'), 5990);
  assert.equal(tutar('PRO', 'AYLIK'), 1199);
  assert.equal(tutar('PRO', 'YILLIK'), 11990);
});

test('tl binlik ayraçlı biçimler', () => {
  assert.equal(tl(999), '999 ₺');
  assert.equal(tl(14990), '14.990 ₺');
});

test('tarih ISO metnini Türkçe biçimler', () => {
  assert.equal(tarih('2027-01-18'), '18 Ocak 2027');
  assert.equal(tarih(null), '—');
  assert.equal(tarih('bozuk metin'), '—');
});

test('tcknGecerli geçerli/geçersiz TC kimlik numaraları', () => {
  assert.equal(tcknGecerli('10000000146'), true);
  assert.equal(tcknGecerli('100 000 001 46'), true);
  assert.equal(tcknGecerli('100-000-001-46'), true);
  assert.equal(tcknGecerli('11111111111'), false);
  assert.equal(tcknGecerli('01234567890'), false);
  assert.equal(tcknGecerli('10000000147'), false);
  assert.equal(tcknGecerli('1000000014'), false);
});

test('telefonRakamlari 05XXXXXXXXX biçimine getirir', () => {
  assert.equal(telefonRakamlari('+90 555 000 00 02'), '05550000002');
  assert.equal(telefonRakamlari('0090 555 000 00 02'), '05550000002');
  assert.equal(telefonRakamlari('555 000 00 02'), '05550000002');
  assert.equal(telefonRakamlari('0555-000-0002'), '05550000002');
});

test('telefonGecerli kısa numarayı reddeder', () => {
  assert.equal(telefonGecerli('555'), false);
});

test('faturaHatalari geçerli fatura + onay -> boş hata', () => {
  const f: Fatura = {
    ...BOS_FATURA,
    ad: 'Ali',
    soyad: 'Veli',
    telefon: '05550000002',
    tckn: '10000000146',
    adres: 'Mahalle Sokak No:1',
    il: 'İstanbul',
  };
  assert.deepEqual(faturaHatalari(f, true), {});
});

test('faturaHatalari boş fatura + onaysız -> 7 anahtar', () => {
  const h = faturaHatalari(BOS_FATURA, false);
  assert.equal(Object.keys(h).length, 7);
});

test('faturaHatalari onaysız geçerli fatura -> yalnız onay', () => {
  const f: Fatura = {
    ...BOS_FATURA,
    ad: 'Ali',
    soyad: 'Veli',
    telefon: '05550000002',
    tckn: '10000000146',
    adres: 'Mahalle Sokak No:1',
    il: 'İstanbul',
  };
  assert.deepEqual(Object.keys(faturaHatalari(f, false)), ['onay']);
});

test('faturaHatalari uzun ad ve adresi reddeder', () => {
  const f: Fatura = {
    ...BOS_FATURA,
    ad: 'a'.repeat(51),
    soyad: 'Veli',
    telefon: '05550000002',
    tckn: '10000000146',
    adres: 'a'.repeat(301),
    il: 'İstanbul',
  };
  const h = faturaHatalari(f, true);
  assert.ok(h.ad);
  assert.ok(h.adres);
});

test('epostaGecerli geçerli/geçersiz e-posta', () => {
  assert.equal(epostaGecerli('a@b.co'), true);
  assert.equal(epostaGecerli('a@b'), false);
});

test('sureyi saniyeyi mm:ss biçimler', () => {
  assert.equal(sureyi(1795), '29:55');
  assert.equal(sureyi(-5), '00:00');
});

test('ILLER 81 il ve tekrarsız', () => {
  assert.equal(ILLER.length, 81);
  assert.equal(new Set(ILLER).size, 81);
});

test('vergiNoGecerli geçerli/geçersiz vergi numaraları', () => {
  assert.equal(vergiNoGecerli('1234567890'), true);
  assert.equal(vergiNoGecerli('123 456 78 90'), true);
  assert.equal(vergiNoGecerli('1234567891'), false);
  assert.equal(vergiNoGecerli('123456789'), false);
});

test('faturaHatalari SIRKET geçerli fatura + onay -> boş hata', () => {
  const f: Fatura = {
    ...BOS_FATURA,
    tur: 'SIRKET',
    unvan: 'ABC Ltd.',
    vergiNo: '1234567890',
    vergiDairesi: 'Kadıköy',
    ad: 'Ali',
    soyad: 'Veli',
    telefon: '05550000002',
    tckn: '10000000146',
    adres: 'Mahalle Sokak No:1',
    il: 'İstanbul',
  };
  assert.deepEqual(faturaHatalari(f, true), {});
});

test('faturaHatalari SIRKET boş fatura + onaysız -> 10 anahtar', () => {
  const f: Fatura = { ...BOS_FATURA, tur: 'SIRKET' };
  const h = faturaHatalari(f, false);
  assert.equal(Object.keys(h).length, 10);
});

test('faturaHatalari SAHIS yanlış vergiNo hata vermez', () => {
  const f: Fatura = {
    ...BOS_FATURA,
    tur: 'SAHIS',
    ad: 'Ali',
    soyad: 'Veli',
    telefon: '05550000002',
    tckn: '10000000146',
    adres: 'Mahalle Sokak No:1',
    il: 'İstanbul',
    vergiNo: '1234567891',
  };
  const h = faturaHatalari(f, true);
  assert.equal(h.vergiNo, undefined);
});

test('faturaSahibi iki tür', () => {
  const s: Fatura = { ...BOS_FATURA, tur: 'SIRKET', unvan: 'ABC Ltd.' };
  assert.equal(faturaSahibi(s), 'ABC Ltd.');
  const a: Fatura = { ...BOS_FATURA, tur: 'SAHIS', ad: 'Ali', soyad: 'Veli' };
  assert.equal(faturaSahibi(a), 'Ali Veli');
});

test('yillikKazanc BASLANGIC 1198, PRO 2398', () => {
  assert.equal(yillikKazanc('BASLANGIC'), 1198);
  assert.equal(yillikKazanc('PRO'), 2398);
});

test('baslangicKilitli ödenmiş Pro sürerken true', () => {
  assert.equal(baslangicKilitli({ currentPlan: 'PRO', trial: false, chargesNow: false }), true);
  assert.equal(baslangicKilitli({ currentPlan: 'PRO', trial: true, chargesNow: false }), false);
  assert.equal(baslangicKilitli({ currentPlan: 'PRO', trial: false, chargesNow: true }), false);
  assert.equal(baslangicKilitli({ currentPlan: 'BASLANGIC', trial: false, chargesNow: false }), false);
  assert.equal(baslangicKilitli({ currentPlan: null, trial: false, chargesNow: false }), false);
});
