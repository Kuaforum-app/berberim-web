import type { FormEvent } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';

import { ApiError } from '../core/api';
import type { AdminBusiness, AdminOverview } from './adminApi';
import { adminLogin, adminLogout, adminToken, getOverview, listBusinesses, resolveAudit, updateBusiness } from './adminApi';
import { Ikon } from './PanelIkon';
import type { IkonAdi } from './PanelIkon';
import { PanelBugun } from './PanelBugun';
import { PanelIsletme } from './PanelIsletme';
import { PanelIsletmeler } from './PanelIsletmeler';
import { PanelOdemeler } from './PanelOdemeler';
import { YeniIsletme } from './PanelIsletmeModallari';
import { bugunIso, bugunUzun, fazlaKartlar, gizlemeGunu, gunEkle, hataMetni, ilgilenilecekler, tarihMetni } from './panelOrtak';
import type { FazlaKart, Filtre } from './panelOrtak';
import '../styles/panel.css';

function subscribeHash(cb: () => void) {
  window.addEventListener('hashchange', cb);
  return () => window.removeEventListener('hashchange', cb);
}

function getHash() {
  return window.location.hash;
}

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

  const onLogout = useCallback(() => setLoggedIn(false), []);
  const onDone = useCallback(() => setLoggedIn(true), []);

  return <div className="yp">{loggedIn ? <AdminDashboard onLogout={onLogout} /> : <AdminLogin onDone={onDone} />}</div>;
}

function AdminLogin({ onDone }: { onDone: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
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
        setError(err instanceof ApiError && err.status === 401 ? 'E-posta veya şifre hatalı.' : hataMetni(err));
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}>
      <div className="yp-card yp-card-pad" style={{ width: '100%', maxWidth: 400 }}>
        <h1 className="yp-page-title" style={{ marginBottom: 20 }}>Yönetim</h1>
        <form onSubmit={submit} style={{ display: 'grid', gap: 16 }}>
          <div className="yp-field">
            <label className="yp-field-label" htmlFor="ad-email">
              E-posta
            </label>
            <input
              id="ad-email"
              className="yp-field-input"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="yp-field">
            <label className="yp-field-label" htmlFor="ad-pw">
              Şifre
            </label>
            <input
              id="ad-pw"
              className="yp-field-input"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          {totp !== null ? (
            <div className="yp-field">
              <label className="yp-field-label" htmlFor="ad-totp">
                Doğrulama uygulamasındaki 6 haneli kod
              </label>
              <input
                id="ad-totp"
                className="yp-field-input"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={6}
                autoFocus
                value={totp}
                onChange={(e) => setTotp(e.target.value.replace(/\D/g, '').slice(0, 6))}
              />
            </div>
          ) : null}
          {error ? <div className="yp-callout yp-callout-danger">{error}</div> : null}
          <button
            className="yp-btn yp-btn-primary"
            style={{ width: '100%' }}
            type="submit"
            disabled={busy || !email || !password || (totp !== null && totp.length !== 6)}
          >
            {busy ? 'Giriş yapılıyor…' : 'Giriş yap'}
          </button>
        </form>
      </div>
    </div>
  );
}

type Bolum = 'bugun' | 'isletmeler' | 'odemeler' | 'isletme';

function AdminDashboard({ onLogout }: { onLogout: () => void }) {
  const [liste, setListe] = useState<AdminBusiness[] | null>(null);
  const [ozet, setOzet] = useState<AdminOverview | null>(null);
  const [hata, setHata] = useState<string | null>(null);
  const [arama, setArama] = useState('');
  const [filtre, setFiltre] = useState<Filtre>('tumu');
  const [ilkAy, setIlkAy] = useState(() => bugunIso().slice(0, 7));
  const [yeniAcik, setYeniAcik] = useState(false);
  const [toast, setToast] = useState<{ metin: string; geriAl?: () => void } | null>(null);
  const toastTimer = useRef<number | null>(null);
  const geriBolum = useRef<'bugun' | 'isletmeler' | 'odemeler'>('isletmeler');
  const hash = useSyncExternalStore(subscribeHash, getHash);

  const veriYukle = useCallback(() => Promise.all([listBusinesses(), getOverview()]), []);

  useEffect(() => {
    let alive = true;
    veriYukle()
      .then(([l, o]) => {
        if (!alive) return;
        setListe(l);
        setOzet(o);
        setHata(null);
      })
      .catch((e: unknown) => {
        if (!alive) return;
        if (e instanceof ApiError && e.status === 401) {
          onLogout();
          return;
        }
        setHata(hataMetni(e));
      });
    return () => {
      alive = false;
    };
  }, [veriYukle, onLogout]);

  useEffect(() => {
    window.scrollTo(0, 0);
    if (!hash.startsWith('#isletme-')) {
      if (hash === '#odemeler') geriBolum.current = 'odemeler';
      else if (hash === '#isletmeler') geriBolum.current = 'isletmeler';
      else geriBolum.current = 'bugun';
    }
  }, [hash]);

  useEffect(() => {
    return () => {
      if (toastTimer.current) window.clearTimeout(toastTimer.current);
    };
  }, []);

  function bildir(metin: string, geriAl?: () => void) {
    if (toastTimer.current) window.clearTimeout(toastTimer.current);
    setToast({ metin, geriAl });
    toastTimer.current = window.setTimeout(() => {
      setToast(null);
      toastTimer.current = null;
    }, 4200);
  }

  function ozetYenile() {
    getOverview()
      .then(setOzet)
      .catch((e: unknown) => {
        if (e instanceof ApiError && e.status === 401) onLogout();
      });
  }

  function tekrarDene() {
    setHata(null);
    setListe(null);
    veriYukle()
      .then(([l, o]) => {
        setListe(l);
        setOzet(o);
      })
      .catch((e: unknown) => {
        if (e instanceof ApiError && e.status === 401) {
          onLogout();
          return;
        }
        setHata(hataMetni(e));
      });
  }

  function cikis() {
    adminLogout();
    onLogout();
  }

  function isletmeDegisti(b: AdminBusiness) {
    setListe((l) => (l ? l.map((x) => (x.id === b.id ? b : x)) : l));
    ozetYenile();
  }

  function isletmeSilindi(id: number) {
    const ad = liste?.find((x) => x.id === id)?.name;
    setListe((l) => (l ? l.filter((x) => x.id !== id) : l));
    window.location.hash = '#isletmeler';
    bildir(ad ? `${ad} silindi.` : 'İşletme silindi.');
    ozetYenile();
  }

  function fazlaKapat(f: FazlaKart) {
    resolveAudit(f.kayit.id, true)
      .then(() => {
        ozetYenile();
        bildir(`${f.ad} için iade işi kapatıldı.`, () => {
          resolveAudit(f.kayit.id, false)
            .then(() => ozetYenile())
            .catch((e: unknown) => bildir(hataMetni(e)));
        });
      })
      .catch((e: unknown) => bildir(hataMetni(e)));
  }

  function ilgilendim(b: AdminBusiness) {
    const gun = gizlemeGunu(b);
    updateBusiness(b.id, { followUpOn: gunEkle(bugunIso(), gun) })
      .then((nb) => {
        setListe((l) => (l ? l.map((x) => (x.id === nb.id ? nb : x)) : l));
        ozetYenile();
        bildir(`${b.name} ${gun === 1 ? 'yarın' : '1 hafta sonra'} yine hatırlatılacak.`, () => {
          const geri = b.followUpOn ? { followUpOn: b.followUpOn } : { clearFollowUp: true };
          updateBusiness(b.id, geri)
            .then((gb) => {
              setListe((l) => (l ? l.map((x) => (x.id === gb.id ? gb : x)) : l));
              ozetYenile();
            })
            .catch((e: unknown) => bildir(hataMetni(e)));
        });
      })
      .catch((e: unknown) => bildir(hataMetni(e)));
  }

  const bolum: Bolum = hash.startsWith('#isletme-')
    ? 'isletme'
    : hash === '#isletmeler'
      ? 'isletmeler'
      : hash === '#odemeler'
        ? 'odemeler'
        : 'bugun';

  const isletmeId = hash.startsWith('#isletme-') ? Number(hash.slice('#isletme-'.length)) : null;
  const secili = isletmeId !== null && liste ? (liste.find((b) => b.id === isletmeId) ?? null) : null;
  const navBolum = bolum === 'isletme' ? 'isletmeler' : bolum;

  const attentionCount = useMemo(() => (liste ? ilgilenilecekler(liste).length + fazlaKartlar(ozet?.cardDuplicates, liste).length : 0), [liste, ozet]);

  const navItems: {
    key: 'bugun' | 'isletmeler' | 'odemeler';
    href: string;
    label: string;
    ikon: IkonAdi;
    pill: number | null;
    urgent: boolean;
  }[] = [
    { key: 'bugun', href: '#bugun', label: 'Bugün', ikon: 'sun', pill: attentionCount > 0 ? attentionCount : null, urgent: true },
    { key: 'isletmeler', href: '#isletmeler', label: 'İşletmeler', ikon: 'store', pill: liste?.length ?? 0, urgent: false },
    { key: 'odemeler', href: '#odemeler', label: 'Ödemeler', ikon: 'wallet', pill: null, urgent: false },
  ];

  return (
    <div className="yp-shell">
      <aside className="yp-sidebar" aria-label="Ana menü">
        <a href="#bugun" className="yp-brand-mark">
          <div className="yp-brand-icon" aria-hidden="true">
            H
          </div>
          <div className="yp-brand-text">
            <div className="yp-brand-name">HadiBakıma</div>
            <div className="yp-brand-sub">Yönetim</div>
          </div>
        </a>
        <nav className="yp-nav-list">
          {navItems.map((it) => {
            const active = navBolum === it.key;
            return (
              <a
                key={it.key}
                href={it.href}
                className={`yp-nav-item${active ? ' yp-active' : ''}`}
                aria-current={active ? 'page' : undefined}
              >
                <Ikon ad={it.ikon} />
                <span>{it.label}</span>
                {it.pill !== null ? (
                  <span className={`yp-nav-pill${it.urgent ? ' yp-urgent' : ''}`}>{it.pill}</span>
                ) : null}
              </a>
            );
          })}
        </nav>
        <div className="yp-sidebar-foot">
          <div className="yp-sidebar-date">{bugunUzun()}</div>
          <button type="button" className="yp-link-btn" onClick={cikis}>
            Çıkış yap
          </button>
        </div>
      </aside>

      <header className="yp-mobile-header">
        <a href="#bugun" className="yp-mobile-brand">
          <div className="yp-brand-icon" aria-hidden="true">
            H
          </div>
          <div className="yp-brand-name">HadiBakıma</div>
        </a>
        <div className="yp-mobile-date" style={{ display: 'flex', gap: 10 }}>
          {tarihMetni(bugunIso(), true)}
          <button type="button" className="yp-link-btn" onClick={cikis}>
            Çıkış
          </button>
        </div>
      </header>

      <main className="yp-main">
        {hata ? (
          <div className="yp-container">
            <div className="yp-callout yp-callout-danger">{hata}</div>
            <button type="button" className="yp-btn yp-btn-secondary" onClick={tekrarDene}>
              Tekrar dene
            </button>
          </div>
        ) : liste === null ? (
          <div className="yp-container">
            <p>Yükleniyor…</p>
          </div>
        ) : bolum === 'bugun' ? (
          <PanelBugun
            liste={liste}
            ozet={ozet}
            onIlgilendim={ilgilendim}
            onFazlaKapat={fazlaKapat}
            onFiltre={(f) => {
              setFiltre(f);
              window.location.hash = '#isletmeler';
            }}
            onAy={(ay) => {
              setIlkAy(ay);
              window.location.hash = '#odemeler';
            }}
          />
        ) : bolum === 'isletmeler' ? (
          <PanelIsletmeler
            liste={liste}
            arama={arama}
            onArama={setArama}
            filtre={filtre}
            onFiltre={setFiltre}
            onYeni={() => setYeniAcik(true)}
          />
        ) : bolum === 'odemeler' ? (
          <PanelOdemeler key={ilkAy} liste={liste} ilkAy={ilkAy} />
        ) : secili ? (
          <PanelIsletme
            key={secili.id}
            b={secili}
            geri={geriBolum.current}
            onDegisti={isletmeDegisti}
            onSilindi={isletmeSilindi}
            bildir={bildir}
          />
        ) : (
          <div className="yp-container">
            <p>Bu işletme bulunamadı.</p>
            <a href="#isletmeler" className="yp-link-btn">
              İşletmelere dön
            </a>
          </div>
        )}
      </main>

      <nav className="yp-mobile-nav" aria-label="Alt menü">
        {navItems.map((it) => {
          const active = navBolum === it.key;
          return (
            <a
              key={it.key}
              href={it.href}
              className={`yp-mobile-nav-item${active ? ' yp-active' : ''}`}
              aria-current={active ? 'page' : undefined}
            >
              <Ikon ad={it.ikon} />
              {it.key === 'bugun' && attentionCount > 0 ? <span className="yp-mobile-badge">{attentionCount}</span> : null}
              <span>{it.label}</span>
            </a>
          );
        })}
      </nav>

      {yeniAcik ? (
        <YeniIsletme
          onKapat={() => setYeniAcik(false)}
          onEklendi={(b) => {
            setListe((l) => (l ? [b, ...l] : [b]));
            ozetYenile();
          }}
        />
      ) : null}

      <div className="yp-toast-wrap" aria-live="polite">
        {toast ? (
          <div className="yp-toast" role="status">
            <span>{toast.metin}</span>
            {toast.geriAl ? (
              <button
                type="button"
                className="yp-toast-undo"
                onClick={() => {
                  const f = toast.geriAl;
                  setToast(null);
                  if (toastTimer.current) {
                    window.clearTimeout(toastTimer.current);
                    toastTimer.current = null;
                  }
                  f?.();
                }}
              >
                Geri al
              </button>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}
