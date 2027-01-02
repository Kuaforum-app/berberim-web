import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';

import { Button, EmptyState, StatusBadge } from '../components/ui';
import { AnimatedCheck } from '../components/BusinessSkeleton';
import { AppointmentDetailSkeleton } from '../components/PageSkeletons';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ApiError, errorMessage } from '../core/api';
import { forgetToken, rememberToken } from '../core/storage';
import { announcementKindLabel, formatLong, formatPrice, hm, monthShort, parseDateTime, SHOW_REVIEWS, tidyAddress } from '../core/types';
import type { AppointmentStatus, PublicAppointment } from '../core/types';
import { cancelAppointment, getAppointment, acceptProposal, submitReview } from '../services/publicService';
import { useSeo } from '../core/seo';
import { Icon } from '../components/Icon';
import { MapCard } from '../components/MapCard';
import { RescheduleChooser } from '../components/RescheduleChooser';
import { SaveLinkNotice } from '../components/SaveLinkNotice';
import { hizmetIkonu } from '../core/hizmetIkonu';
import { directionsUrl } from '../core/maps';
import { downloadIcs } from '../core/ics';
import type { IconName } from '../components/Icon';
import './AppointmentPage.css';

const HERO: Record<AppointmentStatus, { icon: IconName; title: string; tone: string }> = {
  PENDING: { icon: 'hourglass', title: 'İsteğiniz iletildi', tone: 'pending' },
  CONFIRMED: { icon: 'checkCircle', title: 'Randevunuz onaylandı', tone: 'confirmed' },
  COMPLETED: { icon: 'check', title: 'Randevu tamamlandı', tone: 'completed' },
  CANCELED: { icon: 'xCircle', title: 'Randevu iptal edildi', tone: 'canceled' },
  REJECTED: { icon: 'calendarX', title: 'Bu saat uygun değil', tone: 'rejected' },
  NO_SHOW: { icon: 'info', title: 'Randevuya gelinmedi', tone: 'completed' },
};

type StepState = 'done' | 'now' | 'bad' | 'idle';

function getSteps(appt: PublicAppointment, proposal: boolean): Array<{ state: StepState; label: string }> {
  if (proposal) {
    return [
      { state: 'done', label: '1. İstek alındı' },
      { state: 'now', label: '2. Yeni saat yanıtı' },
      { state: 'idle', label: '3. Randevu saati' },
    ];
  }
  if (appt.status === 'PENDING') {
    return [
      { state: 'done', label: '1. İstek alındı' },
      { state: 'now', label: '2. Onay bekleniyor' },
      { state: 'idle', label: '3. Randevu saati' },
    ];
  }
  if (appt.status === 'CONFIRMED') {
    const d = parseDateTime(appt.startTime);
    const shortSlot = `${d.getDate()} ${monthShort(d)} · ${hm(appt.startTime.split('T')[1] ?? '00:00')}`;
    return [
      { state: 'done', label: '1. İstek alındı' },
      { state: 'done', label: '2. Onaylandı' },
      { state: 'now', label: `3. ${shortSlot}` },
    ];
  }
  if (appt.status === 'COMPLETED') {
    return [
      { state: 'done', label: '1. İstek alındı' },
      { state: 'done', label: '2. Onaylandı' },
      { state: 'done', label: '3. Tamamlandı' },
    ];
  }
  if (appt.status === 'REJECTED') {
    return [
      { state: 'done', label: '1. İstek alındı' },
      { state: 'bad', label: '2. Saat uygun değil' },
      { state: 'idle', label: '3. Yeni saat seçin' },
    ];
  }
  if (appt.status === 'CANCELED') {
    return [
      { state: 'done', label: '1. İstek alındı' },
      { state: 'bad', label: '2. İptal edildi' },
      { state: 'idle', label: '3. Yeni saat seçin' },
    ];
  }
  return [
    { state: 'done', label: '1. İstek alındı' },
    { state: 'done', label: '2. Onaylandı' },
    { state: 'bad', label: '3. Gelinmedi' },
  ];
}

function getStatusSubtitle(appt: PublicAppointment, proposal: boolean): string | null {
  if (proposal) {
    return `${appt.businessName} randevunuz için yeni bir saat önerdi.`;
  }
  if (appt.status === 'PENDING') {
    return `${appt.businessName} isteğinizi aldı. Onaylandığında bu sayfa kendiliğinden güncellenir.`;
  }
  if (appt.status === 'CONFIRMED') {
    return `Saatiniz kesinleşti. Sizi ${appt.businessName}’de bekliyoruz.`;
  }
  if (appt.status === 'REJECTED') {
    return appt.rejectReason ? `“${appt.rejectReason}”` : 'İşletme bu saat için isteğinizi kabul edemedi.';
  }
  if (appt.status === 'CANCELED') {
    return appt.rejectReason ? `${appt.rejectReason}.` : 'Bu randevu iptal edildi.';
  }
  return null;
}

function getTimeNote(appt: PublicAppointment, proposal: boolean): string {
  if (proposal) return 'Önerilen yeni saat · Yanıtınız bekleniyor';
  if (appt.status === 'PENDING') return 'İstenen saat · Süre onayda kesinleşir';
  if (appt.status === 'CONFIRMED') {
    const startHm = hm(appt.startTime.split('T')[1] ?? '00:00');
    const endHm = hm(appt.endTime.split('T')[1] ?? '00:00');
    return `${startHm} – ${endHm} · Kesinleşmiş saat`;
  }
  if (appt.status === 'REJECTED') return 'İstenen saat karşılanamadı';
  if (appt.status === 'CANCELED') return 'İptal edilen saat';
  if (appt.status === 'COMPLETED') return 'Tamamlanan randevu';
  return 'Randevuya gelinmedi';
}

/** Müşterinin randevu linki: /r/{token}. Onay bekleyen istekte durumu kendiliğinden yeniler. */
export function AppointmentPage() {
  useSeo({ title: 'Randevum · HadiBakıma', noindex: true });
  const { token = '' } = useParams();
  // Randevu penceresi yeni istekten sonra ?yeni=1 ile açar: bağlantıyı saklama önerisi gösterilir
  const [searchParams] = useSearchParams();
  const isNew = searchParams.get('yeni') === '1';
  const [appt, setAppt] = useState<PublicAppointment | null>(null);
  const [error, setError] = useState<string | null>(null);
  /** Sunucu 404: link yok ya da randevu bitiminden 30 gün geçti. */
  const [expired, setExpired] = useState(false);
  /** Yoklama sırasında oluşan geçici hata; sayfayı değiştirmez, yalnız şerit gösterir. */
  const [refreshError, setRefreshError] = useState<string | null>(null);
  const [canceling, setCanceling] = useState(false);
  const [copied, setCopied] = useState(false);
  /** Tarayıcı confirm/alert yerine uygulama içi pencere ve satır içi hata. */
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);
  const [showLink, setShowLink] = useState(false);
  const [proposalLoading, setProposalLoading] = useState(false);
  const [proposalMessage, setProposalMessage] = useState<string | null>(null);
  const [choosing, setChoosing] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [reviewSaving, setReviewSaving] = useState(false);
  const [reviewError, setReviewError] = useState<string | null>(null);

  const load = useCallback(async (silent = false) => {
    try {
      const a = await getAppointment(token);
      setAppt(a);
      setError(null);
      setRefreshError(null);
      // Linkle açıldıysa da "Randevularım"a ekle
      rememberToken(a.manageToken);
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) {
        forgetToken(token);
        setAppt(null);
        setExpired(true);
        return;
      }
      const message = errorMessage(e);
      if (silent) {
        setRefreshError(message);
      } else {
        setError(message);
      }
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  // Personel onaylayınca sayfa kendiliğinden güncellensin.
  // Sekme gizliyken istek atılmaz; görünür olunca hemen bir kez tazelenir.
  useEffect(() => {
    if (appt?.status !== 'PENDING') return;
    const tick = () => {
      if (document.hidden) return;
      load(true);
    };
    const id = window.setInterval(tick, 30000);
    const onVisible = () => {
      if (!document.hidden) load(true);
    };
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [appt?.status, load]);

  async function doCancel() {
    setConfirmOpen(false);
    setCanceling(true);
    setActionError(null);
    try {
      setAppt(await cancelAppointment(token));
      setError(null);
      setRefreshError(null);
    } catch (e) {
      setActionError(errorMessage(e));
    } finally {
      setCanceling(false);
    }
  }

  async function handleAcceptProposal() {
    setProposalLoading(true);
    setActionError(null);
    setProposalMessage(null);
    try {
      const updated = await acceptProposal(token);
      setAppt(updated);
      setProposalMessage('Randevunuz yeni saate alındı.');
    } catch (e) {
      const msg = errorMessage(e);
      setActionError(msg);
      void load();
    } finally {
      setProposalLoading(false);
    }
  }

  async function handleReviewSubmit(e: React.FormEvent) {
    e.preventDefault();
    setReviewSaving(true);
    setReviewError(null);
    try {
      const saved = await submitReview(token, reviewRating, reviewComment);
      setAppt((prev) => (prev ? { ...prev, review: saved } : prev));
    } catch (err) {
      setReviewError(errorMessage(err));
    } finally {
      setReviewSaving(false);
    }
  }

  async function share() {
    const url = window.location.origin + `/r/${token}`;
    if (navigator.share) {
      navigator.share({ title: 'Randevum', url }).catch(() => undefined);
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setShowLink(true);
    }
  }

  if (expired) {
    return (
      <div className="container narrow page">
        <EmptyState
          icon={<Icon name="calendarX" size={40} />}
          title="Bu linkin süresi doldu"
          subtitle="Randevu linkleri randevudan 30 gün sonra kapanır. İşletmeden yeni randevu alabilirsiniz."
        />
        <div className="stack" style={{ marginTop: 16 }}>
          <Link to="/ara" className="btn btn-primary">Randevu alın</Link>
          <Link to="/randevularim" className="btn btn-ghost">Randevularım</Link>
        </div>
      </div>
    );
  }
  if (error && !appt) {
    return (
      <div className="container narrow page">
        <EmptyState icon={<Icon name="search" size={40} />} title="Randevu bulunamadı" subtitle={error} />
        <div className="stack" style={{ marginTop: 16 }}>
          <Button variant="secondary" onClick={() => load()}>Tekrar deneyin</Button>
          <Link to="/randevularim" className="btn btn-ghost">Randevularım</Link>
        </div>
      </div>
    );
  }
  if (!appt) return <AppointmentDetailSkeleton />;

  const hero = HERO[appt.status];
  const pageUrl = window.location.origin + `/r/${token}`;
  const upcoming = appt.status === 'PENDING' || appt.status === 'CONFIRMED';
  const proposal = upcoming && !!appt.proposedStartTime;
  const tone = proposal ? 'proposal' : hero.tone;
  const subtitle = getStatusSubtitle(appt, proposal);
  const steps = getSteps(appt, proposal);
  const mapsHref = directionsUrl(appt.businessLatitude, appt.businessLongitude, appt.businessAddress);
  const hasMapCoords = upcoming && mapsHref && appt.businessLatitude != null && appt.businessLongitude != null;
  const displayWhen = formatLong(proposal ? appt.proposedStartTime! : appt.startTime);
  const timeNote = getTimeNote(appt, proposal);

  const addToCalendar = () =>
    downloadIcs({
      uid: appt.manageToken,
      title: `${appt.status === 'PENDING' ? 'Onay bekliyor: ' : ''}${appt.serviceNames.join(', ')} · ${appt.businessName}`,
      start: appt.startTime,
      end: appt.endTime,
      location: appt.businessAddress,
      description: `Randevunuzu buradan takip edin ya da iptal edin: ${pageUrl}`,
      url: pageUrl,
    });

  return (
    <div className="container narrow page appt-page">
      {/* 1. Durum başlığı + 3 adımlı canlı ilerleme çubuğu */}
      <section className={`appt-head tone-${tone}`}>
        <div className="appt-head-row">
          <div className="appt-head-main">
            <div className="appt-title-line">
              <span className="appt-title-icon" aria-hidden="true">
                {!proposal && (appt.status === 'CONFIRMED' || appt.status === 'COMPLETED') ? (
                  <AnimatedCheck size={22} />
                ) : (
                  <Icon name={proposal ? 'clock' : hero.icon} size={20} />
                )}
              </span>
              <h1>{proposal ? 'Saat değişikliği önerisi' : hero.title}</h1>
            </div>
            {subtitle ? <p className="appt-head-sub">{subtitle}</p> : null}
          </div>
          {proposal ? (
            <span className="appt-proposal-badge">Yanıt bekleniyor</span>
          ) : (
            <StatusBadge status={appt.status} />
          )}
        </div>

        <ol className="appt-stepper" aria-label="Randevu aşamaları">
          {steps.map((s) => (
            <li key={s.label} className={`appt-step ${s.state}`} aria-current={s.state === 'now' ? 'step' : undefined}>
              <div className="appt-step-bar" aria-hidden="true" />
              <span className="appt-step-lbl">{s.label}</span>
            </li>
          ))}
        </ol>
      </section>

      {refreshError ? (
        <div className="notice notice-warning" role="status" aria-live="polite">
          <Icon name="info" size={16} />
          <span>Bağlantı kurulamadı; gösterilen bilgiler son alınan kayıt. Yeniden deneniyor.</span>
          <button type="button" className="link-btn" onClick={() => load(true)}>Şimdi deneyin</button>
        </div>
      ) : null}

      {proposalMessage ? (
        <div className="notice notice-soft" role="status" aria-live="polite">
          <Icon name="checkCircle" size={16} />
          <span>{proposalMessage}</span>
        </div>
      ) : null}

      {actionError ? (
        <div className="notice notice-warning" role="alert">
          <Icon name="info" size={16} />
          <span>{actionError}</span>
        </div>
      ) : null}

      {/* 1b. Aktif randevuda işletme duyurusu (varsa) */}
      {upcoming && appt.activeAnnouncement ? (
        <section className="appt-announce" aria-label="İşletme duyurusu">
          <div className="appt-announce-top">
            <span className="appt-announce-badge">{announcementKindLabel(appt.activeAnnouncement.kind)}</span>
            <strong>{appt.activeAnnouncement.title}</strong>
          </div>
          <p className="appt-announce-msg">{appt.activeAnnouncement.message}</p>
        </section>
      ) : null}

      {/* 2. Birleşik akıllı özet kartı: tarih, tutar, hizmet/personel, hızlı eylemler ve adres + mini harita */}
      <section className="appt-card">
        <div className="appt-summary">
          <div className="appt-summary-main">
            <div className="appt-biz-name">{appt.businessName}</div>
            <div className="appt-when">{displayWhen}</div>
            <div className="appt-when-note">{timeNote}</div>
          </div>
          <div className="appt-price-pill">{formatPrice(appt.totalPrice)}</div>
        </div>

        <div className="appt-chips">
          <span className="appt-chip">
            <Icon name={hizmetIkonu(appt.serviceNames[0] ?? '')} size={15} />
            <span>{appt.serviceNames.join(', ')}</span>
          </span>
          <span className="appt-chip">
            <Icon name="user" size={15} />
            <span>{appt.staffName ?? 'Personeli işletme seçecek'}</span>
          </span>
        </div>

        {/* İşletme saat değişikliği önerdiyse kartın içinde doğrudan karar alanı */}
        {proposal ? (
          <div className="appt-proposal">
            <div className="appt-proposal-compare">
              <span className="appt-proposal-old">Eski: {formatLong(appt.startTime)}</span>
              <Icon name="arrowRight" size={15} />
              <span className="appt-proposal-new">Önerilen: {formatLong(appt.proposedStartTime!)}</span>
            </div>
            {(appt.proposedStaffName && appt.proposedStaffName !== appt.staffName) || appt.proposalExpiresAt ? (
              <div className="appt-proposal-meta">
                {appt.proposedStaffName && appt.proposedStaffName !== appt.staffName ? (
                  <span>Personel: {appt.proposedStaffName}</span>
                ) : null}
                {appt.proposalExpiresAt ? (
                  <span>Yanıt için son: {formatLong(appt.proposalExpiresAt)}</span>
                ) : null}
              </div>
            ) : null}
            <div className="appt-proposal-actions">
              <Button
                variant="primary"
                loading={proposalLoading}
                onClick={handleAcceptProposal}
                disabled={proposalLoading}
              >
                Yeni saati kabul edin
              </Button>
              {!choosing ? (
                <Button variant="secondary" onClick={() => setChoosing(true)} disabled={proposalLoading}>
                  Başka saat seçin
                </Button>
              ) : null}
            </div>
            {choosing ? (
              <RescheduleChooser
                appt={appt}
                token={token}
                onDone={(updated) => {
                  setAppt(updated);
                  setChoosing(false);
                  setProposalMessage('Seçtiğiniz saat işletmeye iletildi; onaylayınca bu sayfa güncellenir.');
                }}
              />
            ) : null}
          </div>
        ) : null}

        {/* Reddedildi / iptal edildi ise birincil tekrar randevu düğmesi */}
        {appt.status === 'REJECTED' || appt.status === 'CANCELED' ? (
          <div className="appt-rebook-bar">
            <Link to={appt.rebookPath ?? `/b/${appt.businessSlug}`} className="btn btn-primary btn-block">
              <Icon name="calendar" size={18} /> Başka saat seçin
            </Link>
          </div>
        ) : null}

        {/* Yatay hızlı eylem şeridi */}
        <div className="appt-actions-bar">
          {upcoming ? (
            <button type="button" className="appt-act" onClick={addToCalendar}>
              <Icon name="calendar" size={18} />
              <span>Takvim</span>
            </button>
          ) : null}
          {upcoming && mapsHref ? (
            <a className="appt-act" href={mapsHref} target="_blank" rel="noreferrer">
              <Icon name="navigation" size={18} />
              <span>Yol tarifi</span>
            </a>
          ) : null}
          {appt.businessPhone ? (
            <a className="appt-act" href={`tel:${appt.businessPhone.replace(/\s/g, '')}`}>
              <Icon name="phone" size={18} />
              <span>Arayın</span>
            </a>
          ) : null}
          <button type="button" className={`appt-act${copied ? ' is-done' : ''}`} onClick={share}>
            <Icon name={copied ? 'check' : 'share'} size={18} />
            <span>{copied ? 'Kopyalandı' : 'Paylaşın'}</span>
          </button>
        </div>

        <span className="sr-only" role="status" aria-live="polite">
          {copied ? 'Bağlantı panoya kopyalandı' : ''}
        </span>

        {/* Adres + satır içi mini harita önizlemesi */}
        {appt.businessAddress || hasMapCoords ? (
          <div className="appt-loc-strip">
            <div className="appt-loc-text">
              <div className="appt-loc-label">Adres</div>
              {appt.businessAddress ? (
                <div className="appt-loc-addr">{tidyAddress(appt.businessAddress)}</div>
              ) : null}
              {!hasMapCoords && upcoming && mapsHref ? (
                <a className="appt-loc-dir" href={mapsHref} target="_blank" rel="noreferrer">
                  <Icon name="navigation" size={14} /> Yol tarifi alın
                </a>
              ) : null}
            </div>
            {hasMapCoords ? (
              <MapCard
                compact
                lat={appt.businessLatitude!}
                lng={appt.businessLongitude!}
                href={mapsHref}
                label={appt.businessName}
              />
            ) : null}
          </div>
        ) : null}
      </section>

      {/* 3. Yeni randevu için bağlantıyı WhatsApp'ta sakla şeridi */}
      {isNew && upcoming ? <SaveLinkNotice url={pageUrl} /> : null}

      {/* 3b. Tamamlanan randevuda doğrulanmış müşteri değerlendirmesi (rafa kaldırıldı) */}
      {SHOW_REVIEWS && appt.status === 'COMPLETED' ? (
        <section className="appt-review-card" aria-label="Randevu değerlendirmesi">
          {appt.review ? (
            <>
              <div className="appt-review-head">
                <h2>Değerlendirmeniz</h2>
                <span className="appt-stars-inline" aria-label={`${appt.review.rating} üzerinden 5 yıldız`}>
                  {[1, 2, 3, 4, 5].map((n) => (
                    <span key={n} className={n <= appt.review!.rating ? 'appt-star on' : 'appt-star'}>★</span>
                  ))}
                </span>
              </div>
              {appt.review.comment ? <p className="appt-review-body">“{appt.review.comment}”</p> : null}
              {appt.review.ownerReply ? (
                <div className="appt-review-reply">
                  <strong>{appt.businessName} yanıtı</strong>
                  <p>{appt.review.ownerReply}</p>
                </div>
              ) : null}
            </>
          ) : (
            <form className="appt-review-form" onSubmit={handleReviewSubmit}>
              <div className="appt-review-head">
                <div>
                  <h2>Deneyiminizi değerlendirin</h2>
                  <p className="appt-review-sub">Yorumunuz yalnız adınız ve soyadınızın baş harfiyle yayınlanır.</p>
                </div>
              </div>
              <div className="appt-star-picker" role="radiogroup" aria-label="Puanınız">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    role="radio"
                    aria-checked={reviewRating === n}
                    aria-label={`${n} yıldız`}
                    className={n <= reviewRating ? 'appt-star-btn on' : 'appt-star-btn'}
                    onClick={() => setReviewRating(n)}
                  >
                    ★
                  </button>
                ))}
              </div>
              <textarea
                className="input appt-review-input"
                rows={3}
                maxLength={500}
                placeholder="Hizmet, ilgi veya ortam hakkında kısa bir not (isteğe bağlı)"
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
              />
              {reviewError ? <p className="appt-review-err" role="alert">{reviewError}</p> : null}
              <Button type="submit" variant="primary" loading={reviewSaving} disabled={reviewSaving}>
                Değerlendirmeyi gönderin
              </Button>
            </form>
          )}
        </section>
      ) : null}

      {showLink ? (
        <div className="notice">
          <span>Bağlantıyı elle kopyalayın:</span>
          <input
            type="text"
            readOnly
            value={pageUrl}
            onFocus={(e) => e.currentTarget.select()}
            aria-label="Randevu bağlantısı"
            style={{ flex: '1 1 100%', minHeight: 44, padding: '10px 12px', borderRadius: 10, border: '1px solid var(--border)' }}
          />
        </div>
      ) : null}

      {/* 4. Sessiz alt bağlantılar: işletme sayfasına dönüş ve iptal */}
      <div className="appt-foot">
        <Link to={`/b/${appt.businessSlug}`} className="appt-foot-link">
          <Icon name="arrowLeft" size={16} /> İşletme sayfasına dönün
        </Link>
        {appt.cancellable && upcoming ? (
          <button
            type="button"
            className="appt-foot-cancel"
            disabled={canceling}
            onClick={() => setConfirmOpen(true)}
          >
            {canceling ? 'İptal ediliyor…' : appt.status === 'PENDING' ? 'İsteği iptal edin' : 'Randevuyu iptal edin'}
          </button>
        ) : null}
        {!appt.cancellable && appt.status === 'CONFIRMED' ? (
          <p className="appt-cancel-note">
            Randevuya az kaldığı için online iptal edilemez; değişiklik için işletmeyi arayın.
          </p>
        ) : null}
      </div>

      <ConfirmDialog
        open={confirmOpen}
        danger
        busy={canceling}
        title={appt.status === 'PENDING' ? 'İsteği iptal etmek istiyor musunuz?' : 'Randevuyu iptal etmek istiyor musunuz?'}
        message={
          appt.status === 'PENDING'
            ? 'Personel bu isteği henüz onaylamadı. İptal ederseniz istek listeden kalkar.'
            : 'Bu randevu iptal edilecek ve saat başkalarına açılacak. Bu işlem geri alınamaz.'
        }
        confirmLabel={appt.status === 'PENDING' ? 'İsteği iptal edin' : 'Randevuyu iptal edin'}
        onConfirm={doCancel}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}
