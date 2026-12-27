import { test } from 'node:test';
import assert from 'node:assert/strict';

import { kurulumHref, basHarfler, soruHref } from '../src/core/kurulum.ts';

test('kurulumHref: ad ve tur ile decodeURIComponent edilen mesaj birebir', () => {
  const href = kurulumHref('Hadi Kuaför', 'kuafor');
  const url = new URL(href);
  const text = url.searchParams.get('text');
  const expected = 'Merhaba, HadiBakıma için ücretsiz kurulum istiyorum. İşletme adı: Hadi Kuaför. Tür: kuafor.';
  assert.equal(text, expected);
  assert.equal(decodeURIComponent(text ?? ''), expected);
});

test('kurulumHref: ad sadece bosluksa Isletme adi gecmez', () => {
  const href = kurulumHref('   ', 'kuafor');
  const url = new URL(href);
  const text = url.searchParams.get('text') ?? '';
  const decoded = decodeURIComponent(text);
  assert.equal(decoded, 'Merhaba, HadiBakıma için ücretsiz kurulum istiyorum. Tür: kuafor.');
  assert.ok(!decoded.includes('İşletme adı'));
});

test('kurulumHref: ozel karakterli ad text parametresi eksiksiz okunur', () => {
  const href = kurulumHref('A & B #1?', '');
  const url = new URL(href);
  const text = url.searchParams.get('text');
  const expected = 'Merhaba, HadiBakıma için ücretsiz kurulum istiyorum. İşletme adı: A & B #1?.';
  assert.equal(text, expected);
});

test('basHarfler: bos ad IA dondurur', () => {
  assert.equal(basHarfler(''), 'İA');
});

test('basHarfler: iki kelimelik ad ilk harfler', () => {
  assert.equal(basHarfler('ışıl güzellik'), 'IG');
});

test('basHarfler: tek kelimelik ad ilk iki harf', () => {
  assert.equal(basHarfler('inci'), 'İN');
});

test('kurulumHref: bölünmüş emoji hata vermez, sağlam emoji kalır', () => {
  assert.equal(new URL(kurulumHref('Ada\uD83D')).searchParams.get('text')?.endsWith('İşletme adı: Ada.'), true);
  assert.equal(new URL(kurulumHref('Ada 💇')).searchParams.get('text')?.endsWith('İşletme adı: Ada 💇.'), true);
});

test('soruHref: wa.me adresi ve mesaj doğru', () => {
  const href = soruHref();
  assert.ok(href.startsWith('https://wa.me/905531804187'));
  const url = new URL(href);
  assert.equal(url.searchParams.get('text'), 'Merhaba, HadiBakıma hakkında bir sorum var.');
});
