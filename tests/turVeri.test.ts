import { test } from 'node:test';
import assert from 'node:assert/strict';

import { TURLER, bitisSaati, ornekGunler, ornekSecili, sureKisa, sureUzun } from '../src/core/turVeri.ts';

test('TURLER: yollar ve sıra doğru', () => {
  assert.deepEqual(
    TURLER.map((t) => t.yol),
    ['/kuafor', '/guzellik-salonu', '/spa-masaj', '/nail-art'],
  );
  assert.deepEqual(
    TURLER.map((t) => t.anahtar),
    ['kuafor', 'guzellik', 'spa', 'nail'],
  );
});

test('sureKisa ve sureUzun: yarım saat, tam saat ve ara değerler', () => {
  assert.equal(sureKisa(30), '30 dk');
  assert.equal(sureUzun(30), '30 dk');
  assert.equal(sureKisa(45), '45 dk');
  assert.equal(sureUzun(45), '45 dk');
  assert.equal(sureKisa(60), '1 sa');
  assert.equal(sureUzun(60), '1 saat');
  assert.equal(sureKisa(75), '1 sa 15 dk');
  assert.equal(sureUzun(75), '1 saat 15 dk');
  assert.equal(sureKisa(90), '1,5 sa');
  assert.equal(sureUzun(90), '1,5 saat');
  assert.equal(sureKisa(120), '2 sa');
  assert.equal(sureUzun(120), '2 saat');
  assert.equal(sureKisa(150), '2,5 sa');
  assert.equal(sureUzun(150), '2,5 saat');
});

test('bitisSaati: 15:00 üzerine ekler', () => {
  assert.equal(bitisSaati(90), '16:30');
  assert.equal(bitisSaati(180), '18:00');
});

test('ornekGunler: ay sonu geçişi', () => {
  const gunler = ornekGunler(new Date(2026, 11, 30));
  assert.deepEqual(
    gunler.map((g) => g.gun),
    [30, 31, 1, 2],
  );
  assert.deepEqual(
    gunler.map((g) => g.kisa),
    ['Çar', 'Per', 'Cum', 'Cmt'],
  );
  assert.equal(gunler[0].uzun, 'Çarşamba, 30 Aralık');
  assert.equal(gunler[1].uzun, 'Perşembe, 31 Aralık');
  assert.equal(gunler[2].uzun, 'Cuma, 1 Ocak');
  assert.equal(gunler[3].uzun, 'Cumartesi, 2 Ocak');
});

test('ornekGunler: pazar kapalı', () => {
  const gunler = ornekGunler(new Date(2026, 11, 27));
  assert.equal(gunler[0].kisa, 'Paz');
  assert.equal(gunler[0].kapali, true);
});

test('ornekSecili: kapalı günü seçmez', () => {
  assert.equal(ornekSecili([{ kapali: false }, { kapali: false }, { kapali: false }, { kapali: false }]), 2);
  assert.equal(ornekSecili([{ kapali: false }, { kapali: false }, { kapali: true }, { kapali: false }]), 1);
});

test('başlıklarda nokta ve virgül yok', () => {
  for (const t of TURLER) {
    const baslik = t.basVurgusuz + t.basVurgulu;
    assert.equal(/[.,]/.test(baslik), false, `${t.anahtar}: ${baslik}`);
  }
});
