import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { EmptyState, StatusBadge } from '../components/ui';
import { AppointmentsListSkeleton } from '../components/PageSkeletons';
import { ApiError, errorMessage } from '../core/api';
import { pickVisible } from '../core/myAppointments';
import { forgetToken, savedTokens } from '../core/storage';
import { formatLong } from '../core/types';
import type { PublicAppointment } from '../core/types';
import { getAppointment } from '../services/publicService';
import { useSeo } from '../core/seo';
import { Icon } from '../components/Icon';

/** Biten ya da gerçekleşmeyen randevu: aynısını yeni bir gün/saate isteyebilir. Yaklaşan bekleyen/onaylı randevuda gösterilmez. */
function canRebook(a: PublicAppointment): boolean {
  if (a.status === 'PENDING' || a.status === 'CONFIRMED') return new Date(a.startTime).getTime() < Date.now();
  return true;
}

/** Bu cihazdan gönderilen istekler ve randevular (hesap yok, token'lar cihazda saklı). */
export function MyAppointmentsPage() {
  useSeo({ title: 'Randevularım · HadiBakıma', noindex: true });
  const [items, setItems] = useState<PublicAppointment[] | null>(null);
  /** Yüklenemeyen randevu sayısı: sessizce düşürmek yerine kullanıcıya söylenir. */
  const [failed, setFailed] = useState(0);
  const [firstError, setFirstError] = useState<string | null>(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    const tokens = savedTokens();
    let missed = 0;
    let firstMessage: string | null = null;

    Promise.all(
      tokens.map((t) =>
        getAppointment(t).catch((e) => {
          // Yalnız "böyle bir randevu yok" (404) listeden düşürülür ve token silinir.
          // Ağ/zaman aşımı/5xx: kayıt gizlenmez, sayılır ve kullanıcıya bildirilir.
          if (e instanceof ApiError && e.status === 404) {
            forgetToken(t);
          } else {
            missed += 1;
            if (!firstMessage) firstMessage = errorMessage(e);
          }
          return null;
        }),
      ),
    ).then((list) => {
      if (!active) return;
      const ok = list.filter((x): x is PublicAppointment => x !== null);
      const visible = pickVisible(ok, new Date());
      // Listede görünmeyenlerin belirteçleri depoda tutulmaz (depo 30 kayıtla sınırlı).
      // Bazı kayıtlar yüklenemediyse budama yapılmaz: eksik veriye dayanıp geçerli belirteç silinmesin.
      if (missed === 0) {
        const shown = new Set(visible.map((a) => a.manageToken));
        for (const a of ok) if (!shown.has(a.manageToken)) forgetToken(a.manageToken);
      }
      setItems(visible);
      setFailed(missed);
      setFirstError(firstMessage);
    });
    return () => {
      active = false;
    };
  }, [reloadKey]);

  if (!items) return <AppointmentsListSkeleton />;

  return (
    <div className="container narrow page">
      <h1 className="page-title">Randevularım</h1>
      <p className="page-subtitle">Bu cihazdan gönderdiğiniz istekler ve randevular.</p>

      {failed > 0 ? (
        <div className="notice notice-warning" role="alert">
          <Icon name="info" size={16} />
          <span>
            {failed === 1
              ? '1 randevu yüklenemedi.'
              : `${failed} randevu yüklenemedi.`}{' '}
            {firstError ?? 'Bağlantınızı kontrol edip tekrar deneyin.'}
          </span>
          <button type="button" className="link-btn" onClick={() => setReloadKey((k) => k + 1)}>
            Tekrar deneyin
          </button>
        </div>
      ) : null}

      {items.length === 0 && failed === 0 ? (
        <div className="stack" style={{ alignItems: 'center' }}>
          <EmptyState
            icon={<Icon name="calendar" size={40} />}
            title="Henüz randevunuz yok"
            subtitle="İşletmenin QR kodunu okutun, paylaştığı linki açın ya da anlaşmalı işletmelere göz atın."
          />
          <Link to="/ara" className="btn btn-primary" style={{ marginTop: 8 }}>
            İşletmelere göz atın
          </Link>
        </div>
      ) : items.length === 0 ? (
        // Yükleme başarısız: "randevun yok" demek yanıltıcı olur (kayıtlar duruyor, sadece görülemedi).
        <p className="muted">Bağlantı düzelince randevularınız burada görünecek.</p>
      ) : (
        <div className="stack">
          {items.map((a) => (
            <div key={a.manageToken} className="appt-item">
              <Link to={`/r/${a.manageToken}`} className="card card-clickable appt-card">
                <div className="spread">
                  <strong>{a.businessName}</strong>
                  <StatusBadge status={a.status} />
                </div>
                <p className="muted small">{formatLong(a.startTime)}</p>
                <p className="small">
                  {a.serviceNames.join(', ')} · {a.staffName ?? 'Personeli işletme seçecek'}
                </p>
              </Link>
              {canRebook(a) ? (
                // Aynı hizmet ve personelle işletme sayfası; randevu penceresi doğrudan gün/saat adımında açılır
                <Link to={a.rebookPath ?? `/b/${a.businessSlug}`} className="btn btn-secondary btn-sm appt-rebook">
                  <Icon name="calendar" size={16} />
                  Tekrar randevu alın
                </Link>
              ) : null}
            </div>
          ))}
        </div>
      )}

      <p className="muted small" style={{ marginTop: 24, textAlign: 'center' }}>
        Randevunuz burada görünmüyor mu? Randevular yalnız alındıkları cihazda listelenir. İşletmeye yazın, randevu bağlantınızı size tekrar göndersin.
      </p>
    </div>
  );
}
