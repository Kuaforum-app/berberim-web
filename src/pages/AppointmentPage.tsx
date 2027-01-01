import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';

import { Button, EmptyState, StatusBadge } from '../components/ui';
import { AnimatedCheck } from '../components/BusinessSkeleton';
import { AppointmentDetailSkeleton } from '../components/PageSkeletons';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { ApiError, errorMessage } from '../core/api';
import { forgetToken, rememberToken } from '../core/storage';
import { formatLong, formatPrice, hm, tidyAddress } from '../core/types';
import type { AppointmentStatus, PublicAppointment } from '../core/types';
import { cancelAppointment, getAppointment, acceptProposal } from '../services/publicService';
import { useSeo } from '../core/seo';
import { Icon } from '../components/Icon';
import { MapCard } from '../components/MapCard';
import { RescheduleChooser } from '../components/RescheduleChooser';
import { SaveLinkNotice } from '../components/SaveLinkNotice';
import { hizmetIkonu } from '../core/hizmetIkonu';
import { directionsUrl } from '../core/maps';
import { downloadIcs } from '../core/ics';
import type { IconName } from '../components/Icon';

const HERO: Record<AppointmentStatus, { icon: IconName; title: string; tone: string }> = {
  PENDING: { icon: 'hourglass', title: 'İsteğiniz iletildi', tone: 'pending' },
  CONFIRMED: { icon: 'checkCircle', title: 'Randevunuz onaylandı', tone: 'confirmed' },
  COMPLETED: { icon: 'check', title: 'Randevu tamamlandı', tone: 'completed' },
  CANCELED: { icon: 'xCircle', title: 'Randevu iptal edildi', tone: 'canceled' },
  REJECTED: { icon: 'calendarX', title: 'Bu saat uygun değil', tone: 'rejected' },
  NO_SHOW: { icon: 'info', title: 'Randevuya gelinmedi', tone: 'completed' },
};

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

  /**
   * @param silent yoklama çağrısı: hata sayfayı kilitlemez, yalnız şerit gösterir.
   * İlk yüklemede hata varsa tam sayfa "bulunamadı" gösterilir; sonraki başarılı çağrı
   * bu hatayı TEMİZLER (eskiden temizlemiyordu ve sayfa sonsuza kadar kilitli kalıyordu).
   */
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
        // Elimizde gösterilecek veri var: sayfayı düşürme, yalnız uyar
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
  // Sekme gizliyken istek atılmaz (pilde ve veride boşa yük); görünür olunca hemen bir kez tazelenir.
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
      // Saat dolduysa (409) ya da süre geçtiyse öneri sunucuda silinmiş olabilir: güncel hâli göster
      void load();
    } finally {
      setProposalLoading(false);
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
      // Pano izni yok: adresi seçilebilir bir alanda göster (tarayıcı prompt'u yerine)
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
  // Tam sayfa hata yalnız elimizde gösterilecek veri yokken: veri varsa sayfa açık kalır.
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
  // İşletme yeni saat istedi: müşteri yanıtı bekleniyor (sunucu bu durumda randevuyu PENDING'e alır)
  const proposal = upcoming && !!appt.proposedStartTime;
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
  const mapsHref = directionsUrl(appt.businessLatitude, appt.businessLongitude, appt.businessAddress);
  const time =
    appt.status === 'PENDING'
      ? `${formatLong(appt.startTime)} (istenen saat)`
      : `${formatLong(appt.startTime)} – ${hm(appt.endTime.split('T')[1])}`;

  return (
    <div className="container narrow page">
      <div className={`status-hero tone-${hero.tone}`}>
        <div className="status-icon">
          {!proposal && (appt.status === 'CONFIRMED' || appt.status === 'COMPLETED') ? (
            <AnimatedCheck size={40} />
          ) : (
            <Icon name={hero.icon} size={40} />
          )}
        </div>
        <h1>{proposal ? 'Saat değişikliği isteği' : hero.title}</h1>
        {proposal ? (
          <p>{appt.businessName} randevunuzun saatini değiştirmek istiyor. Önerilen saati aşağıdan kabul edebilirsiniz.</p>
        ) : appt.status === 'PENDING' ? (
          <p>
            {appt.businessName} isteğinizi aldı. Personel onayladığında saat ve süre kesinleşecek; bu sayfa kendiliğinden
            güncellenir.
          </p>
        ) : null}
        {appt.status === 'CONFIRMED' && !proposal ? <p>Randevu saatiniz: {formatLong(appt.startTime)}. Sizi bekliyoruz!</p> : null}
        {appt.status === 'REJECTED' ? (
          <p>{appt.rejectReason ? `“${appt.rejectReason}”` : 'İşletme bu saat için isteğinizi kabul edemedi.'}</p>
        ) : null}
        {appt.status === 'CANCELED' && appt.rejectReason ? <p>{appt.rejectReason}.</p> : null}
      </div>

      {refreshError ? (
        <div className="notice notice-warning" role="status" aria-live="polite">
          <Icon name="info" size={16} />
          <span>Bağlantı kurulamadı; gösterilen bilgiler son alınan kayıt. Yeniden deneniyor.</span>
          <button type="button" className="link-btn" onClick={() => load(true)}>Şimdi deneyin</button>
        </div>
      ) : null}

      {/* Öneri kartı: onaylı randevuda işletme yeni saat önerdiğinde */}
      {proposal ? (
        <div className="card stack" style={{ gap: 10, marginBottom: 16 }}>
          <h2 style={{ margin: 0, fontSize: 18, fontWeight: 600 }}>İşletme saatini değiştirmek istiyor</h2>
          <p style={{ margin: 0, color: 'var(--muted)' }}>Şu anki saat: {formatLong(appt.startTime)}</p>
          <p style={{ margin: 0 }}>
            Önerilen saat: <strong>{formatLong(appt.proposedStartTime!)}</strong>
          </p>
          {appt.proposedStaffName && appt.proposedStaffName !== appt.staffName ? (
            <p style={{ margin: 0 }}>Personel: {appt.proposedStaffName}</p>
          ) : null}
          {appt.proposalExpiresAt ? (
            <p style={{ margin: 0, fontSize: 13, color: 'var(--muted)' }}>Yanıt için son: {formatLong(appt.proposalExpiresAt)}</p>
          ) : null}
          <div className="row" style={{ marginTop: 8 }}>
            <Button
              variant="primary"
              style={{ flex: 1 }}
              loading={proposalLoading}
              onClick={handleAcceptProposal}
              disabled={proposalLoading}
            >
              Yeni saati kabul edin
            </Button>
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
          ) : (
            <Button variant="secondary" onClick={() => setChoosing(true)} disabled={proposalLoading}>
              İstediğiniz bir saati seçin
            </Button>
          )}
        </div>
      ) : null}
      {proposalMessage ? (
        <div className="notice notice-soft" role="status" aria-live="polite" style={{ marginBottom: 16 }}>
          <Icon name="checkCircle" size={16} />
          <span>{proposalMessage}</span>
        </div>
      ) : null}

      <div className="card stack" style={{ gap: 10 }}>
        <div className="spread">
          <strong style={{ fontSize: 18 }}>{appt.businessName}</strong>
          <StatusBadge status={appt.status} />
        </div>
        <div className="detail">
          <Icon name="calendar" size={18} />
          {time}
        </div>
        <div className="detail">
          <Icon name="user" size={18} />
          {appt.staffName ?? 'Personeli işletme seçecek'}
        </div>
        <div className="detail">
          <Icon name={hizmetIkonu(appt.serviceNames[0] ?? '')} size={18} />
          {appt.serviceNames.join(', ')}
        </div>
        <div className="detail">
          <Icon name="banknote" size={18} />
          <span className="amount">{formatPrice(appt.totalPrice)}</span>
        </div>
        {appt.businessAddress ? (
          <div className="detail">
            <Icon name="mapPin" size={18} />
            {tidyAddress(appt.businessAddress)}
          </div>
        ) : null}
      </div>

      {/* Gidilecek randevuda (bekleyen/onaylı) harita kartı: dokununca telefonun harita uygulaması yol tarifi açar */}
      {(appt.status === 'PENDING' || appt.status === 'CONFIRMED') && mapsHref ? (
        appt.businessLatitude != null && appt.businessLongitude != null ? (
          <MapCard lat={appt.businessLatitude} lng={appt.businessLongitude} href={mapsHref} label={appt.businessName} />
        ) : (
          <a className="btn btn-secondary btn-block" style={{ marginTop: 16 }} href={mapsHref} target="_blank" rel="noreferrer">
            <Icon name="navigation" size={18} /> Yol tarifi alın
          </a>
        )
      ) : null}

      {isNew && (appt.status === 'PENDING' || appt.status === 'CONFIRMED') ? (
        <SaveLinkNotice url={window.location.origin + `/r/${token}`} />
      ) : null}

      <div className="stack" style={{ marginTop: 16 }}>
        {upcoming ? (
          <div className="row">
            <Button variant="primary" style={{ flex: 1 }} onClick={addToCalendar}>
              <Icon name="calendar" size={18} /> Takvime ekleyin
            </Button>
          </div>
        ) : null}
        {appt.status === 'REJECTED' || appt.status === 'CANCELED' ? (
          <Link to={appt.rebookPath ?? `/b/${appt.businessSlug}`} className="btn btn-primary btn-block">
            Başka saat seçin
          </Link>
        ) : null}
        <div className="row">
          {appt.businessPhone ? (
            <a className="btn btn-secondary" style={{ flex: 1 }} href={`tel:${appt.businessPhone.replace(/\s/g, '')}`}>
              <Icon name="phone" size={18} /> Arayın
            </a>
          ) : null}
          <Button variant="secondary" style={{ flex: 1 }} onClick={share}>
            {copied ? <><Icon name="check" size={18} /> Kopyalandı</> : <><Icon name="share" size={18} /> Paylaşın</>}
          </Button>
        </div>
        {/* Ekran okuyucu "Kopyalandı" geri bildirimini duysun (görsel değişiklik tek başına yeterli değil) */}
        <span className="sr-only" role="status" aria-live="polite">
          {copied ? 'Bağlantı panoya kopyalandı' : ''}
        </span>
        {appt.cancellable && (appt.status === 'PENDING' || appt.status === 'CONFIRMED') ? (
          <Button variant="danger" loading={canceling} onClick={() => setConfirmOpen(true)}>
            {appt.status === 'PENDING' ? 'İsteği iptal edin' : 'Randevuyu iptal edin'}
          </Button>
        ) : appt.status === 'CONFIRMED' ? (
          <p className="muted small" style={{ textAlign: 'center' }}>
            Randevuya az kaldığı için online iptal edilemez; değişiklik için işletmeyi arayın.
          </p>
        ) : null}
        <Link to={`/b/${appt.businessSlug}`} className="btn btn-ghost">
          İşletme sayfasına dönün
        </Link>
      </div>

      {showLink ? (
        <div className="notice" style={{ marginTop: 12 }}>
          <span>Bağlantıyı elle kopyalayın:</span>
          <input
            type="text"
            readOnly
            value={window.location.origin + `/r/${token}`}
            onFocus={(e) => e.currentTarget.select()}
            aria-label="Randevu bağlantısı"
            style={{ flex: '1 1 100%', minHeight: 44, padding: '10px 12px', borderRadius: 10, border: '1px solid var(--border)' }}
          />
        </div>
      ) : null}

      {actionError ? (
        <div className="notice notice-warning" role="alert">
          <Icon name="info" size={16} />
          <span>{actionError}</span>
        </div>
      ) : null}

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
