import { useEffect, useState } from 'react';
import type { AuditEntry } from './adminApi';
import { listAudit, AUDIT_LABELS } from './adminApi';

const msg = (e: unknown) => (e instanceof Error ? e.message : 'Beklenmeyen hata.');

function formatDateTime(iso: string): string {
  // iso: "2024-01-15T14:30:00.000Z" or similar
  const datePart = iso.slice(0, 10); // yyyy-MM-dd
  const timePart = iso.slice(11, 16); // HH:mm
  return `${datePart.slice(8, 10)}.${datePart.slice(5, 7)}.${datePart.slice(0, 4)} ${timePart}`;
}

export function AdminAudit() {
  const [list, setList] = useState<AuditEntry[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await listAudit(200);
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
    listAudit(200)
      .then((r) => alive && setList(r))
      .catch((e) => alive && setError(msg(e)))
      .finally(() => alive && setLoading(false));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- yalnız ilk açılışta
  }, []);

  return (
    <div>
      <div className="row" style={{ marginBottom: 12 }}>
        <button className="btn btn-ghost" type="button" onClick={load} disabled={loading}>
          {loading ? 'Yükleniyor…' : 'Yenile'}
        </button>
      </div>

      {error && <div className="form-error">{error}</div>}

      {list === null ? (
        <p className="muted">Yükleniyor…</p>
      ) : list.length === 0 ? (
        <p className="muted">Henüz kayıt yok.</p>
      ) : (
        <div className="admin-table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Zaman</th>
                <th>Kim</th>
                <th>İşletme</th>
                <th>İşlem</th>
                <th>Ayrıntı</th>
              </tr>
            </thead>
            <tbody>
              {list.map((entry) => (
                <tr key={entry.id}>
                  <td>{formatDateTime(entry.createdAt)}</td>
                  <td>{entry.actor}</td>
                  <td>{entry.businessName ?? '—'}</td>
                  <td>{AUDIT_LABELS[entry.action] ?? entry.action}</td>
                  <td>{entry.detail ?? ''}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
