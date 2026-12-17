import { checkPassword } from '../core/password';
import type { FormEvent } from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';

import { ApiError, errorMessage } from '../core/api';
import { ConfirmDialog } from '../components/ConfirmDialog';
import type { AdminBusiness, Plan, UpdateBusiness } from './adminApi';
import { adminLogin, adminLogout, adminToken, createBusiness, listBusinesses, PLAN_LABELS, updateBusiness } from './adminApi';
import { AdminOverview } from './AdminOverview';
import { AdminPayments } from './AdminPayments';
import { AdminAudit } from './AdminAudit';
import { AdminBusinessDetail } from './AdminBusinessDetail';

/**
 * Platform yöneticisi paneli (/yonetim): işletmeleri görür, ödeme gelince aboneliği uzatır,
 * durdurur/açar, sayfayı yayına alır/kaldırır, elle işletme açar.
 * Müşteri arayüzünden link verilmez; giriş ADMIN_EMAIL / ADMIN_PASSWORD ile.
 */
export default function AdminPage() {
  const [loggedIn, setLoggedIn] = useState(!!adminToken());
  useEffect(() => {
    document.title = 'Yönetim · HadiBakıma';
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex, nofollow';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);
  return loggedIn ? <AdminDashboard onLogout={() => setLoggedIn(false)} /> : <AdminLogin onDone={() => setLoggedIn(true)} />;
}

function AdminLogin({ onDone }: { onDone: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  // null: kod istenmedi; string: sunucu TOTP_REQUIRED dedi, kod alanı açık.
  const [totp, setTotp] = useState<string | null>(null);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await adminLogin(email, password, totp ?? undefined);
      onDone();
    } catch (err) {
      if (err instanceof ApiError && err.errorCode === 'TOTP_REQUIRED') {
        if (totp) setError('Kod hatalı ya da süresi geçti, yeniden dene.');
        setTotp('');
      } else {
        setError(err instanceof ApiError && err.status === 401 ? 'E-posta veya şifre hatalı.' : errorMessage(err));
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="container narrow page">
      <h1 className="page-title">Yönetim</h1>
      <form className="card stack" onSubmit={submit}>
        <div className="field">
          <label htmlFor="ad-email">E-posta</label>
          <input id="ad-email" className="input" type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} />
        </div>
        <div className="field">
          <label htmlFor="ad-pw">Şifre</label>
          <input id="ad-pw" className="input" type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
        </div>
        {totp !== null ? (
          <div className="field">
            <label htmlFor="ad-totp">Doğrulama uygulamasındaki 6 haneli kod</label>
            <input
              id="ad-totp"
              className="input"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              autoFocus
              value={totp}
              onChange={(e) => setTotp(e.target.value.replace(/\D/g, '').slice(0, 6))}
            />
          </div>
        ) : null}
        {error ? <div className="form-error">{error}</div> : null}
        <button className="btn btn-primary btn-block" type="submit" disabled={busy || !email || !password || (totp !== null && totp.length !== 6)}>
          {busy ? 'Giriş yapılıyor…' : 'Giriş yap'}
        </button>
      </form>
    </div>
  );
}

type Filter = 'all' | 'trial' | 'ending' | 'expired' | 'stopped' | 'unpublished';

const FILTERS: { key: Filter; label: string }[] = [
  { key: 'all', label: 'Hepsi' },
  { key: 'trial', label: 'Denemede' },
  { key: 'ending', label: '14 günde bitiyor' },
  { key: 'expired', label: 'Süresi doldu' },
  { key: 'stopped', label: 'Durdurulmuş' },
  { key: 'unpublished', label: 'Yayında değil' },
];

/** 5321234567 -> 0532 123 45 67 */
function phoneText(p: string): string {
  const d = p.replace(/\D/g, '').replace(/^0/, '');
  return d.length === 10 ? `0${d.slice(0, 3)} ${d.slice(3, 6)} ${d.slice(6, 8)} ${d.slice(8)}` : p;
}

function daysLeft(b: AdminBusiness): number | null {
  if (!b.subscriptionEndsAt) return null;
  const end = new Date(b.subscriptionEndsAt + 'T23:59:59');
  return Math.ceil((end.getTime() - Date.now()) / 86_400_000);
}

function matches(b: AdminBusiness, f: Filter): boolean {
  const d = daysLeft(b);
  switch (f) {
    case 'trial':
      return b.trial && b.subscriptionActive;
    case 'ending':
      return b.active && d !== null && d >= 0 && d <= 14;
    case 'expired':
      return b.active && !b.subscriptionActive;
    case 'stopped':
      return !b.active;
    case 'unpublished':
      return !b.published;
    default:
      return true;
  }
}

function sonGorulmeMetin(iso: string | null | undefined): { text: string; danger: boolean } {
  if (!iso) return { text: 'hiç', danger: true };
  const d = new Date(iso);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const that = new Date(d);
  that.setHours(0, 0, 0, 0);
  const diff = Math.round((today.getTime() - that.getTime()) / 86400000);
  if (diff === 0) return { text: 'bugün', danger: false };
  if (diff > 0 && diff < 14) return { text: `${diff} gün önce`, danger: false };
  return { text: `${diff} gün önce`, danger: true };
}

function AdminDashboard({ onLogout }: { onLogout: () => void }) {
  const [list, setList] = useState<AdminBusiness[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [q, setQ] = useState('');
  const [filter, setFilter] = useState<Filter>('all');
  const [showNew, setShowNew] = useState(false);
  const [tab, setTab] = useState<'ozet' | 'isletmeler' | 'odemeler' | 'kayit'>('ozet');
  const [detail, setDetail] = useState<AdminBusiness | null>(null);

  const load = useCallback(async () => {
    setError(null);
    try {
      setList(await listBusinesses());
    } catch (e) {
      if (e instanceof ApiError && e.status === 401) onLogout();
      else setError(errorMessage(e));
    }
  }, [onLogout]);

  useEffect(() => {
    void load();
  }, [load]);

  const replace = (b: AdminBusiness) => setList((l) => (l ? l.map((x) => (x.id === b.id ? b : x)) : l));

  const shown = useMemo(() => {
    const term = q.trim().toLocaleLowerCase('tr-TR');
    return (list ?? []).filter(
      (b) =>
        matches(b, filter) &&
        (!term || [b.name, b.slug, b.ownerName, b.ownerEmail, b.ownerPhone].some((x) => x?.toLocaleLowerCase('tr-TR').includes(term))),
    );
  }, [list, q, filter]);

  const stats = useMemo(() => {
    const l = list ?? [];
    return {
      total: l.length,
      paid: l.filter((b) => b.active && b.subscriptionActive && !b.trial).length,
      trial: l.filter((b) => matches(b, 'trial')).length,
      ending: l.filter((b) => matches(b, 'ending')).length,
      expired: l.filter((b) => matches(b, 'expired')).length,
    };
  }, [list]);

  return (
    <div className="container page admin">
      <div className="spread" style={{ marginBottom: 16 }}>
        <h1 className="page-title" style={{ margin: 0 }}>
          Yönetim
        </h1>
        <div className="row">
          <button className="btn btn-secondary" type="button" onClick={() => { setShowNew((v) => !v); setTab('isletmeler'); }}>
            {showNew ? 'Kapat' : '+ Yeni işletme'}
          </button>
          <button
            className="btn btn-ghost"
            type="button"
            onClick={() => {
              adminLogout();
              onLogout();
            }}
          >
            Çıkış
          </button>
        </div>
      </div>

      <div className="admin-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={tab === 'ozet'} className={'chip' + (tab === 'ozet' ? ' chip-active' : '')} onClick={() => setTab('ozet')}>Özet</button>
        <button type="button" role="tab" aria-selected={tab === 'isletmeler'} className={'chip' + (tab === 'isletmeler' ? ' chip-active' : '')} onClick={() => setTab('isletmeler')}>İşletmeler</button>
        <button type="button" role="tab" aria-selected={tab === 'odemeler'} className={'chip' + (tab === 'odemeler' ? ' chip-active' : '')} onClick={() => setTab('odemeler')}>Ödemeler</button>
        <button type="button" role="tab" aria-selected={tab === 'kayit'} className={'chip' + (tab === 'kayit' ? ' chip-active' : '')} onClick={() => setTab('kayit')}>İşlem kaydı</button>
      </div>

      {tab === 'ozet' && <AdminOverview onOpen={setDetail} />}
      {tab === 'odemeler' && <AdminPayments />}
      {tab === 'kayit' && <AdminAudit />}

      {tab === 'isletmeler' && (
        <>
          {showNew ? (
            <NewBusiness
              onCreated={(b) => {
                setList((l) => (l ? [b, ...l] : [b]));
                setShowNew(false);
              }}
            />
          ) : null}

          <div className="admin-stats">
            <Stat label="İşletme" value={stats.total} />
            <Stat label="Ücretli aktif" value={stats.paid} />
            <Stat label="Denemede" value={stats.trial} />
            <Stat label="14 günde bitiyor" value={stats.ending} warn={stats.ending > 0} />
            <Stat label="Süresi doldu" value={stats.expired} warn={stats.expired > 0} />
          </div>

          <div className="admin-tools">
            <input className="input" placeholder="Ara: işletme, kısa ad, sahip, e-posta, telefon" value={q} onChange={(e) => setQ(e.target.value)} />
            <div className="chips">
              {FILTERS.map((f) => (
                <button key={f.key} type="button" className={`chip ${filter === f.key ? 'chip-active' : ''}`} onClick={() => setFilter(f.key)}>
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {error ? <div className="form-error">{error}</div> : null}
          {list === null && !error ? <p className="muted">Yükleniyor…</p> : null}
          {list !== null && shown.length === 0 ? <p className="muted">Bu filtrede işletme yok.</p> : null}

          <div className="admin-list">
            {shown.map((b) => (
              <BusinessRow key={b.id} b={b} onChange={replace} onOpen={setDetail} />
            ))}
          </div>
        </>
      )}

      {detail ? <AdminBusinessDetail key={detail.id} b={detail} onClose={() => setDetail(null)} onChange={(nb) => { replace(nb); setDetail(nb); }} onDeleted={(id) => { setList((l) => (l ? l.filter((x) => x.id !== id) : l)); setDetail(null); }} /> : null}
    </div>
  );
}

function Stat({ label, value, warn }: { label: string; value: number; warn?: boolean }) {
  return (
    <div className={`card admin-stat ${warn ? 'admin-stat-warn' : ''}`}>
      <div className="admin-stat-value">{value}</div>
      <div className="small muted">{label}</div>
    </div>
  );
}

function BusinessRow({ b, onChange, onOpen }: { b: AdminBusiness; onChange: (b: AdminBusiness) => void; onOpen: (b: AdminBusiness) => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [date, setDate] = useState(b.subscriptionEndsAt ?? '');
  /** window.confirm yerine uygulama içi onay (webview'larda tarayıcı diyaloğu bastırılıyor). */
  const [pending, setPending] = useState<{ p: UpdateBusiness; question: string } | null>(null);
  const d = daysLeft(b);

  async function run(p: UpdateBusiness) {
    setBusy(true);
    setError(null);
    try {
      onChange(await updateBusiness(b.id, p));
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  async function apply(p: UpdateBusiness, question?: string) {
    if (question) {
      setPending({ p, question });
      return;
    }
    await run(p);
  }

  const state = !b.active
    ? { text: 'Durduruldu', cls: 'tag-danger' }
    : !b.subscriptionActive
      ? { text: 'Süresi doldu', cls: 'tag-danger' }
      : b.trial
        ? { text: 'Deneme', cls: 'tag-warn' }
        : { text: 'Ücretli', cls: 'tag-ok' };

  const sg = sonGorulmeMetin(b.lastSeenAt);

  return (
    <div className="card admin-row">
      <div className="spread" style={{ alignItems: 'flex-start', gap: 12 }}>
        <div style={{ minWidth: 0 }}>
          <strong style={{ fontSize: '1.05rem' }}>{b.name}</strong>{' '}
          <a className="small" href={b.publicUrl} target="_blank" rel="noopener">
            /b/{b.slug}
          </a>
          <div className="small muted">
            {b.ownerName ?? '—'} · {b.ownerEmail ?? '—'}
            {b.ownerPhone ? (
              <>
                {' '}
                · <a href={`tel:0${b.ownerPhone.replace(/^0/, '')}`}>{phoneText(b.ownerPhone)}</a>
              </>
            ) : null}
          </div>
          <div className="small muted">
            {b.staffCount} çalışan · son 30 günde {b.appointmentsLast30Days} randevu · kayıt {b.createdAt.slice(0, 10)} · son görülme {sg.danger ? <span className="text-danger">{sg.text}</span> : sg.text}
          </div>
        </div>
        <div className="admin-tags">
          <span className={`tag ${state.cls}`}>{state.text}</span>
          {b.plan ? <span className="tag">{PLAN_LABELS[b.plan]}</span> : null}
          {!b.published ? <span className="tag tag-warn">Yayında değil</span> : null}
          {b.followUpOn && <span className="tag tag-warn">Ara: {b.followUpOn.slice(8, 10)}.{b.followUpOn.slice(5, 7)}</span>}
        </div>
      </div>

      <div className="small" style={{ marginTop: 8 }}>
        Bitiş: <strong>{b.subscriptionEndsAt ?? '—'}</strong>
        {d !== null ? <span className={d < 0 ? 'text-danger' : d <= 14 ? 'text-warn' : 'muted'}> ({d < 0 ? `${-d} gün önce bitti` : `${d} gün kaldı`})</span> : null}
      </div>

      <div className="admin-actions">
        <button className="btn btn-primary" type="button" disabled={busy} onClick={() => apply({ extendYears: 1 }, `${b.name}: ödeme alındı, abonelik 1 yıl uzatılsın mı?`)}>
          +1 yıl (ödeme alındı)
        </button>
        <span className="row" style={{ gap: 6 }}>
          <input className="input input-sm" type="date" value={date} onChange={(e) => setDate(e.target.value)} />
          <button className="btn btn-secondary" type="button" disabled={busy || !date || date === b.subscriptionEndsAt} onClick={() => apply({ endsAt: date })}>
            Tarihi kaydet
          </button>
        </span>
        <button
          className={`btn ${b.active ? 'btn-danger' : 'btn-secondary'}`}
          type="button"
          disabled={busy}
          onClick={() =>
            apply({ active: !b.active }, b.active ? `${b.name} durdurulsun mu? Sahibi ve çalışanları giriş yapamaz, sayfa kapanır.` : undefined)
          }
        >
          {b.active ? 'Durdur' : 'Yeniden aç'}
        </button>
        <button className="btn btn-ghost" type="button" disabled={busy} onClick={() => apply({ published: !b.published })}>
          {b.published ? 'Yayından kaldır' : 'Yayına al'}
        </button>
        {b.plan ? (
          <select
            className="input input-sm"
            aria-label="Paket"
            value={b.plan}
            disabled={busy}
            onChange={(e) => {
              const plan = e.target.value as Plan;
              // Paket seçimi = yenileme: süre mevcut bitişin üstüne eklenir (süresi dolmuşsa bugünden; backend hesaplar).
              const today = new Date().toISOString().slice(0, 10);
              const from = b.subscriptionEndsAt && b.subscriptionEndsAt >= today ? b.subscriptionEndsAt : today;
              const to = `${Number(from.slice(0, 4)) + 1}${from.slice(4)}`;
              void apply({ plan, extendYears: 1 }, `${b.name} ${PLAN_LABELS[plan]} paketine geçsin, abonelik 1 yıl uzasın mı? Yeni bitiş: ${to}`);
            }}
          >
            {(Object.keys(PLAN_LABELS) as Plan[]).map((p) => (
              <option key={p} value={p}>
                {PLAN_LABELS[p]} paketi
              </option>
            ))}
          </select>
        ) : null}
        <button className="btn btn-secondary" type="button" onClick={() => onOpen(b)}>Detay</button>
      </div>
      {error ? <div className="form-error" style={{ marginTop: 8 }}>{error}</div> : null}

      <ConfirmDialog
        open={pending !== null}
        danger={pending?.p.active === false}
        busy={busy}
        title="Emin misin?"
        message={pending?.question}
        confirmLabel="Onayla"
        onCancel={() => setPending(null)}
        onConfirm={async () => {
          const p = pending?.p;
          setPending(null);
          if (p) await run(p);
        }}
      />
    </div>
  );
}

/** Sunucunun şifre kurallarına uyan rastgele geçici şifre (harf + rakam, sıralı/tekrarlı değil). */
function randomPassword(): string {
  const chars = 'abcdefghjkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  for (;;) {
    const a = new Uint32Array(12);
    crypto.getRandomValues(a);
    const p = Array.from(a, (x) => chars[x % chars.length]).join('');
    if (checkPassword(p).ok) return p;
  }
}

function NewBusiness({ onCreated }: { onCreated: (b: AdminBusiness) => void }) {
  const [f, setF] = useState({ businessName: '', slug: '', ownerFullName: '', ownerEmail: '', ownerPassword: randomPassword(), ownerPhone: '', years: '1' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<string | null>(null);
  const set = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((x) => ({ ...x, [k]: e.target.value }));

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      const b = await createBusiness({
        businessName: f.businessName.trim(),
        slug: f.slug.trim() || null,
        ownerFullName: f.ownerFullName.trim(),
        ownerEmail: f.ownerEmail.trim(),
        ownerPassword: f.ownerPassword,
        ownerPhone: f.ownerPhone.trim() || null,
        subscriptionYears: Number(f.years) || 1,
      });
      setCreated(`${b.name} açıldı. Sahibe ilet: ${f.ownerEmail.trim()} / ${f.ownerPassword} (ilk girişte şifresini değiştirsin).`);
      onCreated(b);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <form className="card stack" style={{ marginBottom: 16 }} onSubmit={submit}>
      <strong>Yeni işletme (ödemesi alınmış, direkt yayında)</strong>
      <div className="admin-grid">
        <input className="input" placeholder="İşletme adı" value={f.businessName} onChange={set('businessName')} required />
        <input className="input" placeholder="Kısa ad (boşsa addan üretilir)" value={f.slug} onChange={set('slug')} />
        <input className="input" placeholder="Sahibin adı soyadı" value={f.ownerFullName} onChange={set('ownerFullName')} required />
        <input className="input" type="email" placeholder="Sahibin e-postası" value={f.ownerEmail} onChange={set('ownerEmail')} required />
        <input className="input" placeholder="Geçici şifre" value={f.ownerPassword} onChange={set('ownerPassword')} required minLength={8} />
        <input className="input" placeholder="Sahibin telefonu" value={f.ownerPhone} onChange={set('ownerPhone')} />
        <select className="input" value={f.years} onChange={set('years')}>
          {[1, 2, 3].map((y) => (
            <option key={y} value={y}>
              {y} yıllık abonelik
            </option>
          ))}
        </select>
      </div>
      {error ? <div className="form-error">{error}</div> : null}
      {created ? <div className="notice notice-ok">{created}</div> : null}
      <button className="btn btn-primary" type="submit" disabled={busy}>
        {busy ? 'Açılıyor…' : 'İşletmeyi aç'}
      </button>
    </form>
  );
}
