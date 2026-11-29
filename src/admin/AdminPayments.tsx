import { useEffect, useState } from 'react';
import type { Payment } from './adminApi';
import { allPayments, deletePayment, PAYMENT_METHODS } from './adminApi';
import { ConfirmDialog } from '../components/ConfirmDialog';

const msg = (e: unknown) => (e instanceof Error ? e.message : 'Beklenmeyen hata.');

function tarih(iso: string): string {
  return iso.slice(8, 10) + '.' + iso.slice(5, 7) + '.' + iso.slice(0, 4);
}

function formatTL(n: number): string {
  return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(n);
}

function escapeCsvField(field: string): string {
  if (field.includes(';') || field.includes('"') || field.includes('\n') || field.includes('\r')) {
    return '"' + field.replace(/"/g, '""') + '"';
  }
  return field;
}

function defaultFrom(): string {
  const d = new Date();
  d.setMonth(d.getMonth() - 12);
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

function defaultTo(): string {
  const d = new Date();
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${yyyy}-${mm}-${dd}`;
}

export function AdminPayments() {
  const [from, setFrom] = useState(defaultFrom());
  const [to, setTo] = useState(defaultTo());
  const [list, setList] = useState<Payment[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [confirmId, setConfirmId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await allPayments(from, to);
      setList(res);
    } catch (e) {
      setError(msg(e));
    } finally {
      setLoading(false);
    }
  };

  // İlk yükleme: state yalnız sonuç gelince değişir (efekt içinde senkron setState yok)
  useEffect(() => {
    let alive = true;
    allPayments(from, to)
      .then((r) => alive && setList(r))
      .catch((e) => alive && setError(msg(e)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- yalnız ilk açılışta
  }, []);

  const handleShow = () => {
    load();
  };

  const handleDelete = async (id: number) => {
    setDeleting(true);
    try {
      await deletePayment(id);
      setList((prev) => (prev ? prev.filter((p) => p.id !== id) : prev));
    } catch (e) {
      setError(msg(e));
    } finally {
      setDeleting(false);
      setConfirmId(null);
    }
  };

  const downloadCsv = () => {
    if (!list || list.length === 0) return;
    const headers = ['Tarih', 'İşletme', 'Tutar', 'Yol', 'Not', 'Giren'];
    const rows = list.map((p) => [
      tarih(p.paidOn),
      p.businessName,
      String(p.amount).replace('.', ','),
      PAYMENT_METHODS.find((m) => m.value === p.method)?.label ?? p.method,
      p.note ?? '',
      p.createdBy,
    ]);
    const lines = [headers.join(';'), ...rows.map((r) => r.map(escapeCsvField).join(';'))];
    const csv = '\uFEFF' + lines.join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `odemeler-${from}-${to}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const total = list?.reduce((sum, p) => sum + p.amount, 0) ?? 0;
  const count = list?.length ?? 0;

  return (
    <div>
      <div className="row" style={{ gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
        <label className="small" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          Başlangıç
          <input className="input input-sm" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
        </label>
        <label className="small" style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          Bitiş
          <input className="input input-sm" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
        </label>
        <button className="btn btn-secondary" type="button" onClick={handleShow} disabled={loading}>
          {loading ? 'Yükleniyor…' : 'Göster'}
        </button>
      </div>

      {error && <div className="form-error">{error}</div>}

      <p>
        <strong>Toplam: {formatTL(total)}</strong> · {count} ödeme
      </p>

      <button className="btn btn-secondary" type="button" onClick={downloadCsv} disabled={!list || list.length === 0}>
        CSV indir
      </button>

      {list === null ? (
        <p className="muted">Yükleniyor…</p>
      ) : list.length === 0 ? (
        <p className="muted">Bu aralıkta ödeme yok.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Tarih</th>
                <th>İşletme</th>
                <th>Tutar</th>
                <th>Yol</th>
                <th>Not</th>
                <th>Giren</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {list.map((p) => (
                <tr key={p.id}>
                  <td>{tarih(p.paidOn)}</td>
                  <td>{p.businessName}</td>
                  <td>{formatTL(p.amount)}</td>
                  <td>{PAYMENT_METHODS.find((m) => m.value === p.method)?.label ?? p.method}</td>
                  <td>{p.note ?? ''}</td>
                  <td>{p.createdBy}</td>
                  <td>
                    <button type="button" className="btn btn-ghost btn-sm" onClick={() => setConfirmId(p.id)}>
                      Sil
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      <ConfirmDialog
        open={confirmId !== null}
        danger
        busy={deleting}
        title="Ödeme silinsin mi?"
        message="Bu ödeme kaydı silinsin mi? Abonelik süresi geri alınmaz."
        confirmLabel="Sil"
        onCancel={() => setConfirmId(null)}
        onConfirm={() => (confirmId !== null ? handleDelete(confirmId) : undefined)}
      />
    </div>
  );
}
