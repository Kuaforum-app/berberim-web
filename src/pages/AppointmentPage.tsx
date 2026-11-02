import { useCallback, useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';

import { Button, EmptyState, PageSpinner, StatusBadge } from '../components/ui';
import { errorMessage } from '../core/api';
import { rememberToken } from '../core/storage';
import { formatLong, formatPrice, hm } from '../core/types';
import type { AppointmentStatus, PublicAppointment } from '../core/types';
import { cancelAppointment, getAppointment } from '../services/publicService';
import { useSeo } from '../core/seo';

const HERO: Record<AppointmentStatus, { icon: string; title: string; tone: string }> = {
  PENDING: { icon: '⏳', title: 'İsteğin iletildi', tone: 'pending' },
  CONFIRMED: { icon: '✅', title: 'Randevun onaylandı', tone: 'confirmed' },
  COMPLETED: { icon: '✂', title: 'Randevu tamamlandı', tone: 'completed' },
  CANCELED: { icon: '✕', title: 'Randevu iptal edildi', tone: 'canceled' },
  REJECTED: { icon: '🙁', title: 'Bu saat uygun değil', tone: 'rejected' },
  NO_SHOW: { icon: '•', title: 'Randevuya gelinmedi', tone: 'completed' },
};

/** Müşterinin randevu linki: /r/{token}. Onay bekleyen istekte durumu kendiliğinden yeniler. */
export function AppointmentPage() {
  useSeo({ title: 'Randevum · Berberim', noindex: true });
  const { token = '' } = useParams();
  const [params] = useSearchParams();
  const isNew = params.get('yeni') === '1';
  const [appt, setAppt] = useState<PublicAppointment | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [canceling, setCanceling] = useState(false);
  const [copied, setCopied] = useState(false);

  const load = useCallback(async () => {
    try {
      const a = await getAppointment(token);
      setAppt(a);
      // Linkle açıldıysa da "Randevularım"a ekle
      rememberToken(a.manageToken);
    } catch (e) {
      setError(errorMessage(e));
    }
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  // Berber onaylayınca sayfa kendiliğinden güncellensin
  useEffect(() => {
    if (appt?.status !== 'PENDING') return;
    const id = window.setInterval(load, 30000);
    return () => window.clearInterval(id);
  }, [appt?.status, load]);

  async function cancel() {
    if (!window.confirm('Randevu isteğini iptal etmek istediğine emin misin?')) return;
    setCanceling(true);
    try {
      setAppt(await cancelAppointment(token));
    } catch (e) {
      window.alert(errorMessage(e));
    } finally {
      setCanceling(false);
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
      window.prompt('Bağlantıyı kopyala:', url);
    }
  }

  if (error) {
    return (
      <div className="container narrow page">
        <EmptyState icon="🔎" title="Randevu bulunamadı" subtitle={error} />
      </div>
    );
  }
  if (!appt) return <PageSpinner />;

  const hero = HERO[appt.status];
  const time =
    appt.status === 'PENDING'
      ? `${formatLong(appt.startTime)} (istenen saat)`
      : `${formatLong(appt.startTime)} – ${hm(appt.endTime.split('T')[1])}`;

  return (
    <div className="container narrow page">
      <div className={`status-hero tone-${hero.tone}`}>
        <div className="status-icon">{hero.icon}</div>
        <h1>{hero.title}</h1>
        {appt.status === 'PENDING' ? (
          <p>
            {appt.businessName} isteğini aldı. Berber onayladığında saat ve süre kesinleşecek; bu sayfa kendiliğinden
            güncellenir.
          </p>
        ) : null}
        {appt.status === 'CONFIRMED' ? <p>Randevu saatin: {formatLong(appt.startTime)}. Seni bekliyoruz!</p> : null}
        {appt.status === 'REJECTED' ? (
          <p>{appt.rejectReason ? `“${appt.rejectReason}”` : 'İşletme bu saat için isteğini kabul edemedi.'}</p>
        ) : null}
      </div>

      {isNew && appt.status === 'PENDING' ? (
        <div className="notice notice-soft">
          💡 Bu sayfanın bağlantısını kaybetme: "Randevularım" bölümünde de saklanıyor. İstersen kendine gönder.
        </div>
      ) : null}

      <div className="card stack" style={{ gap: 10 }}>
        <div className="spread">
          <strong style={{ fontSize: 18 }}>{appt.businessName}</strong>
          <StatusBadge status={appt.status} />
        </div>
        <div className="detail">
          <span>📅</span>
          {time}
        </div>
        <div className="detail">
          <span>💈</span>
          {appt.staffName ?? 'Berberi işletme seçecek'}
        </div>
        <div className="detail">
          <span>✂</span>
          {appt.serviceNames.join(', ')}
        </div>
        <div className="detail">
          <span>💳</span>
          <span className="amount">{formatPrice(appt.totalPrice)}</span>
        </div>
        {appt.businessAddress ? (
          <div className="detail">
            <span>📍</span>
            {appt.businessAddress}
          </div>
        ) : null}
      </div>

      <div className="stack" style={{ marginTop: 16 }}>
        {appt.status === 'REJECTED' || appt.status === 'CANCELED' ? (
          <Link to={`/b/${appt.businessSlug}`} className="btn btn-primary btn-block">
            Başka bir saat seç
          </Link>
        ) : null}
        <div className="row">
          {appt.businessPhone ? (
            <a className="btn btn-secondary" style={{ flex: 1 }} href={`tel:${appt.businessPhone.replace(/\s/g, '')}`}>
              📞 Ara
            </a>
          ) : null}
          <Button variant="secondary" style={{ flex: 1 }} onClick={share}>
            {copied ? 'Kopyalandı ✓' : '🔗 Paylaş'}
          </Button>
        </div>
        {appt.cancellable && (appt.status === 'PENDING' || appt.status === 'CONFIRMED') ? (
          <Button variant="danger" loading={canceling} onClick={cancel}>
            {appt.status === 'PENDING' ? 'İsteği iptal et' : 'Randevuyu iptal et'}
          </Button>
        ) : appt.status === 'CONFIRMED' ? (
          <p className="muted small" style={{ textAlign: 'center' }}>
            Randevuya az kaldığı için online iptal edilemez; değişiklik için işletmeyi arayın.
          </p>
        ) : null}
        <Link to={`/b/${appt.businessSlug}`} className="btn btn-ghost">
          İşletme sayfasına dön
        </Link>
      </div>
    </div>
  );
}
