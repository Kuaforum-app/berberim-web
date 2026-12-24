/**
 * Ana ekran kısayolu. Android Chrome siteyi uygulama olarak kurarsa ilk kurulan sayfa telefonda kalır,
 * sonraki "Ana ekrana ekle" yeni kısayol yerine onu açar (24 Ara, gerçek Android Chrome ile ölçüldü).
 */
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

test('kısayol oluşturulduğu sayfayı açar: uygulama kurdurulmaz, sabit açılış adresi yok', () => {
  const manifest = JSON.parse(readFileSync(new URL('../public/manifest.webmanifest', import.meta.url), 'utf8'));
  assert.equal(manifest.display, 'browser');
  assert.equal('start_url' in manifest, false);
});
