import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import type { CSSProperties } from 'react';
import { createPortal } from 'react-dom';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';

import { ApiError, errorMessage, fallbackToOriginal, mediaUrl, thumbUrl } from '../core/api';
import { expandSelection, isPackage, mergeIntoPackages, partsTotal, upgradeOffers } from '../core/combo';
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
import { DAY_STEP, MAX_DAYS } from '../core/dayRange';
import { PhoneInput } from './PhoneInput';
import { Avatar, Button, Spinner } from './ui';
import { Icon } from './Icon';
import { hizmetIkonu } from '../core/hizmetIkonu';

type Step = 'services' | 'staff' | 'time' | 'contact';
const STEPS: Step[] = ['services', 'staff', 'time', 'contact'];
/** Adım çizgisindeki kısa adlar */
const STEP_SHORT: Record<Step, string> = { services: 'Hizmet', staff: 'Personel', time: 'Tarih', contact: 'Bilgiler' };
const STEP_TITLES: Record<Step, string> = {
  services: 'Hangi hizmet için randevu almak istersiniz?',
  staff: 'Kiminle randevu almak istersiniz?',
  time: 'Ne zaman gelmek istersiniz?',
  contact: 'Son olarak bilgileriniz',
};
const STEP_SUBS: Record<Step, string> = {
  services: 'İhtiyacınıza uygun hizmeti seçin.',
  staff: 'Size en uygun uzmanı seçin.',
  time: 'Size uygun gün ve saati seçin.',
  contact: 'Randevu isteğinizi tamamlamak için gerekli bilgileri girin.',
};

const REASON_LABELS: Record<'FULL' | 'CLOSED' | 'ENDED' | 'UNAVAILABLE', string> = {
  FULL: 'Dolu',
  CLOSED: 'Kapalı',
  ENDED: 'Mesai bitti',
  UNAVAILABLE: 'Kapalı',
};

/** Saat dilimi filtresi (segment kontrol) */
type Period = 'all' | 'Sabah' | 'Öğleden sonra' | 'Akşam';
type SlotGroupLabel = Exclude<Period, 'all'>;
const PERIODS: { key: Period; label: string }[] = [
  { key: 'all', label: 'Tümü' },
  { key: 'Sabah', label: 'Sabah' },
  { key: 'Öğleden sonra', label: 'Öğleden sonra' },
  { key: 'Akşam', label: 'Akşam' },
];

/** "Cumartesi, 5 Aralık" */
function fullDayLabel(iso: string): string {
  const d = parseDate(iso);
  return `${d.toLocaleDateString('tr-TR', { weekday: 'long' })}, ${d.toLocaleDateString('tr-TR', { day: 'numeric', month: 'long' })}`;
}

/** Ada göre arama için Türkçe küçük harf ("İ" -> "i", "I" -> "ı"). */
function trLower(value: string): string {
  return value.toLocaleLowerCase('tr-TR');
}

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

/** "Full Bakım Paketi" → "Full Bakım Paketine yükselt"; "Saç ve Sakal" → "Saç ve Sakal paketine yükselt". */
function upgradeText(name: string): string {
  return /paketi$/i.test(name.trim()) ? `${name.trim()}ne yükselt` : `${name} paketine yükselt`;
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
  // Saat dilimi filtresi; gün değişince "Tümü"ye döner
  const [period, setPeriod] = useState<Period>('all');
  // Hizmet arama kutusu (yalnız 6'dan fazla hizmet varsa görünür)
  const [query, setQuery] = useState('');
  const daysRef = useRef<HTMLDivElement>(null);
  const dayRefs = useRef<Map<string, HTMLButtonElement>>(new Map());
  const [name, setName] = useState(contact?.name ?? '');
  const [phone, setPhone] = useState(contact?.phone ?? '');
  const [note, setNote] = useState('');
  const [dayCount, setDayCount] = useState(DAY_STEP);
  const [loadingDays, setLoadingDays] = useState(false);
  const [loadingSlots, setLoadingSlots] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const selected = business.services.filter((s) => serviceIds.includes(s.id));
  const totalPrice = selected.reduce((sum, s) => sum + s.price, 0);
  const estimate = selected.reduce((sum, s) => sum + (s.durationMinutes ?? 0), 0);

  /** Hizmet listesi: önce tek işlemler, sonra paketler (paket bölümü başlıkla ayrılır). */
  const sortedServices = useMemo(
    () => [...business.services].sort((a, b) => Number(isPackage(a)) - Number(isPackage(b))),
    [business.services],
  );
  /** Arama kutusu yalnız hizmet sayısı 6'dan fazlaysa görünür. */
  const showSearch = business.services.length > 6;
  /** Aramaya göre süzülmüş liste (ada göre, Türkçe küçük harfe duyarsız). */
  const visibleServices = useMemo(() => {
    const q = trLower(query.trim());
    if (!q) return sortedServices;
    return sortedServices.filter((s) => trLower(s.name).includes(q));
  }, [sortedServices, query]);

  /** Seçilen hizmetlerin hepsini yapabilen personeller. */
  const eligibleStaff = useMemo(
    () => business.staff.filter((st) => serviceIds.every((id) => st.serviceIds.includes(id))),
    [business.staff, serviceIds],
  );
  /** Tek personelli işletmede "Kiminle?" sorulmaz (o kişi hizmeti yapmıyorsa adım açıklamasıyla görünür). */
  const onlyStaff = business.staff.length === 1 && eligibleStaff.length === 1 ? eligibleStaff[0] : null;
  const steps = onlyStaff ? STEPS.filter((x) => x !== 'staff') : STEPS;
  const chosenStaff = business.staff.find((s) => s.id === staffId) ?? onlyStaff;

  /** Satış önerisi: seçimi kapsayan, tasarruf sağlayan ve fark ödenen paketler; en düşük fark, eşitse en çok kâr önce. */
  const offers = useMemo(
    () =>
      upgradeOffers(business.services, serviceIds, (id) => business.staff.some((st) => st.serviceIds.includes(id)), 20)
        .filter((o) => o.separate > o.diff && o.diff > 0)
        .sort((a, b) => a.diff - b.diff || b.separate - b.diff - (a.separate - a.diff)),
    [business.services, business.staff, serviceIds],
  );
  const offerById = useMemo(() => new Map(offers.map((o) => [o.packageId, o])), [offers]);

  /** Paketin kârı: içindekiler ayrı ayrı alınsa tutar - paket fiyatı. */
  const pkgSaving = (p: { price: number; includesServiceIds?: number[] | null }) =>
    partsTotal(business.services, p.includesServiceIds ?? []).price - p.price;
  const packages = sortedServices.filter(isPackage);
  const singles = sortedServices.filter((x) => !isPackage(x));
  /** Hizmetler | Paketler sekmeleri her zaman; paket yoksa Paketler sekmesi soluk ve basılamaz. */
  const showTabs = true;
  const [tab, setTab] = useState<'services' | 'packages'>('services');
  const pkgHeadRef = useRef<HTMLDivElement | null>(null);
  const activePkgs = selected.filter(isPackage);
  /** Seçili paketlerin içindeki tek hizmetler: listede "Dahil" görünür. */
  const includedIds = expandSelection(business.services, activePkgs.map((p) => p.id));
  const savings = activePkgs.reduce((t, p) => t + Math.max(0, pkgSaving(p)), 0);
  const listed = showTabs
    ? visibleServices.filter((x) => (tab === 'packages') === isPackage(x))
    : visibleServices;

  // Önceden seçilen personel artık uygun değilse "fark etmez"e dön
  useEffect(() => {
    if (staffId != null && !eligibleStaff.some((s) => s.id === staffId)) setStaffId(null);
  }, [eligibleStaff, staffId]);

  // Gün listesi
  useEffect(() => {
    if (step !== 'time' || serviceIds.length === 0) return;
    let active = true;
    if (days.length === 0 || days.length >= dayCount) setLoadingDays(true);
    getDays(business.slug, serviceIds, staffId, dayCount)
      .then((list) => {
        if (!active) return;
        setDays(list);
        const keep = date && list.some((d) => d.date === date && d.available);
        if (!keep) setDate(list.find((d) => d.available)?.date ?? null);
      })
      .catch((e) => {
        if (!active) return;
        setError(errorMessage(e));
        setDayCount(Math.max(DAY_STEP, days.length));
      })
      .finally(() => active && setLoadingDays(false));
    return () => {
      active = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, business.slug, serviceIds, staffId, dayCount]);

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

  // Gün değişince saat dilimi filtresi başa döner
  useEffect(() => {
    setPeriod('all');
  }, [date]);

  // Seçili gün kartını gün şeridinin ortasına getir (şerit yüklenirken ekranda yok, yüklenince kayar)
  useEffect(() => {
    if (step !== 'time' || !date || loadingDays) return;
    const el = dayRefs.current.get(date);
    el?.scrollIntoView({ inline: 'center', block: 'nearest', behavior: reducedMotion() ? 'auto' : 'smooth' });
  }, [date, step, loadingDays]);

  const groupedSlots = useMemo(() => groupSlots(slots), [slots]);
  /** Seçili dilime göre filtrelenmiş saatler; "Tümü" tüm listeyi verir. */
  const visibleSlots = useMemo(
    () =>
      period === 'all'
        ? slots.map((slot, index) => ({ slot, index }))
        : (groupedSlots.find((g) => g.label === period)?.items ?? []),
    [period, slots, groupedSlots],
  );
  const periodCount = (key: Period) => (key === 'all' ? slots.length : (groupedSlots.find((g) => g.label === key)?.items.length ?? 0));
  const durationLabel = formatDuration(estimate);
  /** Özet kartındaki görsel: seçili ilk hizmetin fotoğrafı. */
  const summaryImage = selected[0]?.imageUrl ?? null;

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

  const stepIndex = steps.indexOf(step);
  const canNext =
    (step === 'services' && serviceIds.length > 0) ||
    step === 'staff' ||
    (step === 'time' && date !== null && time !== null);

  function go(delta: 1 | -1) {
    setError(null);
    const next = steps[stepIndex + delta];
    if (next) {
      setDir(delta);
      setStep(next);
    } else if (delta === -1) close();
  }

  function toggleService(id: number) {
    const svc = business.services.find((x) => x.id === id);
    if (svc && isPackage(svc)) return choosePackage(id);
    if (!serviceIds.includes(id) && includedIds.includes(id)) return dissolve(id);
    // Paketin parçaları tek tek seçilince pakete çevrilir (ör. saç + sakal → "Saç + sakal" paketi)
    setServiceIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : mergeIntoPackages(business.services, [...prev, id])));
  }

  /** Paketi seç/kaldır. Seçerken paketle çakışan seçimler (içindeki hizmetler) düşer; dışarıdakiler kalır. */
  function choosePackage(id: number) {
    const parts = business.services.find((x) => x.id === id)?.includesServiceIds ?? [];
    setServiceIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      const keep = prev.filter((sel) => !expandSelection(business.services, [sel]).some((x) => parts.includes(x)));
      return mergeIntoPackages(business.services, [...keep, id]);
    });
  }

  /** "Dahil" hizmete dokunuldu: paketi çöz, o hizmet dışındaki parçalar seçili kalsın, yeniden eşleştir. */
  function dissolve(serviceId: number) {
    setServiceIds((prev) => {
      const pkg = business.services.find((p) => prev.includes(p.id) && p.includesServiceIds?.includes(serviceId));
      if (!pkg) return prev;
      const rest = (pkg.includesServiceIds ?? []).filter((x) => x !== serviceId && !prev.includes(x));
      return mergeIntoPackages(business.services, [...prev.filter((x) => x !== pkg.id), ...rest]);
    });
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!date || !time) return;
    if (name.trim().length < 3) return setError('Lütfen adınızı ve soyadınızı yazın.');
    if (!isValidPhone(phone)) return setError('Geçerli bir cep telefonu girin (ör. 5XX XXX XX XX). Yurt dışı numarasıysa soldan ülkenizi seçin ya da +31 gibi ülke koduyla yazın.');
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
          <ol className="stepper" aria-label={`Adım ${stepIndex + 1} / ${steps.length}`}>
            {steps.map((x, i) => (
              <li key={x} className={i < stepIndex ? 'done' : i === stepIndex ? 'current' : undefined} aria-current={i === stepIndex ? 'step' : undefined}>
                <span className="stepper-dot">{i + 1}</span>
                <span className="stepper-label">{STEP_SHORT[x]}</span>
              </li>
            ))}
          </ol>
          <button className="icon-btn" onClick={close} aria-label="Kapat">
            <Icon name="x" />
          </button>
        </div>
        <div className="sheet-body">
          {/* Başlık kayan alanda: telefonda listeye yer kalsın */}
          <div className="sheet-intro">
            <h2 className="sheet-title">{STEP_TITLES[step]}</h2>
            <p className="sheet-subtitle">{STEP_SUBS[step]}</p>
          </div>
          <div key={step} className={`step-pane ${dir > 0 ? 'from-right' : 'from-left'}`}>
          {step === 'services' ? (
            <div className="stack" style={{ gap: 10 }}>
              {showSearch ? (
                <div className="service-search">
                  <Icon name="search" size={18} className="service-search-icon" />
                  <input
                    type="search"
                    className="service-search-input"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Hizmet ara…"
                    aria-label="Hizmet ara"
                    enterKeyHint="search"
                  />
                </div>
              ) : null}
              {showTabs ? (
                <div className="svc-tabs" role="tablist" aria-label="Hizmetler ve paketler">
                  <button type="button" role="tab" aria-selected={tab === 'services'} className={tab === 'services' ? 'on' : ''} onClick={() => setTab('services')}>
                    Hizmetler ({singles.length})
                  </button>
                  <button type="button" role="tab" aria-selected={tab === 'packages'} className={tab === 'packages' ? 'on' : ''} disabled={packages.length === 0} onClick={() => setTab('packages')}>
                    {packages.length === 0 ? 'Paketler' : `Paketler (${packages.filter((p) => pkgSaving(p) > 0).length} indirimli)`}
                  </button>
                </div>
              ) : null}
              {listed.length === 0 ? <p className="muted service-empty">Aramanıza uygun hizmet yok.</p> : null}
              {listed.map((s, i, arr) => {
                const pkgHead = !showTabs && isPackage(s) && (i === 0 || !isPackage(arr[i - 1]));
                const on = serviceIds.includes(s.id);
                // Seçili paketin içindeki hizmet: "Dahil" (dokununca paket çözülür; sunucu ikisini birlikte almaz)
                const included = !on && !isPackage(s) && includedIds.includes(s.id);
                const offer = !on && isPackage(s) ? offerById.get(s.id) : undefined;
                const saving = isPackage(s) ? pkgSaving(s) : 0;
                const extra = isPackage(s)
                  ? (s.includesServiceIds ?? []).map((id) => business.services.find((x) => x.id === id)?.name).filter(Boolean).join(' + ')
                  : s.description;
                return (
                  <Fragment key={s.id}>
                  {pkgHead ? <div className="pick-group" ref={pkgHeadRef}>Paketler</div> : null}
                  <button
                    type="button"
                    className={`pick service-row ${on ? 'selected' : ''} ${included ? 'included' : ''} ${offer ? 'offered' : ''}`}
                    aria-pressed={on || included}
                    onClick={() => toggleService(s.id)}
                  >
                    {s.imageUrl ? (
                      <img className="service-thumb" src={thumbUrl(s.imageUrl, 240) ?? mediaUrl(s.imageUrl)} onError={fallbackToOriginal(s.imageUrl)} alt="" loading="lazy" decoding="async" width={44} height={44} />
                    ) : (
                      <span className="service-thumb service-thumb-empty" aria-hidden="true">
                        <Icon name={isPackage(s) ? 'sparkle' : hizmetIkonu(s.name, business.category)} size={20} />
                      </span>
                    )}
                    <span className="service-body">
                      <span className="service-name-row">
                        <strong className="service-name">{s.name}</strong>
                        {saving > 0 ? <span className="pkg-save">{formatPrice(saving)} kâr</span> : null}
                      </span>
                      {extra ? <span className="service-desc">{extra}</span> : null}
                      <span className="service-meta">
                        {s.durationMinutes ? `${s.durationMinutes} dk · ` : ''}
                        {saving > 0 ? (
                          <>
                            <strong>{formatPrice(s.price)}</strong> <s>{formatPrice(s.price + saving)}</s>
                          </>
                        ) : (
                          formatPrice(s.price)
                        )}
                      </span>
                      {offer ? (
                        <span className="offer-badge">
                          +{formatPrice(offer.diff)} fark · {formatPrice(offer.separate - offer.diff)} kâr
                        </span>
                      ) : null}
                    </span>
                    {included ? (
                      <span className="included-badge">Dahil ✓</span>
                    ) : (
                      <span className={`pick-check ${on ? 'on' : ''}`} aria-hidden="true">
                        {on ? <Icon name="check" size={14} strokeWidth={3} /> : null}
                      </span>
                    )}
                  </button>
                  </Fragment>
                );
              })}
            </div>
          ) : null}

          {step === 'staff' ? (
            <div className="stack" style={{ gap: 12 }}>
              <div className="staff-grid" role="group" aria-label="Personel seçimi">
                <button
                  type="button"
                  className={`bk-staff ${staffId === null ? 'selected' : ''}`}
                  aria-pressed={staffId === null}
                  onClick={() => setStaffId(null)}
                >
                  {staffId === null ? (
                    <span className="staff-check" aria-hidden="true">
                      <Icon name="check" size={12} strokeWidth={3} />
                    </span>
                  ) : null}
                  <span className="staff-any" aria-hidden="true">
                    <Icon name="users" size={30} />
                  </span>
                  <span className="staff-name">Fark etmez</span>
                  <span className="staff-note">Uygun olan personel</span>
                </button>
                {eligibleStaff.map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    className={`bk-staff ${staffId === st.id ? 'selected' : ''}`}
                    aria-pressed={staffId === st.id}
                    onClick={() => setStaffId(st.id)}
                  >
                    {staffId === st.id ? (
                      <span className="staff-check" aria-hidden="true">
                        <Icon name="check" size={12} strokeWidth={3} />
                      </span>
                    ) : null}
                    <Avatar src={mediaUrl(st.avatarUrl)} name={st.fullName} size={72} />
                    <span className="staff-name">{st.fullName}</span>
                    {st.title ? <span className="staff-pill">{st.title}</span> : null}
                    {st.experienceYears ? <span className="staff-note">{st.experienceYears} yıl deneyim</span> : null}
                  </button>
                ))}
              </div>
              {eligibleStaff.length === 0 ? (
                <p className="muted">Seçtiğiniz hizmetlerin hepsini yapan bir personel yok; hizmet seçiminizi değiştirin.</p>
              ) : (
                <div className="staff-hint">
                  <Icon name="calendar" size={18} />
                  <span>Fark etmez derseniz en yakın boş saatleri görürsünüz.</span>
                </div>
              )}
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
                {nearest[0] ? (
                  <section className="nearest-card" aria-label="En yakın müsait zaman">
                    <button
                      type="button"
                      className="nearest-main"
                      onClick={() => {
                        const n = nearest[0];
                        if (date === n.date) setTime(n.time);
                        else {
                          setWantTime(n.time);
                          setDate(n.date);
                        }
                      }}
                    >
                      <Icon name="sparkle" size={22} className="nearest-spark" />
                      <span className="nearest-text">
                        <span className="nearest-kicker">En yakın müsait zaman</span>
                        <strong className="nearest-when">
                          {nearLabel(nearest[0].date)} · {hm(nearest[0].time)}
                        </strong>
                      </span>
                    </button>
                    <span className="nearest-sep" aria-hidden="true" />
                    <button
                      type="button"
                      className="nearest-go"
                      onClick={() => daysRef.current?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'nearest' })}
                    >
                      <Icon name="calendar" size={18} />
                      <span>Seçin</span>
                    </button>
                  </section>
                ) : null}
                <div className="days" ref={daysRef} role="group" aria-label="Gün seçimi">
                  {days.map((d) => {
                    const dt = parseDate(d.date);
                    const on = date === d.date;
                    const open = d.available && d.freeSlotCount > 0;
                    return (
                      <button
                        key={d.date}
                        type="button"
                        ref={(el) => {
                          if (el) dayRefs.current.set(d.date, el);
                          else dayRefs.current.delete(d.date);
                        }}
                        className={`day ${on ? 'selected' : ''}`}
                        disabled={!d.available}
                        aria-pressed={on}
                        onClick={() => setDate(d.date)}
                      >
                        <span className="day-name">{dayShort(dt)}</span>
                        <span className="day-num">{dt.getDate()}</span>
                        <span className="day-month">{monthShort(dt)}</span>
                        {on ? (
                          <span className="day-check">
                            <Icon name="check" size={12} strokeWidth={3} />
                          </span>
                        ) : open ? (
                          <span className="day-status">
                            <span className="day-dot" aria-hidden="true" />
                            Uygun
                          </span>
                        ) : (
                          <span className="day-status">
                            <span aria-hidden="true">⊘</span>
                            {REASON_LABELS[d.reason ?? 'FULL']}
                          </span>
                        )}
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
                </>
              )}

              {date ? (
                loadingSlots ? (
                  <div className="center" style={{ padding: 24 }}>
                    <Spinner />
                  </div>
                ) : slots.length === 0 ? (
                  <p className="muted">Bu gün için boş saat kalmadı, başka bir gün seçin.</p>
                ) : (
                  <>
                    <div className="slots-head">
                      <h3>Uygun saatler</h3>
                      <span className="slots-count">{slots.length} müsait saat</span>
                    </div>
                    <div className="period-tabs" role="tablist" aria-label="Saat dilimi">
                      {PERIODS.map((p) => (
                        <button
                          key={p.key}
                          type="button"
                          role="tab"
                          className="period-tab"
                          aria-selected={period === p.key}
                          disabled={periodCount(p.key) === 0}
                          onClick={() => setPeriod(p.key)}
                        >
                          {p.label}
                        </button>
                      ))}
                    </div>
                    <div className="slot-grid" role="tabpanel" aria-label={period === 'all' ? 'Tüm saatler' : period}>
                      {visibleSlots.map(({ slot: s, index: i }) => (
                        <button
                          key={s.time}
                          type="button"
                          className={`slot-btn ${time === s.time ? 'selected' : ''}`}
                          style={{ '--i': Math.min(i, 20) } as CSSProperties}
                          aria-pressed={time === s.time}
                          onClick={() => setTime(s.time)}
                        >
                          {hm(s.time)}
                          {time === s.time ? <Icon name="check" size={15} strokeWidth={3} className="slot-check" /> : null}
                        </button>
                      ))}
                    </div>
                  </>
                )
              ) : !loadingDays ? (
                <p className="muted">Önümüzdeki {days.length} günde boş gün bulunamadı.</p>
              ) : null}

              {date && time ? (
                <div className="time-summary">
                  <span className="time-summary-icon">
                    <Icon name="calendar" size={20} />
                  </span>
                  <span className="time-summary-sep" aria-hidden="true" />
                  <span className="time-summary-body">
                    <span className="time-summary-kicker">Seçiminiz</span>
                    <strong className="time-summary-when">
                      {fullDayLabel(date)} · {hm(time)}
                    </strong>
                    {durationLabel ? (
                      <span className="time-summary-dur">
                        <Icon name="clock" size={13} />
                        Yaklaşık {durationLabel.replace('~', '')}
                      </span>
                    ) : null}
                  </span>
                </div>
              ) : null}
            </div>
          ) : null}

          {step === 'contact' ? (
            <form id="contact-form" className="stack contact-form" onSubmit={submit}>
              <div className="field-card">
                <span className="field-card-icon" aria-hidden="true">
                  <Icon name="user" size={20} />
                </span>
                <div className="field-card-body">
                  <label htmlFor="bk-name">Ad soyad</label>
                  <input
                    id="bk-name"
                    className="field-card-input"
                    autoComplete="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Lütfen adınızı ve soyadınızı giriniz"
                  />
                </div>
              </div>
              <div className="field-card">
                <span className="field-card-icon" aria-hidden="true">
                  <Icon name="phone" size={20} />
                </span>
                <div className="field-card-body">
                  <label htmlFor="bk-phone">Cep telefonu</label>
                  <PhoneInput id="bk-phone" value={phone} onChange={setPhone} />
                </div>
              </div>
              <div className="field-card">
                <span className="field-card-icon" aria-hidden="true">
                  <Icon name="note" size={20} />
                </span>
                <div className="field-card-body">
                  <label htmlFor="bk-note">Not (isteğe bağlı)</label>
                  <textarea
                    id="bk-note"
                    className="field-card-input"
                    rows={2}
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    placeholder="Örn. sakal şekli, gecikebilirim…"
                  />
                </div>
              </div>

              <section className="booking-summary" aria-label="Randevu özeti">
                <div className="booking-summary-head">
                  <Icon name="calendar" size={18} />
                  <strong>Randevu özeti</strong>
                </div>
                <div className="booking-summary-body">
                  {summaryImage ? (
                    <img
                      className="booking-summary-thumb"
                      src={thumbUrl(summaryImage, 160) ?? mediaUrl(summaryImage)}
                      onError={fallbackToOriginal(summaryImage)}
                      alt=""
                      loading="lazy"
                      decoding="async"
                      width={56}
                      height={56}
                    />
                  ) : (
                    <span className="booking-summary-thumb booking-summary-thumb-empty" aria-hidden="true">
                      <Icon name={hizmetIkonu(selected[0]?.name ?? '', business.category)} size={22} />
                    </span>
                  )}
                  <span className="booking-summary-text">
                    <strong className="booking-summary-services">{selected.map((s) => s.name).join(', ')}</strong>
                    <span className="booking-summary-staff">{chosenStaff?.fullName ?? 'Uygun personel'}</span>
                    <span className="booking-summary-when">{date && time ? `${fullDayLabel(date)} · ${hm(time)}` : ''}</span>
                  </span>
                  <strong className="booking-summary-price">{formatPrice(totalPrice)}</strong>
                </div>
              </section>

              <p className="small muted" style={{ margin: 0 }}>
                İsteği gönderdiğinizde adınız ve telefonunuz randevunuz için <strong>{business.name}</strong> ile paylaşılır; reklam amacıyla kullanılmaz.{' '}
                <a href="/gizlilik#aydinlatma" target="_blank" rel="noopener">
                  Aydınlatma metni
                </a>
              </p>
            </form>
          ) : null}

          </div>
          {error ? <div key={error} className="form-error hb-shake" role="alert" style={{ marginTop: 12 }}>{error}</div> : null}
        </div>

        <div className="sheet-foot">
          {/* Satış önerisi alt çubukta: liste uzun olsa da "Devam et"in hemen üstünde görünür */}
          {step === 'services' && offers.length > 0 ? (
            <section className="upsell-slot" aria-label="Paket avantajı">
              <div className="slot-row">
                <div className="slot-text">
                  <span className="offer-line">
                    <strong className="offer-title">{upgradeText(offers[0].packageName)}</strong>
                    <span className="offer-save">{formatPrice(offers[0].separate - offers[0].diff)} kâr</span>
                  </span>
                  <span className="offer-sub">
                    + {offers[0].addNames} <s>{formatPrice(offers[0].separate)}</s>
                    {offers[0].extraMinutes > 0 ? ` · +${offers[0].extraMinutes} dk` : ''}
                  </span>
                </div>
                <button type="button" className="upsell-add" onClick={() => choosePackage(offers[0].packageId)} aria-label={upgradeText(offers[0].packageName)}>
                  +{formatPrice(offers[0].diff)}
                </button>
              </div>
            </section>
          ) : step === 'services' && showTabs && tab === 'services' && activePkgs.length > 0 ? (
            <section className="upsell-slot slot-active" aria-label="Seçili paket">
              <span className="slot-active-text">
                ✓ {activePkgs.map((p) => p.name).join(', ')} seçili{savings > 0 ? ` · ${formatPrice(savings)} kâr` : ''}
              </span>
              <button type="button" className="slot-remove" onClick={() => setServiceIds((prev) => prev.filter((x) => !activePkgs.some((p) => p.id === x)))}>
                Kaldır
              </button>
            </section>
          ) : null}
          {step === 'services' && selected.length > 0 ? (
            <div className="sheet-total">
              <span className="total-left">
                <span className="total-label">
                  {activePkgs.length > 0 ? activePkgs.map((p) => p.name).join(', ') : `${selected.length} hizmet`}{formatDuration(estimate) ? ` · ${formatDuration(estimate)}` : ''}
                </span>
                {savings > 0 ? <span className="save-badge">{formatPrice(savings)} kâr</span> : null}
              </span>
              <span>
                {savings > 0 ? <s className="total-was">{formatPrice(totalPrice + savings)}</s> : null}
                <strong>{formatPrice(totalPrice)}</strong>
              </span>
            </div>
          ) : null}
          {step === 'contact' ? (
            // Farklı key: "Devam" tıklaması aynı düğmeyi submit'e çevirip formu erken göndermesin
            <Button key="submit" type="submit" form="contact-form" className="btn-block sheet-cta" loading={sending}>
              <Icon name="checkCircle" size={18} />
              İsteği gönder
            </Button>
          ) : (
            <Button key="next" type="button" className="btn-block sheet-cta" disabled={!canNext} onClick={() => go(1)}>
              Devam et
              <Icon name="arrowRight" size={18} />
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

/** Saatleri Sabah (12:00 öncesi), Öğleden sonra (12:00–17:00), Akşam (17:00 ve sonrası) diye ayırır. Boş gruplar da döner: segment kontrolü bunlarla pasifleşir. */
function groupSlots(slots: Slot[]): { label: SlotGroupLabel; items: { slot: Slot; index: number }[] }[] {
  const groups: { label: SlotGroupLabel; until: number; items: { slot: Slot; index: number }[] }[] = [
    { label: 'Sabah', until: 12, items: [] },
    { label: 'Öğleden sonra', until: 17, items: [] },
    { label: 'Akşam', until: 24, items: [] },
  ];
  slots.forEach((slot, index) => {
    const hour = Number(slot.time.slice(0, 2));
    groups.find((g) => hour < g.until)!.items.push({ slot, index });
  });
  return groups;
}
