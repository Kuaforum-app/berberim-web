import { useEffect, useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import type { AdminBusiness, Payment, Note, PaymentMethod } from './adminApi';
import { listPayments, addPayment, deletePayment, listNotes, addNote, deleteNote, updateBusiness, deleteBusiness, PAYMENT_METHODS } from './adminApi';
import { AdminProfileEditor } from './AdminProfileEditor';

export function AdminBusinessDetail({ b, onClose, onChange, onDeleted }: { b: AdminBusiness; onClose: () => void; onChange: (b: AdminBusiness) => void; onDeleted: (id: number) => void }) {
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
    }
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const [payments, setPayments] = useState<Payment[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);
  const [loadingPayments, setLoadingPayments] = useState(true);
  const [loadingNotes, setLoadingNotes] = useState(true);

  const [payError, setPayError] = useState<string | null>(null);
  const [paySuccess, setPaySuccess] = useState<string | null>(null);
  const [payBusy, setPayBusy] = useState(false);
  const [payAmount, setPayAmount] = useState('');
  const [payDate, setPayDate] = useState(bugunIso());
  const [payMethod, setPayMethod] = useState<PaymentMethod>('NAKIT');
  const [payNote, setPayNote] = useState('');
  const [payExtend, setPayExtend] = useState<'ay' | 'yil' | ''>('ay');

  const [followUpError, setFollowUpError] = useState<string | null>(null);
  const [followUpBusy, setFollowUpBusy] = useState(false);
  const [followUpDateInput, setFollowUpDateInput] = useState('');

  const [noteText, setNoteText] = useState('');
  const [noteError, setNoteError] = useState<string | null>(null);
  const [noteBusy, setNoteBusy] = useState(false);

  const [confirm, setConfirm] = useState<{ title: string; message: string; run: () => Promise<void> } | null>(null);
  const [showProfileEditor, setShowProfileEditor] = useState(false);
  const [delOpen, setDelOpen] = useState(false);
  const [delSlug, setDelSlug] = useState('');
  const [delBusy, setDelBusy] = useState(false);
  const [delError, setDelError] = useState<string | null>(null);

  async function handleDeleteBusiness() {
    setDelBusy(true);
    setDelError(null);
    try {
      await deleteBusiness(b.id, delSlug.trim());
      onDeleted(b.id);
    } catch (e) {
      setDelError(msg(e));
    } finally {
      setDelBusy(false);
    }
  }

  useEffect(() => {
    let alive = true;
    listPayments(b.id)
      .then((res) => alive && setPayments(res))
      .catch((e) => alive && setPayError(msg(e)))
      .finally(() => alive && setLoadingPayments(false));
    return () => { alive = false; };
  }, [b.id]);

  useEffect(() => {
    let alive = true;
    listNotes(b.id)
      .then((res) => alive && setNotes(res))
      .catch((e) => alive && setNoteError(msg(e)))
      .finally(() => alive && setLoadingNotes(false));
    return () => { alive = false; };
  }, [b.id]);

  function tl(n: number): string {
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY', maximumFractionDigits: 0 }).format(n);
  }
  function tarih(iso: string): string {
    return iso.slice(8, 10) + '.' + iso.slice(5, 7) + '.' + iso.slice(0, 4);
  }
  function tarihSaat(iso: string): string {
    const d = new Date(iso);
    const gg = String(d.getDate()).padStart(2, '0');
    const aa = String(d.getMonth() + 1).padStart(2, '0');
    const yyyy = d.getFullYear();
    const ss = String(d.getHours()).padStart(2, '0');
    const dd = String(d.getMinutes()).padStart(2, '0');
    return `${gg}.${aa}.${yyyy} ${ss}:${dd}`;
  }
  function bugunIso(): string {
    const d = new Date();
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }
  function gunEkle(n: number): string {
    const d = new Date();
    d.setDate(d.getDate() + n);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
  }
  function msg(e: unknown): string {
    return e instanceof Error ? e.message : 'Beklenmeyen hata.';
  }
  /** Son görülme metni; hiç ya da 14+ gün ise kırmızı. */
  function sonGorulme(iso: string | null | undefined): { text: string; danger: boolean } {
    if (!iso) return { text: 'hiç', danger: true };
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const that = new Date(iso);
    that.setHours(0, 0, 0, 0);
    const diff = Math.round((today.getTime() - that.getTime()) / 86400000);
    if (diff <= 0) return { text: 'bugün', danger: false };
    return { text: `${diff} gün önce`, danger: diff >= 14 };
  }

  async function handlePaySubmit(e: React.FormEvent) {
    e.preventDefault();
    setPayError(null);
    setPaySuccess(null);
    setPayBusy(true);
    try {
      const res = await addPayment(b.id, {
        amount: Number(payAmount),
        paidOn: payDate,
        method: payMethod,
        note: payNote.trim() || null,
        extendMonths: payExtend === 'ay' ? 1 : undefined,
        extendYears: payExtend === 'yil' ? 1 : undefined,
      });
      setPayments((prev) => [res, ...prev]);
      setPayAmount('');
      setPayNote('');
      const uzatmaMetni = payExtend === 'ay' ? ' Abonelik 1 ay uzatıldı; listeyi yenileyince yeni bitiş tarihi görünür.' : payExtend === 'yil' ? ' Abonelik 1 yıl uzatıldı; listeyi yenileyince yeni bitiş tarihi görünür.' : '';
      setPaySuccess(`Ödeme kaydedildi.${uzatmaMetni}`);
    } catch (e) {
      setPayError(msg(e));
    } finally {
      setPayBusy(false);
    }
  }

  async function handleDeletePayment(id: number) {
    setConfirm({
      title: 'Ödeme silinsin mi?',
      message: 'Bu ödeme kaydı silinsin mi? Abonelik süresi geri alınmaz.',
      run: async () => {
        await deletePayment(id);
        setPayments((prev) => prev.filter((p) => p.id !== id));
      },
    });
  }

  async function handleFollowUpQuick(days: number) {
    setFollowUpError(null);
    setFollowUpBusy(true);
    try {
      const nb = await updateBusiness(b.id, { followUpOn: gunEkle(days) });
      onChange(nb);
    } catch (e) {
      setFollowUpError(msg(e));
    } finally {
      setFollowUpBusy(false);
    }
  }

  async function handleFollowUpSave() {
    if (!followUpDateInput) return;
    setFollowUpError(null);
    setFollowUpBusy(true);
    try {
      const nb = await updateBusiness(b.id, { followUpOn: followUpDateInput });
      onChange(nb);
    } catch (e) {
      setFollowUpError(msg(e));
    } finally {
      setFollowUpBusy(false);
    }
  }

  async function handleFollowUpClear() {
    setFollowUpError(null);
    setFollowUpBusy(true);
    try {
      const nb = await updateBusiness(b.id, { clearFollowUp: true });
      onChange(nb);
    } catch (e) {
      setFollowUpError(msg(e));
    } finally {
      setFollowUpBusy(false);
    }
  }

  async function handleAddNote() {
    const text = noteText.trim();
    if (!text) return;
    setNoteError(null);
    setNoteBusy(true);
    try {
      const res = await addNote(b.id, text);
      setNotes((prev) => [res, ...prev]);
      setNoteText('');
    } catch (e) {
      setNoteError(msg(e));
    } finally {
      setNoteBusy(false);
    }
  }

  async function handleDeleteNote(id: number) {
    setConfirm({
      title: 'Not silinsin mi?',
      message: '',
      run: async () => {
        await deleteNote(id);
        setNotes((prev) => prev.filter((n) => n.id !== id));
      },
    });
  }

  const methodLabel = (m: PaymentMethod) => PAYMENT_METHODS.find((x) => x.value === m)?.label ?? m;

  return (
    <>
      <div className="admin-drawer-backdrop" onClick={onClose} />
      <aside className="admin-drawer" role="dialog" aria-modal="true" aria-label={b.name + ' ayrıntıları'}>
        <div className="spread">
          <h2 style={{ margin: 0 }}>{b.name}</h2>
          <button type="button" className="btn btn-ghost" aria-label="Kapat" onClick={onClose}>✕</button>
        </div>
        <div className="small muted" style={{ marginBottom: 16 }}>
          <div>Sahip: {b.ownerName ?? '—'} · {b.ownerEmail ?? '—'} · {b.ownerPhone ?? '—'}</div>
          <div>Bitiş: {b.subscriptionEndsAt ? tarih(b.subscriptionEndsAt) : '—'}</div>
          <div>
            Son görülme:{' '}
            {(() => {
              const sg = sonGorulme(b.lastSeenAt);
              return sg.danger ? <span className="text-danger">{sg.text}</span> : sg.text;
            })()}
          </div>
        </div>

        <h3>Profil</h3>
        {showProfileEditor ? (
          <div>
            <button type="button" className="btn btn-ghost btn-sm" style={{ marginBottom: 8 }} onClick={() => setShowProfileEditor(false)}>Kapat</button>
            <AdminProfileEditor businessId={b.id} />
          </div>
        ) : (
          <button type="button" className="btn btn-secondary" onClick={() => setShowProfileEditor(true)}>Profili düzenle</button>
        )}

        <h3>Ödeme al</h3>
        <form onSubmit={handlePaySubmit} className="stack" style={{ gap: 10, marginBottom: 16 }}>
          <div className="row" style={{ gap: 8, flexWrap: 'wrap' }}>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '1 1 120px' }}>
              Tutar (TL)
              <input className="input" type="number" min="1" step="1" required value={payAmount} onChange={(e) => setPayAmount(e.target.value)} />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '1 1 140px' }}>
              Tarih
              <input className="input" type="date" value={payDate} onChange={(e) => setPayDate(e.target.value)} max={bugunIso()} />
            </label>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 4, flex: '1 1 140px' }}>
              Yol
              <select className="input" value={payMethod} onChange={(e) => setPayMethod(e.target.value as PaymentMethod)}>
                {PAYMENT_METHODS.map((m) => <option key={m.value} value={m.value}>{m.label}</option>)}
              </select>
            </label>
          </div>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            Not (isteğe bağlı)
            <input className="input" value={payNote} onChange={(e) => setPayNote(e.target.value)} />
          </label>
          <label style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
            Aboneliği uzat
            <select className="input" value={payExtend} onChange={(e) => setPayExtend(e.target.value as 'ay' | 'yil' | '')}>
              <option value="">Uzatma</option>
              <option value="ay">1 ay</option>
              <option value="yil">1 yıl</option>
            </select>
          </label>
          {payError && <div className="form-error">{payError}</div>}
          {paySuccess && <div className="notice-ok">{paySuccess}</div>}
          <button className="btn btn-primary" type="submit" disabled={payBusy || !payAmount}>
            {payBusy ? 'Kaydediliyor…' : 'Kaydet'}
          </button>
        </form>

        <h3>Ödeme geçmişi</h3>
        {loadingPayments ? (
          <p className="muted">Yükleniyor…</p>
        ) : payments.length === 0 ? (
          <p className="muted">Henüz ödeme yok.</p>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Tarih</th>
                  <th>Tutar</th>
                  <th>Yol</th>
                  <th>Not</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td>{tarih(p.paidOn)}</td>
                    <td>{tl(p.amount)}</td>
                    <td>{methodLabel(p.method)}</td>
                    <td>{p.note ?? ''}</td>
                    <td>
                      <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleDeletePayment(p.id)}>Sil</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        <h3>Takip</h3>
        {b.followUpOn && <p>Tekrar ara: <strong>{tarih(b.followUpOn)}</strong></p>}
        <div className="row" style={{ gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleFollowUpQuick(1)} disabled={followUpBusy}>+1 gün</button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleFollowUpQuick(3)} disabled={followUpBusy}>+3 gün</button>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => handleFollowUpQuick(7)} disabled={followUpBusy}>+1 hafta</button>
        </div>
        <div className="row" style={{ gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
          <input className="input input-sm" type="date" value={followUpDateInput} onChange={(e) => setFollowUpDateInput(e.target.value)} />
          <button type="button" className="btn btn-secondary btn-sm" onClick={handleFollowUpSave} disabled={followUpBusy || !followUpDateInput}>Kaydet</button>
          {b.followUpOn && <button type="button" className="btn btn-ghost btn-sm" onClick={handleFollowUpClear} disabled={followUpBusy}>Temizle</button>}
        </div>
        {followUpError && <div className="form-error">{followUpError}</div>}

        <h3>Notlar</h3>
        <div className="row" style={{ gap: 8, flexWrap: 'wrap', marginBottom: 8 }}>
          <textarea className="input" rows={3} maxLength={1000} value={noteText} onChange={(e) => setNoteText(e.target.value)} placeholder="Not ekle…" style={{ flex: 1, minWidth: 200 }} />
          <button type="button" className="btn btn-secondary" onClick={handleAddNote} disabled={noteBusy || !noteText.trim()}>Not ekle</button>
        </div>
        {noteError && <div className="form-error">{noteError}</div>}
        {loadingNotes ? (
          <p className="muted">Yükleniyor…</p>
        ) : notes.length === 0 ? (
          <p className="muted">Henüz not yok.</p>
        ) : (
          notes.map((n) => (
            <div key={n.id} className="card" style={{ marginTop: 8 }}>
              <div style={{ whiteSpace: 'pre-wrap' }}>{n.text}</div>
              <div className="small muted">{n.createdBy} · {tarihSaat(n.createdAt)}</div>
              <div style={{ marginTop: 8 }}>
                <button type="button" className="btn btn-ghost btn-sm" onClick={() => handleDeleteNote(n.id)}>Sil</button>
              </div>
            </div>
          ))
        )}

        {!b.active && (
          <>
            <h3 className="text-danger">İşletmeyi sil</h3>
            {!delOpen ? (
              <button type="button" className="btn btn-secondary" onClick={() => setDelOpen(true)}>İşletmeyi sil…</button>
            ) : (
              <div>
                <p className="form-error" style={{ marginBottom: 8 }}>
                  Bu işlem <strong>geri alınamaz</strong>: personel, hizmetler, randevular ve dosyalar tamamen silinir. Ödeme kayıtları kalır.
                </p>
                <label htmlFor="del-slug">Onaylamak için <strong>{b.slug}</strong> yazın</label>
                <div className="row" style={{ gap: 8, flexWrap: 'wrap', marginTop: 6 }}>
                  <input id="del-slug" className="input" value={delSlug} onChange={(e) => setDelSlug(e.target.value)} autoComplete="off" style={{ flex: 1, minWidth: 160 }} />
                  <button type="button" className="btn btn-primary" onClick={handleDeleteBusiness} disabled={delBusy || delSlug.trim() !== b.slug}>
                    {delBusy ? 'Siliniyor…' : 'Kalıcı olarak sil'}
                  </button>
                  <button type="button" className="btn btn-ghost" onClick={() => { setDelOpen(false); setDelSlug(''); setDelError(null); }} disabled={delBusy}>Vazgeç</button>
                </div>
                {delError && <div className="form-error">{delError}</div>}
              </div>
            )}
          </>
        )}

        <ConfirmDialog
          open={confirm !== null}
          danger
          title={confirm?.title ?? ''}
          message={confirm?.message ?? ''}
          confirmLabel="Sil"
          onCancel={() => setConfirm(null)}
          onConfirm={async () => {
            const c = confirm;
            setConfirm(null);
            if (!c) return;
            try {
              await c.run();
            } catch (e) {
              // Silme hatası sessiz kalmasın: ilgili bölümün hata satırında görünür
              if (c.title.startsWith('Not')) setNoteError(msg(e));
              else setPayError(msg(e));
            }
          }}
        />
      </aside>
    </>
  );
}
