import { useEffect, useState } from 'react';
import type { AdminBusiness, AdminOverview } from './adminApi';
import { getOverview } from './adminApi';

const msg = (e: unknown) => (e instanceof Error ? e.message : 'Beklenmeyen hata.');

function tarih(iso: string): string {
  return iso.slice(8, 10) + '.' + iso.slice(5, 7) + '.' + iso.slice(0, 4);
}

function bugunIso(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function formatTL(n: number): string {
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(n);
}

function waLink(phone: string): string {
  const d = phone.replace(/\D/g, '');
  let num = d;
  if (d.startsWith('0')) num = '90' + d.slice(1);
  else if (d.startsWith('90') && d.length === 12) num = d;
  else if (d.length === 10) num = '90' + d;
  return 'https://wa.me/' + num;
}

export function AdminOverview({ onOpen }: { onOpen: (b: AdminBusiness) => void }) {
  const [data, setData] = useState<AdminOverview | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await getOverview();
      setData(res);
    } catch (e) {
      setError(msg(e));
    } finally {
      setLoading(false);
    }
  };

  // İlk yükleme: state yalnız sonuç gelince değişir (efekt içinde senkron setState yok)
  useEffect(() => {
    let alive = true;
    getOverview()
      .then((r) => alive && setData(r))
      .catch((e) => alive && setError(msg(e)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- yalnız ilk açılışta
  }, []);

  if (loading) return <p className="muted">Yükleniyor…</p>;
  if (error) {
    return (
      <div className="form-error">
        {error}
        <button className="btn btn-secondary" type="button" onClick={load}>Tekrar dene</button>
      </div>
    );
  }
  if (!data) return null;

  const today = bugunIso();

  const stats = [
    { label: 'Toplam işletme', value: data.totalBusinesses },
    { label: 'Ücretli', value: data.paying },
    { label: 'Denemede', value: data.activeTrials },
    { label: '7 günde denemesi bitiyor', value: data.trialsEndingIn7Days, warn: data.trialsEndingIn7Days > 0 },
    { label: 'Süresi doldu', value: data.expired, warn: data.expired > 0 },
    { label: 'Durdurulmuş', value: data.stopped },
    { label: 'Son 7 günde yeni', value: data.newLast7Days },
    { label: 'Son 30 günde kullanan', value: data.usedLast30Days },
    { label: 'Bu ay tahsilat', value: formatTL(data.revenueThisMonth) },
    { label: 'Geçen ay tahsilat', value: formatTL(data.revenueLastMonth) },
  ];

  return (
    <div>
      <div className="admin-stats">
        {stats.map((s, i) => (
          <div key={i} className={`card admin-stat ${s.warn ? 'admin-stat-warn' : ''}`}>
            <div className="admin-stat-value">{s.value}</div>
            <div className="small muted">{s.label}</div>
          </div>
        ))}
      </div>

      <h2 className="admin-h2">Bugün aranacaklar</h2>
      {data.followUpsDue.length === 0 ? (
        <p className="muted">Bugün aranacak işletme yok.</p>
      ) : (
        data.followUpsDue.map((b) => {
          const followDate = b.followUpOn ?? '';
          const isLate = followDate && followDate < today;
          return (
            <div key={b.id} className="card admin-follow">
              <div>
                <strong>{b.name}</strong>
                <div className="small muted">
                  {b.ownerName ?? '—'} ·{' '}
                  {followDate ? (
                    <>
                      {tarih(followDate)}
                      {isLate && <span className="text-danger"> (gecikti)</span>}
                    </>
                  ) : (
                    '—'
                  )}
                </div>
              </div>
              <div className="row">
                {b.ownerPhone && <a className="btn btn-secondary" href={'tel:' + b.ownerPhone}>Ara</a>}
                {b.ownerPhone && (
                  <a className="btn btn-secondary" href={waLink(b.ownerPhone)} target="_blank" rel="noopener">
                    WhatsApp
                  </a>
                )}
                <button type="button" className="btn btn-ghost" onClick={() => onOpen(b)}>
                  Detay
                </button>
              </div>
            </div>
          );
        })
      )}
    </div>
  );
}
