import { useEffect, useState } from 'react';
import type { AdminBusiness, Payment } from './adminApi';
import { allPayments } from './adminApi';
import { Ikon } from './PanelIkon';
import { ayMetni, hataMetni, tarihMetni, tl, yolIkonu, yolMetni } from './panelOrtak';

function ayEkle(ay: string, delta: number): string {
  const [y, m] = ay.split('-').map(Number);
  const d = new Date(y, m - 1 + delta, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function ayAraligi(ay: string): { from: string; to: string } {
  const [y, m] = ay.split('-').map(Number);
  const son = new Date(y, m, 0).getDate();
  return { from: `${ay}-01`, to: `${ay}-${String(son).padStart(2, '0')}` };
}

function buAyIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

function tarihCsv(iso: string): string {
  return iso.slice(8, 10) + '.' + iso.slice(5, 7) + '.' + iso.slice(0, 4);
}

function escapeCsvField(field: string): string {
  if (field.includes(';') || field.includes('"') || field.includes('\n') || field.includes('\r')) {
    return '"' + field.replace(/"/g, '""') + '"';
  }
  return field;
}

function csvText(field: string): string {
  const safe = /^[=+\-@]/.test(field) ? `'${field}` : field;
  return escapeCsvField(safe);
}

export function PanelOdemeler({ liste, ilkAy }: { liste: AdminBusiness[]; ilkAy: string }) {
  const [month, setMonth] = useState(ilkAy);
  const [payments, setPayments] = useState<Payment[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    const { from, to } = ayAraligi(month);
    allPayments(from, to)
      .then((r) => {
        if (!alive) return;
        setPayments(r);
        setError(null);
      })
      .catch((e) => {
        if (!alive) return;
        setError(hataMetni(e));
        setPayments([]);
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, [month]);

  const aySec = (ay: string) => {
    if (ay === month) return;
    setMonth(ay);
    setLoading(true);
    setPayments(null);
    setError(null);
  };

  const monthPayments = payments ?? [];
  const receivedSum = monthPayments.reduce((s, p) => s + p.amount, 0);
  const breakdownText = `${monthPayments.length} ödeme`;
  const buAy = buAyIso();
  const aylar = [ayEkle(buAy, -2), ayEkle(buAy, -1), buAy];

  const downloadCsv = () => {
    if (monthPayments.length === 0) return;
    const headers = ['Tarih', 'İşletme', 'Yol', 'Not', 'Tutar'];
    const rows = monthPayments.map((p) => [
      csvText(tarihCsv(p.paidOn)),
      csvText(p.businessName),
      csvText(yolMetni(p.method)),
      csvText(p.note ?? ''),
      escapeCsvField(String(p.amount).replace('.', ',')),
    ]);
    const lines = [headers.join(';'), ...rows.map((r) => r.join(';'))];
    const csv = '\uFEFF' + lines.join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const { from, to } = ayAraligi(month);
    a.download = `odemeler-${from}-${to}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="yp-container">
      <div className="yp-page-head">
        <div>
          <h1 className="yp-page-title">Ödemeler</h1>
          <p className="yp-page-sub">Gelen ödemeler</p>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
          <div className="yp-month-tabs" role="group" aria-label="Ay seçimi">
            {aylar.map((ay) => (
              <button
                key={ay}
                type="button"
                className={`yp-month-tab${month === ay ? ' yp-active' : ''}`}
                onClick={() => aySec(ay)}
              >
                {ayMetni(ay)}
              </button>
            ))}
          </div>
          <input
            type="month"
            className="yp-field-input"
            style={{ width: 180 }}
            value={month}
            max={buAy}
            aria-label="Ay seç"
            onChange={(e) => {
              if (e.target.value >= '2020-01' && e.target.value <= buAy) aySec(e.target.value);
            }}
          />
        </div>
      </div>
      <div className="yp-pay-summary-bar">
        <div>
          <div className="yp-pay-total-label">{ayMetni(month)} gelen toplam</div>
          <div className="yp-pay-total-amount yp-tnum">{tl(receivedSum)}</div>
          <div className="yp-pay-total-sub yp-tnum">{breakdownText}</div>
        </div>
        <button
          type="button"
          className="yp-btn yp-btn-secondary yp-btn-sm"
          onClick={downloadCsv}
          disabled={loading || monthPayments.length === 0}
        >
          Excel için indir
        </button>
      </div>
      <div className="yp-ledger">
        <div className="yp-pay-head" aria-hidden="true">
          <div>Tarih</div>
          <div>İşletme</div>
          <div>Yol</div>
          <div>Not</div>
          <div style={{ textAlign: 'right' }}>Tutar</div>
        </div>
        {loading ? (
          <div className="yp-empty-list">
            <p>Yükleniyor…</p>
          </div>
        ) : error ? (
          <div className="yp-empty-list">
            <p>{error}</p>
          </div>
        ) : monthPayments.length === 0 ? (
          <div className="yp-empty-list">
            <p>Bu seçimde ödeme kaydı yok.</p>
          </div>
        ) : (
          monthPayments.map((p) => {
            const bizExists = p.businessId !== null && liste.some((b) => b.id === p.businessId);
            const icerik = (
              <>
                <div className="yp-pay-col-date yp-tnum">{tarihMetni(p.paidOn)}</div>
                <div className="yp-pay-col-biz">
                  <span className="yp-pay-biz">{p.businessName}</span>
                </div>
                <div className="yp-pay-col-method">
                  <span className="yp-pay-method">
                    <Ikon ad={yolIkonu(p.method)} />
                    <span>{yolMetni(p.method)}</span>
                  </span>
                </div>
                <div className="yp-pay-col-result">{p.note ?? ''}</div>
                <div className="yp-pay-col-amount yp-pay-amount yp-tnum">{tl(p.amount)}</div>
              </>
            );
            return bizExists ? (
              <a key={p.id} href={`#isletme-${p.businessId}`} className="yp-pay-row">
                {icerik}
              </a>
            ) : (
              <div key={p.id} className="yp-pay-row" style={{ cursor: 'default' }}>
                {icerik}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
