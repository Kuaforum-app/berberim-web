import { Fragment, useEffect, useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';

import { ApiError, errorMessage, fallbackToOriginal, mediaUrl, thumbUrl } from '../core/api';
import { comboConflict, isPackage, mergeIntoPackages, upgradeOffers } from '../core/combo';
import { rememberContact, rememberToken, savedContact } from '../core/storage';
import {
  dayShort,
  formatDuration,
  formatPrice,
  hm,
  isValidPhone,
  monthShort,
  parseDate,
} from '../core/types';
import type { Business, DayAvailability, Slot } from '../core/types';
import { getDays, getSlots, sendRequest } from '../services/publicService';
import { PhoneInput } from './PhoneInput';
import { Avatar, Button, Spinner } from './ui';
import { Icon } from './Icon';

type Step = 'services' | 'staff' | 'time' | 'contact';
const STEPS: Step[] = ['services', 'staff', 'time', 'contact'];
/** Adım çizgisindeki kısa adlar */
const STEP_SHORT: Record<Step, string> = { services: 'Hizmet', staff: 'Personel', time: 'Saat', contact: 'Bilgiler' };
const STEP_TITLES: Record<Step, string> = {
  services: 'Hizmet seç',
  staff: 'Personel seç',
  time: 'Gün ve saat',
  contact: 'Bilgilerin',
};

const REASON_LABELS: Record<'FULL' | 'CLOSED' | 'ENDED' | 'UNAVAILABLE', string> = {
  FULL: 'Dolu',
  CLOSED: 'Kapalı',
  ENDED: 'Mesai bitti',
  UNAVAILABLE: 'Kapalı',
};

/**
 * Randevu isteği: hizmet -> personel (veya fark etmez) -> gün + 30 dk'lık saat -> ad/telefon.
 * İstek personele "onay bekliyor" olarak düşer; süreyi personel belirler.
 */
/** Kısayol etiketi: "Bugün", "Yarın" ya da "Pzt 8 Ara". */
function nearLabel(iso: string): string {
  const d = parseDate(iso);
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const diff = Math.round((d.getTime() - today.getTime()) / 86400000);
  if (diff === 0) return 'Bugün';
  if (diff === 1) return 'Yarın';
  return `${dayShort(d)} ${d.getDate()} ${monthShort(d)}`;
}

export function BookingSheet({
  business,
  initialStaffId,
  initialServiceIds,
  onClose,
}: {
  business: Business;
  initialStaffId: number | null;
  initialServiceIds?: number[];
  onClose: () => void;
}) {
  const navigate = useNavigate();
  const contact = savedContact();

  // initialServiceIds geçerliyse onları filtrele, yoksa boş dizi
  const validInitialServiceIds = useMemo(() => {
    if (initialServiceIds && initialServiceIds.length > 0) {
      return initialServiceIds.filter((id) => business.services.some((svc) => svc.id === id));
    }
    return [];
  }, [business.services, initialServiceIds]);

  const [step, setStep] = useState<Step>(() => (validInitialServiceIds.length > 0 ? 'time' : 'services'));
  // Adım geçiş yönü: ileri sağdan, geri soldan kayar
  const [dir, setDir] = useState<1 | -1>(1);
  const [closing, setClosing] = useState(false);
  const [serviceIds, setServiceIds] = useState<number[]>(validInitialServiceIds);
  const [staffId, setStaffId] = useState<number | null>(initialStaffId);
  const [days, setDays] = useState<DayAvailability[]>([]);
  const [date, setDate] = useState<string | null>(null);
  const [slots, setSlots] = useState<Slot[]>([]);
  const [time, setTime] = useState<string | null>(null);
  // En yakın iki boş saat (kısayol) ve kısayoldan seçilip gün saatleri gelince işaretlenecek saat
  const [nearest, setNearest] = useState<{ date: string; time: string }[]>([]);
  const [wantTime, setWantTime] = useState<string | null>(null);
  const [name, setName] = useState(contact?.name ?? '');
  const [phone, setPhone] = useState(contact?.phone ?? '');
  const [note, setNote] = useState('');
  const [loadingDays, setLoadingDays] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selected = business.services.filter((s) => serviceIds.includes(s.id));
  const totalPrice = selected.reduce((sum, s) => sum + s.price, 0);
  const estimate = selected.reduce((sum, s) => sum + (s.durationMinutes ?? 0), 0);

  /** Seçilen hizmetlerin hepsini yapabilen personeller. */
  const eligibleStaff = useMemo(
    () => business.staff.filter((st) => serviceIds.every((id) => st.serviceIds.includes(id))),
    [business.staff, serviceIds],
  );
  const chosenStaff = business.staff.find((s) => s.id === staffId) ?? null;

  /** Satış önerisi: seçimi kapsayan büyük paketler (yalnız yapan personeli olan paket). */
  const offers = useMemo(
    () => upgradeOffers(business.services, serviceIds, (id) => business.staff.some((st) => st.serviceIds.includes(id))),
    [business.services, business.staff, serviceIds],
  );

  // Önceden seçilen personel artık uygun değilse "fark etmez"e dön
  useEffect(() => {
    if (staffId != null && !eligibleStaff.some((s) => s.id === staffId)) setStaffId(null);
  }, [eligibleStaff, staffId]);

  // Gün listesi
  useEffect(() => {
    if (step !== 'time' || serviceIds.length === 0) return;
    let active = true;
    setLoadingDays(true);
    getDays(business.slug, serviceIds, staffId, 14)
      .then((list) => {
        if (!active) return;
        setDays(list);
        const keep = date && list.some((d) => d.date === date && d.available);
        if (!keep) setDate(list.find((d) => d.available)?.date ?? null);
      })
      .catch((e) => active && setError(errorMessage(e)))
      .finally(() => active && setLoadingDays(false));
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, business.slug, serviceIds, staffId]);

  // En yakın iki boş saat: müsait günlerden sırayla (en fazla 3 gün) saat çeker
  useEffect(() => {
    if (step !== 'time' || days.length === 0) {
      setNearest([]);
      return;
    }
    let active = true;
    (async () => {
      const found: { date: string; time: string }[] = [];
      for (const d of days.filter((x) => x.available).slice(0, 3)) {
        try {
          const list = await getSlots(business.slug, serviceIds, staffId, d.date);
          for (const sl of list) {
            if (found.length < 2) found.push({ date: d.date, time: sl.time });
          }
        } catch {
          break;
        }
        if (found.length >= 2) break;
      }
      if (active) setNearest(found);
    })();
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [days]);

  // Seçilen günün saatleri
  useEffect(() => {
    if (step !== 'time' || !date) {
      setSlots([]);
      return;
    }
    let active = true;
    setLoadingSlots(true);
    setTime(null);
    getSlots(business.slug, serviceIds, staffId, date)
      .then((list) => {
        if (!active) return;
        setSlots(list);
        if (wantTime && list.some((x) => x.time === wantTime)) setTime(wantTime);
        setWantTime(null);
      })
      .catch((e) => active && setError(errorMessage(e)))
      .finally(() => active && setLoadingSlots(false));
    return () => {
      active = false;
    };
  // wantTime yalnız gün değişince okunur; değişmesi saatleri yeniden çekmemeli
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, date, business.slug, serviceIds, staffId]);

  /** Kapanış animasyonu bitince kapat. */
  function close() {
    if (closing) return;
    setClosing(true);
    window.setTimeout(onClose, reducedMotion() ? 0 : 220);
  }

  // Açıkken arka sayfa kaymasın; Esc ile kapansın
  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const stepIndex = STEPS.indexOf(step);
  const canNext =
    (step === 'services' && serviceIds.length > 0) ||
    step === 'staff' ||
    (step === 'time' && date !== null && time !== null);

  function go(delta: 1 | -1) {
    setError(null);
    const next = STEPS[stepIndex + delta];
    if (next) {
      setDir(delta);
      setStep(next);
    } else if (delta === -1) close();
  }

  function toggleService(id: number) {
    // Paketin parçaları tek tek seçilince pakete çevrilir (ör. saç + sakal → "Saç + sakal" paketi)
    setServiceIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : mergeIntoPackages(business.services, [...prev, id])));
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!date || !time) return;
    if (name.trim().length < 3) return setError('Lütfen adınızı ve soyadınızı yazın.');
    if (!isValidPhone(phone)) return setError('Geçerli bir cep telefonu girin (ör. 5XX XXX XX XX). Yurt dışı numarasıysa soldan ülkeni seç ya da +31 gibi ülke koduyla yaz.');
    setSending(true);
    setError(null);
    try {
      const res = await sendRequest(business.slug, {
        staffId,
        serviceIds,
        startTime: `${date}T${hm(time)}:00`,
        customerName: name.trim(),
        customerPhone: phone.trim(),
        note: note.trim() || undefined,
      });
      rememberToken(res.manageToken);
      rememberContact({ name: name.trim(), phone: phone.trim() });
      navigate(`/r/${res.manageToken}?yeni=1`);
    } catch (err) {
      setError(errorMessage(err));
      // Saat dolduysa saat adımına dönüp listeyi yenile.
      // Kararlı koda bakılır (SLOT_TAKEN); eski sunucular kod göndermediği için metin yedeği duruyor.
      const slotTaken = (err instanceof ApiError && err.is('SLOT_TAKEN')) || /müsait değil/i.test(errorMessage(err));
      if (slotTaken) {
        setTime(null);
        setDir(-1);
        setStep('time');
      }
    } finally {
      setSending(false);
    }
  }

  return createPortal(
    <div className={`modal-overlay ${closing ? 'closing' : ''}`} onClick={close}>
      <div className="modal sheet" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true" aria-label="Randevu iste">
        <div className="sheet-head">
          <button className="icon-btn" onClick={() => go(-1)} aria-label="Geri">
            <Icon name="arrowLeft" />
          </button>
          <ol className="stepper" aria-label={`Adım ${stepIndex + 1} / ${STEPS.length}`}>
            {STEPS.map((x, i) => (
              <li key={x} className={i < stepIndex ? 'done' : i === stepIndex ? 'current' : undefined} aria-current={i === stepIndex ? 'step' : undefined}>
                <span className="stepper-dot">{i < stepIndex ? <Icon name="check" size={13} strokeWidth={3} /> : i + 1}</span>
                <span className="stepper-label">{STEP_SHORT[x]}</span>
              </li>
            ))}
          </ol>
          <button className="icon-btn" onClick={close} aria-label="Kapat">
            <Icon name="x" />
          </button>
        </div>
        <h2 className="sheet-title">{STEP_TITLES[step]}</h2>

        <div className="sheet-body">
          <div key={step} className={`step-pane ${dir > 0 ? 'from-right' : 'from-left'}`}>
          {step === 'services' ? (
            <div className="stack" style={{ gap: 8 }}>
              {[...business.services]
                // Önce tek işlemler, sonra paketler; paket bölümünün başına başlık konur
                .sort((a, b) => Number(isPackage(a)) - Number(isPackage(b)))
                .map((s, i, arr) => {
                const pkgHead = isPackage(s) && (i === 0 || !isPackage(arr[i - 1]));
                const on = serviceIds.includes(s.id);
                // Kombo ("Saç + Sakal") ile içindeki hizmet birlikte seçilemez (sunucu 400 verir)
                const blocked = comboConflict(business.services, serviceIds, s.id);
                return (
                  <Fragment key={s.id}>
                  {pkgHead ? <div className="pick-group">Paketler</div> : null}
                  <button
                    type="button"
                    className={`pick ${on ? 'selected' : ''} ${blocked ? 'pick-blocked' : ''}`}
                    disabled={blocked}
                    onClick={() => toggleService(s.id)}
                  >
                    {s.imageUrl ? (
                      <img className="pick-photo" src={thumbUrl(s.imageUrl, 240) ?? mediaUrl(s.imageUrl)} onError={fallbackToOriginal(s.imageUrl)} alt="" loading="lazy" decoding="async" width={64} height={64} />
                    ) : null}
                    <span style={{ flex: 1, textAlign: 'left' }}>
                      <strong>{s.name}</strong>
                      {blocked ? (
                        <span className="pick-sub">Seçtiğin hizmet bunu zaten içeriyor.</span>
                      ) : isPackage(s) ? (
                        <span className="pick-sub">{(s.includesServiceIds ?? []).map((id) => business.services.find((x) => x.id === id)?.name).filter(Boolean).join(' + ')}</span>
                      ) : s.description ? (
                        <span className="pick-sub">{s.description}</span>
                      ) : null}
                    </span>
                    <span className="amount">{formatPrice(s.price)}</span>
                    <span className={`check round ${on ? 'on' : ''}`}>{on ? <Icon name="check" size={14} strokeWidth={3} /> : null}</span>
                  </button>
                  </Fragment>
                );
              })}
              {offers.length > 0 ? (
                <section className="upsell" aria-label="Seçimine ekleyebilirsin">
                  <div className="pick-group">Seçimine ekleyebilirsin</div>
                  {offers.map((o) => (
                    <div key={o.packageId} className="upsell-row">
                      <span className="upsell-name">+ {o.addNames}</span>
                      <span className="upsell-price">
                        <strong>{o.diff > 0 ? `+${formatPrice(o.diff)}` : formatPrice(0)}</strong>
                        {o.separate > o.diff ? <s>{`+${formatPrice(o.separate)}`}</s> : null}
                      </span>
                      <button type="button" className="upsell-add" onClick={() => setServiceIds([o.packageId])} aria-label={`${o.addNames} ekle`}>
                        Ekle
                      </button>
                    </div>
                  ))}
                </section>
              ) : null}
            </div>
          ) : null}

          {step === 'staff' ? (
            <div className="stack" style={{ gap: 8 }}>
              <button type="button" className={`pick ${staffId === null ? 'selected' : ''}`} onClick={() => setStaffId(null)}>
                <div className="avatar avatar-any"><Icon name="users" size={22} /></div>
                <span style={{ flex: 1, textAlign: 'left' }}>
                  <strong>Fark etmez</strong>
                  <span className="pick-sub">İşletme o saatte uygun olan personeli seçer</span>
                </span>
              </button>
              {eligibleStaff.map((st) => (
                <button key={st.id} type="button" className={`pick ${staffId === st.id ? 'selected' : ''}`} onClick={() => setStaffId(st.id)}>
                  <Avatar src={mediaUrl(st.avatarUrl)} name={st.fullName} size={44} />
                  <span style={{ flex: 1, textAlign: 'left' }}>
                    <strong>{st.fullName}</strong>
                    <span className="pick-sub">
                      {[st.title, st.experienceYears ? `${st.experienceYears} yıl deneyim` : null].filter(Boolean).join(' · ')}
                    </span>
                  </span>
                </button>
              ))}
              {eligibleStaff.length === 0 ? (
                <p className="muted">Seçtiğin hizmetlerin hepsini yapan bir personel yok; hizmet seçimini değiştir.</p>
              ) : null}
            </div>
          ) : null}

          {step === 'time' ? (
            <div className="stack">
              {loadingDays ? (
                <div className="center" style={{ padding: 24 }}>
                  <Spinner />
                </div>
              ) : (
                <>
                {nearest.length > 0 ? (
                  <section className="nearest" aria-label="En yakın boş saatler">
                    <h3 className="slot-group-title">En yakın boş saatler</h3>
                    <div className="nearest-row">
                      {nearest.map((n) => {
                        const on = date === n.date && time === n.time;
                        return (
                          <button
                            key={`${n.date}${n.time}`}
                            type="button"
                            className={`slot-btn nearest-btn ${on ? 'selected' : ''}`}
                            aria-pressed={on}
                            onClick={() => {
                              if (date === n.date) setTime(n.time);
                              else {
                                setWantTime(n.time);
                                setDate(n.date);
                              }
                            }}
                          >
                            {nearLabel(n.date)} {hm(n.time)}
                          </button>
                        );
                      })}
                    </div>
                  </section>
                ) : null}
                <div className="days">
                  {days.map((d) => {
                    const dt = parseDate(d.date);
                    return (
                      <button
                        key={d.date}
                        type="button"
                        className={`day ${date === d.date ? 'selected' : ''}`}
                        disabled={!d.available}
                        onClick={() => setDate(d.date)}
                      >
                        <span className="day-name">{dayShort(dt)}</span>
                        <span className="day-num">{dt.getDate()}</span>
                        <span className="day-month">{monthShort(dt)}</span>
                        {!d.available && d.reason ? (
                          <span className="day-reason">{REASON_LABELS[d.reason]}</span>
                        ) : d.available && d.freeSlotCount > 0 ? (
                          <span className="day-free">{d.freeSlotCount} boş</span>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
                </>
              )}

              {date ? (
                loadingSlots ? (
                  <div className="center" style={{ padding: 24 }}>
                    <Spinner />
                  </div>
                ) : slots.length === 0 ? (
                  <p className="muted">Bu gün için boş saat kalmadı, başka bir gün seç.</p>
                ) : (
                  <div className="slot-groups">
                    {groupSlots(slots).map((g) => (
                      <section key={g.label} className="slot-group" aria-label={`${g.label}, ${g.items.length} boş saat`}>
                        <h3 className="slot-group-title">{g.label}</h3>
                        <div className="slots">
                          {g.items.map(({ slot: s, index: i }) => (
                            <button
                              key={s.time}
                              type="button"
                              className={`slot-btn ${time === s.time ? 'selected' : ''}`}
                              style={{ '--i': Math.min(i, 20) } as CSSProperties}
                              aria-pressed={time === s.time}
                              onClick={() => setTime(s.time)}
                            >
                              {hm(s.time)}
                            </button>
                          ))}
                        </div>
                      </section>
                    ))}
                  </div>
                )
              ) : !loadingDays ? (
                <p className="muted">Önümüzdeki 2 hafta için boş gün bulunamadı.</p>
              ) : null}
              <p className="hint">
                ⏱ Saat, randevunun başlangıcıdır.{formatDuration(estimate) ? ` Seçtiğin hizmetler için yaklaşık ${formatDuration(estimate)} yer ayrılır.` : ''}
              </p>
            </div>
          ) : null}

          {step === 'contact' ? (
            <form id="contact-form" className="stack" onSubmit={submit}>
              <div className="summary">
                <div className="spread">
                  <span className="muted">Hizmet</span>
                  <strong style={{ textAlign: 'right' }}>{selected.map((s) => s.name).join(', ')}</strong>
                </div>
                <div className="spread">
                  <span className="muted">Personel</span>
                  <strong>{chosenStaff?.fullName ?? 'Fark etmez (işletme seçecek)'}</strong>
                </div>
                <div className="spread">
                  <span className="muted">Zaman</span>
                  <strong>
                    {date ? `${parseDate(date).getDate()} ${monthShort(parseDate(date))} ${dayShort(parseDate(date))}` : ''} · {time ? hm(time) : ''}
                  </strong>
                </div>
                <div className="spread">
                  <span className="muted">Ücret</span>
                  <strong className="amount">{formatPrice(totalPrice)}</strong>
                </div>
              </div>
              <div className="field">
                <label htmlFor="bk-name">Ad soyad</label>
                <input id="bk-name" className="input" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Ali Yılmaz" />
              </div>
              <div className="field">
                <label htmlFor="bk-phone">Cep telefonu</label>
                <PhoneInput id="bk-phone" value={phone} onChange={setPhone} />
              </div>
              <div className="field">
                <label htmlFor="bk-note">Not (isteğe bağlı)</label>
                <textarea id="bk-note" className="input" rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Örn. sakal şekli, gecikebilirim…" />
              </div>
              <p className="small muted" style={{ margin: 0 }}>
                İsteği gönderince adın ve telefonun randevun için <strong>{business.name}</strong> ile paylaşılır; reklam amacıyla kullanılmaz.{' '}
                <a href="/gizlilik#aydinlatma" target="_blank" rel="noopener">
                  Aydınlatma metni
                </a>
              </p>
            </form>
          ) : null}

          </div>
          {error ? <div className="form-error" style={{ marginTop: 12 }}>{error}</div> : null}
        </div>

        <div className="sheet-foot">
          {step === 'services' && selected.length > 0 ? (
            <div className="sheet-total">
              <span>
                {selected.length} hizmet{formatDuration(estimate) ? ` · ${formatDuration(estimate)}` : ''}
              </span>
              <strong>{formatPrice(totalPrice)}</strong>
            </div>
          ) : null}
          {step === 'contact' ? (
            // Farklı key: "Devam" tıklaması aynı düğmeyi submit'e çevirip formu erken göndermesin
            <Button key="submit" type="submit" form="contact-form" className="btn-block" loading={sending}>
              İsteği gönder
            </Button>
          ) : (
            <Button key="next" type="button" className="btn-block" disabled={!canNext} onClick={() => go(1)}>
              Devam
            </Button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
}

function reducedMotion(): boolean {
  return typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

/** Saatleri Sabah (12:00 öncesi), Öğleden sonra (12:00–17:00), Akşam (17:00 ve sonrası) diye ayırır; boş grup gösterilmez. */
function groupSlots(slots: Slot[]): { label: string; items: { slot: Slot; index: number }[] }[] {
  const groups = [
    { label: 'Sabah', until: 12, items: [] as { slot: Slot; index: number }[] },
    { label: 'Öğleden sonra', until: 17, items: [] as { slot: Slot; index: number }[] },
    { label: 'Akşam', until: 24, items: [] as { slot: Slot; index: number }[] },
  ];
  slots.forEach((slot, index) => {
    const hour = Number(slot.time.slice(0, 2));
    groups.find((g) => hour < g.until)!.items.push({ slot, index });
  });
  return groups.filter((g) => g.items.length > 0);
}
