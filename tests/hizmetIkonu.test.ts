import { test } from 'node:test';
import assert from 'node:assert/strict';

import { hizmetIkonu } from '../src/core/hizmetIkonu.ts';

test('hizmetIkonu: Saç kesimi scissors dondurur', () => {
  assert.equal(hizmetIkonu('Saç kesimi'), 'scissors');
});

test('hizmetIkonu: Çocuk tıraşı scissors dondurur', () => {
  assert.equal(hizmetIkonu('Çocuk tıraşı'), 'scissors');
});

test('hizmetIkonu: Saç yıkama & fön droplet dondurur', () => {
  assert.equal(hizmetIkonu('Saç yıkama & fön'), 'droplet');
});

test('hizmetIkonu: Fön ve şekillendirme wind dondurur', () => {
  assert.equal(hizmetIkonu('Fön ve şekillendirme'), 'wind');
});

test('hizmetIkonu: Saç boyama palette dondurur', () => {
  assert.equal(hizmetIkonu('Saç boyama'), 'palette');
});

test('hizmetIkonu: Cilt bakımı & maske face dondurur', () => {
  assert.equal(hizmetIkonu('Cilt bakımı & maske'), 'face');
});

test('hizmetIkonu: Kaş & kulak bakımı eye dondurur', () => {
  assert.equal(hizmetIkonu('Kaş & kulak bakımı'), 'eye');
});

test('hizmetIkonu: MANİKÜR hand dondurur', () => {
  assert.equal(hizmetIkonu('MANİKÜR'), 'hand');
});

test('hizmetIkonu: Aromaterapi masajı leaf dondurur', () => {
  assert.equal(hizmetIkonu('Aromaterapi masajı'), 'leaf');
});

test('hizmetIkonu: Özel paket KUAFOR ile scissors dondurur', () => {
  assert.equal(hizmetIkonu('Özel paket', 'KUAFOR'), 'scissors');
});

test('hizmetIkonu: Özel paket MASAJ_SPA ile leaf dondurur', () => {
  assert.equal(hizmetIkonu('Özel paket', 'MASAJ_SPA'), 'leaf');
});

test('hizmetIkonu: Özel paket kategorisiz sparkle dondurur', () => {
  assert.equal(hizmetIkonu('Özel paket'), 'sparkle');
});

test('hizmetIkonu: Özel paket NAIL_ART ile hand dondurur', () => {
  assert.equal(hizmetIkonu('Özel paket', 'NAIL_ART'), 'hand');
});

test('hizmetIkonu: Nail art tasarım hand dondurur', () => {
  assert.equal(hizmetIkonu('Nail art tasarım'), 'hand');
});
