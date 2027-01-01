import { test } from 'node:test';
import assert from 'node:assert/strict';

import {
  SIHIRBAZ_TUR_SIRASI,
  SIHIRBAZ_VERI,
  slugOlustur,
} from '../src/core/sihirbazVeri.ts';

test('4 tür eksiksiz tanımlı', () => {
  assert.deepEqual([...SIHIRBAZ_TUR_SIRASI], ['kuafor', 'guzellik', 'spa', 'nail']);
  for (const tur of SIHIRBAZ_TUR_SIRASI) {
    assert.ok(SIHIRBAZ_VERI[tur], `${tur} eksik`);
  }
});

test('her türde 3 örnek ad var', () => {
  for (const tur of SIHIRBAZ_TUR_SIRASI) {
    assert.equal(SIHIRBAZ_VERI[tur].samples.length, 3, `${tur} samples`);
  }
});

test('her türde 6 hizmet var', () => {
  for (const tur of SIHIRBAZ_TUR_SIRASI) {
    assert.equal(SIHIRBAZ_VERI[tur].services.length, 6, `${tur} services`);
  }
});

test('görseller /media/ ile başlar', () => {
  for (const tur of SIHIRBAZ_TUR_SIRASI) {
    assert.ok(SIHIRBAZ_VERI[tur].img.startsWith('/media/'), `${tur} img`);
  }
});

test('slugOlustur: Atölye Mira -> atolye-mira', () => {
  assert.equal(slugOlustur('Atölye Mira'), 'atolye-mira');
});

test('slugOlustur: İnci Tırnak -> inci-tirnak', () => {
  assert.equal(slugOlustur('İnci Tırnak'), 'inci-tirnak');
});

test('slugOlustur: Işık & Şule -> isik-sule', () => {
  assert.equal(slugOlustur('Işık & Şule'), 'isik-sule');
});

test('slugOlustur: boşluk -> isletmeniz', () => {
  assert.equal(slugOlustur('   '), 'isletmeniz');
});
