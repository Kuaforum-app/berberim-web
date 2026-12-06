import { test } from 'node:test';
import assert from 'node:assert/strict';

// ---- Randevularım: yalnız yaklaşanlar + en yeni birkaç geçmiş ----
import { pickVisible } from '../src/core/myAppointments.ts';

const NOW = new Date(2026, 11, 6, 12, 0, 0);
const appt = (startTime: string, status = 'CONFIRMED') => ({ startTime, status });
const times = (list: { startTime: string }[]) => list.map((a) => a.startTime);

test('pickVisible: 3 yaklaşan + 10 geçmiş → 5 kayıt, yaklaşanlar yakından uzağa, sonra 2 en yeni geçmiş', () => {
  const items = [
    appt('2026-12-10T11:00:00'),
    appt('2026-12-06T15:00:00'),
    appt('2026-12-07T09:00:00'),
    appt('2026-11-26T10:00:00'),
    appt('2026-12-01T10:00:00'),
    appt('2026-11-30T10:00:00'),
    appt('2026-12-05T10:00:00'),
    appt('2026-11-29T10:00:00'),
    appt('2026-12-04T10:00:00'),
    appt('2026-11-28T10:00:00'),
    appt('2026-12-03T10:00:00'),
    appt('2026-11-27T10:00:00'),
    appt('2026-12-02T10:00:00'),
  ];
  assert.deepEqual(times(pickVisible(items, NOW)), [
    '2026-12-06T15:00:00',
    '2026-12-07T09:00:00',
    '2026-12-10T11:00:00',
    '2026-12-05T10:00:00',
    '2026-12-04T10:00:00',
  ]);
});

test('pickVisible: 7 yaklaşan → 7 kayıt (hiçbiri dışarıda kalmaz, geçmiş eklenmez)', () => {
  const items = [
    appt('2026-12-20T10:00:00'),
    appt('2026-12-08T10:00:00'),
    appt('2026-12-11T10:00:00'),
    appt('2026-12-09T10:00:00'),
    appt('2026-12-14T10:00:00'),
    appt('2026-12-07T10:00:00'),
    appt('2026-12-10T10:00:00'),
    appt('2026-12-02T10:00:00'),
  ];
  const shown = pickVisible(items, NOW);
  assert.equal(shown.length, 7);
  assert.deepEqual(times(shown), [
    '2026-12-07T10:00:00',
    '2026-12-08T10:00:00',
    '2026-12-09T10:00:00',
    '2026-12-10T10:00:00',
    '2026-12-11T10:00:00',
    '2026-12-14T10:00:00',
    '2026-12-20T10:00:00',
  ]);
});

test('pickVisible: iptal/red edilmiş gelecekteki randevu "yaklaşan" sayılmaz', () => {
  const items = [
    appt('2026-12-07T10:00:00'),
    appt('2026-12-08T10:00:00'),
    appt('2026-12-09T10:00:00'),
    appt('2026-12-10T10:00:00'),
    appt('2026-12-11T10:00:00'),
    appt('2026-12-12T10:00:00', 'CANCELED'),
    appt('2026-12-13T10:00:00', 'REJECTED'),
    appt('2026-12-01T10:00:00', 'COMPLETED'),
  ];
  const shown = pickVisible(items, NOW);
  assert.equal(shown.length, 5, 'yaklaşan 5 → yalnız yaklaşanlar');
  assert.deepEqual(times(shown), [
    '2026-12-07T10:00:00',
    '2026-12-08T10:00:00',
    '2026-12-09T10:00:00',
    '2026-12-10T10:00:00',
    '2026-12-11T10:00:00',
  ]);

  // Yaklaşan azsa iptal edilmiş gelecek randevu "diğerleri" tarafında, en yeniden eskiye yer alır.
  const few = [appt('2026-12-07T10:00:00'), appt('2026-12-12T10:00:00', 'CANCELED'), appt('2026-12-01T10:00:00', 'COMPLETED')];
  assert.deepEqual(times(pickVisible(few, NOW)), [
    '2026-12-07T10:00:00',
    '2026-12-12T10:00:00',
    '2026-12-01T10:00:00',
  ]);
});

test('pickVisible: boş liste boş döner', () => {
  assert.deepEqual(pickVisible([], NOW), []);
});
