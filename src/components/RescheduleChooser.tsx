import { useEffect, useState } from 'react';

import { Button } from './ui';
import { errorMessage } from '../core/api';
import { hm } from '../core/types';
import type { DayAvailability, PublicAppointment, Slot } from '../core/types';
import { getDays, getSlots, rescheduleAppointment } from '../services/publicService';
import { DAY_STEP, MAX_DAYS } from '../core/dayRange';
import { Icon } from './Icon';

const parse = (iso: string) => new Date(`${iso}T12:00:00`);

/** Saat değişikliği isteğinde müşterinin istediği boş saati seçtiği gün + saat seçici. */
export function RescheduleChooser({ appt, token, onDone }: { appt: PublicAppointment; token: string; onDone: (a: PublicAppointment) => void }) {
  const serviceIds = appt.serviceIds ?? [];
  const staffId = appt.staffId ?? null;
  const [days, setDays] = useState<DayAvailability[] | null>(null);
  const [dayCount, setDayCount] = useState(DAY_STEP);
  const [date, setDate] = useState<string | null>(null);
  const [slots, setSlots] = useState<Slot[] | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    getDays(appt.businessSlug, serviceIds, staffId, dayCount)
      .then((list) => { if (alive) setDays(list); })
      .catch((e) => {
        if (!alive) return;
        setError(errorMessage(e));
        setDayCount(Math.max(DAY_STEP, days?.length ?? 0));
      });
    return () => { alive = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [appt.businessSlug, dayCount]);

  useEffect(() => {
    if (!date) return;
    let alive = true;
    getSlots(appt.businessSlug, serviceIds, staffId, date)
      .then((s) => alive && setSlots(s))
      .catch((e) => alive && setError(errorMessage(e)));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, appt.businessSlug]);

  const pickDate = (d: string) => {
    setDate(d);
    setSlots(null);
    setTime(null);
  };

  async function submit() {
    if (!date || !time) return;
    setBusy(true);
    setError(null);
    try {
      onDone(await rescheduleAppointment(token, `${date}T${hm(time)}:00`));
    } catch (e) {
      setError(errorMessage(e));
      setTime(null);
      if (date) getSlots(appt.businessSlug, serviceIds, staffId, date).then(setSlots).catch(() => undefined);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="stack" style={{ gap: 12 }}>
      {days === null ? (
        <p className="muted">Boş günler yükleniyor…</p>
      ) : (
        <div className="days">
          {days.map((d) => {
            const dt = parse(d.date);
            return (
              <button key={d.date} type="button" className={`day ${date === d.date ? 'selected' : ''}`} disabled={!d.available} onClick={() => pickDate(d.date)}>
                <span className="day-name">{dt.toLocaleDateString('tr-TR', { weekday: 'short' })}</span>
                <span className="day-num">{dt.getDate()}</span>
                <span className="day-month">{dt.toLocaleDateString('tr-TR', { month: 'short' })}</span>
              </button>
            );
          })}
          {days.length > 0 && days.length < MAX_DAYS ? (
            <button
              type="button"
              className="day day-more"
              disabled={days.length < dayCount}
              onClick={() => setDayCount(Math.min(MAX_DAYS, days.length + DAY_STEP))}
            >
              <Icon name="calendar" size={20} />
              <span className="day-more-text">{days.length < dayCount ? 'Yükleniyor' : 'Daha ileri'}</span>
            </button>
          ) : null}
        </div>
      )}
      {date && slots === null ? <p className="muted">Saatler yükleniyor…</p> : null}
      {date && slots && slots.length === 0 ? <p className="muted">Bu gün için boş saat kalmadı, başka bir gün seçin.</p> : null}
      {slots && slots.length > 0 ? (
        <div className="slots">
          {slots.map((s) => (
            <button key={s.time} type="button" className={`slot-btn ${time === s.time ? 'selected' : ''}`} aria-pressed={time === s.time} onClick={() => setTime(s.time)}>
              {hm(s.time)}
            </button>
          ))}
        </div>
      ) : null}
      {error ? (
        <p role="alert" style={{ margin: 0, color: 'var(--danger)' }}>
          {error}
        </p>
      ) : null}
      <Button variant="primary" onClick={submit} loading={busy} disabled={!time || busy}>
        {time ? `${hm(time)} için istek gönderin` : 'Bir saat seçin'}
      </Button>
    </div>
  );
}
