import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

import { EmptyState, PageSpinner, StatusBadge } from '../components/ui';
import { ApiError } from '../core/api';
import { forgetToken, savedTokens } from '../core/storage';
import { formatLong, parseDateTime } from '../core/types';
import type { PublicAppointment } from '../core/types';
import { getAppointment } from '../services/publicService';
import { useSeo } from '../core/seo';

/** Bu cihazdan gönderilen istekler ve randevular (hesap yok, token'lar cihazda saklı). */
export function MyAppointmentsPage() {
  useSeo({ title: 'Randevularım · Berberim', noindex: true });
  const [items, setItems] = useState<PublicAppointment[] | null>(null);

  useEffect(() => {
    let active = true;
    const tokens = savedTokens();
    Promise.all(
      tokens.map((t) =>
        getAppointment(t).catch((e) => {
          // Silinmiş / geçersiz randevu: listeden çıkar
          if (e instanceof ApiError && e.status === 404) forgetToken(t);
          return null;
        }),
      ),
    ).then((list) => {
      if (!active) return;
      const ok = list.filter((x): x is PublicAppointment => x !== null);
      const now = Date.now();
      // Yaklaşan aktif randevular üstte, geçmişler altta
      ok.sort((a, b) => {
        const fa = parseDateTime(a.startTime).getTime() >= now ? 0 : 1;
        const fb = parseDateTime(b.startTime).getTime() >= now ? 0 : 1;
        if (fa !== fb) return fa - fb;
        const da = parseDateTime(a.startTime).getTime();
        const db = parseDateTime(b.startTime).getTime();
        return fa === 0 ? da - db : db - da;
      });
      setItems(ok);
    });
    return () => {
      active = false;
    };
  }, []);

  if (!items) return <PageSpinner />;

  return (
    <div className="container narrow page">
      <h1 className="page-title">Randevularım</h1>
      <p className="page-subtitle">Bu cihazdan gönderdiğin istekler ve randevular.</p>

      {items.length === 0 ? (
        <EmptyState
          icon="📅"
          title="Henüz randevun yok"
          subtitle="Berberinin QR kodunu okut veya paylaştığı linki aç, oradan randevu iste."
        />
      ) : (
        <div className="stack">
          {items.map((a) => (
            <Link key={a.manageToken} to={`/r/${a.manageToken}`} className="card card-clickable appt-card">
              <div className="spread">
                <strong>{a.businessName}</strong>
                <StatusBadge status={a.status} />
              </div>
              <p className="muted small">{formatLong(a.startTime)}</p>
              <p className="small">
                {a.serviceNames.join(', ')} · {a.staffName ?? 'Berberi işletme seçecek'}
              </p>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
