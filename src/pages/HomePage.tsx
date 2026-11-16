import { Suspense, lazy, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';

import { Button } from '../components/ui';
import { mediaUrl } from '../core/api';
import { CATEGORIES, GENDERS, kindLabel, matchesFilter } from '../core/businessKind';
import { startPageMotion } from '../core/motion';
import { useSeo } from '../core/seo';
import { savedTokens } from '../core/storage';
import type { BusinessBrief } from '../core/types';
import { getBusinesses } from '../services/publicService';

// Harita kütüphanesi ağır: yalnız konumlu işletme varsa ve gerektiğinde yüklenir.
const MapView = lazy(() => import('../components/MapView').then((m) => ({ default: m.MapView })));

/** İki nokta arası kuş uçuşu mesafe (km). */
function distanceKm(a: [number, number], b: [number, number]): number {
  const rad = (d: number) => (d * Math.PI) / 180;
  const dLat = rad(b[0] - a[0]);
  const dLng = rad(b[1] - a[1]);
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(rad(a[0])) * Math.cos(rad(b[0])) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}

function formatKm(km: number): string {
  return km < 1 ? `${Math.round(km * 1000)} m` : `${km.toLocaleString('tr-TR', { maximumFractionDigits: 1 })} km`;
}

/**
 * "Randevu al": üç adım. 1) Tür (kuaför / güzellik / masaj)  2) Cinsiyet (kadın / erkek / belirtmek
 * istemiyorum)  3) Uygun işletmeler (harita + liste). Seçimler adres çubuğunda durur
 * (?tur=kuafor&cinsiyet=kadin): geri tuşu bir adım geri götürür, ana sayfadaki kartlar 2. adıma açar.
 * QR'ı olmayan ama kısa adı bilen müşteri en alttaki kutudan açar.
 */
export function HomePage() {
  const navigate = useNavigate();
  const [slug, setSlug] = useState('');
  const [businesses, setBusinesses] = useState<BusinessBrief[]>([]);
  const pageRef = useRef<HTMLDivElement>(null);
  // Yumuşak kaydırma + kaydırdıkça beliren bölümler (yalnız bu sayfada; bkz. core/motion.ts)
  useLayoutEffect(() => (pageRef.current ? startPageMotion(pageRef.current) : undefined), []);
  const hasRequests = savedTokens().length > 0;
  useSeo({
    title: 'Randevu al · HadiBakıma',
    description: 'Anlaşmalı kuaför, güzellik salonu, masaj ve spa işletmelerinden hesap açmadan online randevu al.',
    path: '/ara',
  });

  // Adımlar adres çubuğunda: paylaşılabilir, geri tuşu bir önceki adıma döner
  const [params, setParams] = useSearchParams();
  const cat = CATEGORIES.find((c) => c.slug === params.get('tur')) ?? null;
  const gender = cat ? (GENDERS.find((g) => g.slug === params.get('cinsiyet')) ?? null) : null;
  function choose(tur: string | null, cinsiyet: string | null) {
    const next = new URLSearchParams();
    if (tur) next.set('tur', tur);
    if (tur && cinsiyet) next.set('cinsiyet', cinsiyet);
    setParams(next);
    window.scrollTo(0, 0);
  }
  const filtered = useMemo(
    () => (cat && gender ? businesses.filter((b) => matchesFilter(b, cat.value, gender.value)) : []),
    [businesses, cat, gender],
  );

  // "Yakınımdakiler": konum izni verilince liste mesafeye göre sıralanır.
  const [me, setMe] = useState<[number, number] | null>(null);
  const [locState, setLocState] = useState<'idle' | 'loading' | 'denied'>('idle');
  function findNearby() {
    if (!('geolocation' in navigator)) {
      setLocState('denied');
      return;
    }
    setLocState('loading');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setMe([pos.coords.latitude, pos.coords.longitude]);
        setLocState('idle');
      },
      () => setLocState('denied'),
      { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
    );
  }
  const shown = useMemo(() => {
    const withDist = filtered.map((b) => ({
      b,
      km: me && b.latitude != null && b.longitude != null ? distanceKm(me, [b.latitude, b.longitude]) : null,
    }));
    if (!me) return withDist;
    return [...withDist].sort((x, y) => (x.km ?? Infinity) - (y.km ?? Infinity));
  }, [filtered, me]);
  const markers = filtered
    .filter((b) => b.latitude != null && b.longitude != null)
    .map((b) => ({ lat: b.latitude as number, lng: b.longitude as number, label: b.name }));

  // Anlaşmalı işletmeler: hata ya da boş liste durumunda bölüm hiç çizilmez.
  useEffect(() => {
    let alive = true;
    getBusinesses()
      .then((list) => {
        if (alive) setBusinesses(list);
      })
      .catch(() => {
        if (alive) setBusinesses([]);
      });
    return () => {
      alive = false;
    };
  }, []);

  function go(e: FormEvent) {
    e.preventDefault();
    const s = slug
      .trim()
      .toLocaleLowerCase('tr-TR')
      .replace(/^.*\/b\//, '')
      .replace(/[^a-z0-9-]/g, '');
    if (s) navigate(`/b/${s}`);
  }

  return (
    <div className="container narrow page" ref={pageRef}>
      <div className="hero">
        <div className="hero-eyebrow">Online randevu</div>
        <h1 className="hero-title">Anlaşmalı işletmelerden randevu al.</h1>
        <p className="hero-sub">İki soruda sana uygun işletmeleri bulalım; hesap açmadan randevunu iste.</p>
      </div>

      {hasRequests ? (
        <Link to="/randevularim" className="btn btn-secondary btn-block" style={{ marginBottom: 16 }}>
          Randevularımı gör
        </Link>
      ) : null}

      {!cat ? (
        <section className="stack" aria-labelledby="step-title">
          <h2 id="step-title" className="step-title">Ne için randevu almak istiyorsun?</h2>
          <div className="kind-grid">
            {CATEGORIES.map((c) => (
              <button key={c.value} type="button" className="kind-card" onClick={() => choose(c.slug, null)}>
                <img src={c.image} alt="" loading="lazy" />
                <span className="kind-card-label">{c.label}</span>
              </button>
            ))}
          </div>
        </section>
      ) : !gender ? (
        <section className="stack" aria-labelledby="step-title">
          <button type="button" className="step-back" onClick={() => choose(null, null)}>← {cat.label}</button>
          <h2 id="step-title" className="step-title">Cinsiyetin?</h2>
          <p className="muted" style={{ margin: 0 }}>Sana hizmet veren işletmeleri gösterelim.</p>
          <div className="stack">
            {GENDERS.map((g) => (
              <button key={g.value} type="button" className="gender-btn" onClick={() => choose(cat.slug, g.slug)}>
                {g.label}
              </button>
            ))}
          </div>
          <p className="small muted" style={{ margin: 0 }}>
            “Belirtmek istemiyorum” dersen hem kadına hem erkeğe hizmet veren işletmeler görünür.
          </p>
        </section>
      ) : (
        <section className="stack" aria-labelledby="step-title">
          <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <h2 id="step-title" className="step-title" style={{ margin: 0 }}>
              {cat.label} · {gender.value === 'BELIRTMIYOR' ? 'Kadın ve erkek' : gender.label}
            </h2>
            <button type="button" className="step-back" onClick={() => choose(cat.slug, null)}>Değiştir</button>
          </div>

          {markers.length > 0 ? (
            <>
              <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <span className="small muted">{filtered.length} işletme</span>
                <button type="button" className="btn btn-secondary" onClick={findNearby} disabled={locState === 'loading'}>
                  {locState === 'loading' ? 'Konum alınıyor…' : me ? 'Yakınlığa göre sıralandı' : 'Yakınımdakiler'}
                </button>
              </div>
              {locState === 'denied' ? (
                <p className="small muted" role="status">Konumuna erişilemedi. Tarayıcı ayarlarından konum iznini açıp tekrar deneyebilirsin.</p>
              ) : null}
              <Suspense fallback={<div className="card muted" style={{ height: 260 }}>Harita yükleniyor…</div>}>
                <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                  <MapView markers={me ? [...markers, { lat: me[0], lng: me[1], label: 'Sen buradasın' }] : markers} height={260} />
                </div>
              </Suspense>
            </>
          ) : null}

          {shown.length === 0 ? (
            <div className="card stack" style={{ textAlign: 'center' }}>
              <p className="muted" style={{ margin: 0 }}>Bu seçimde henüz anlaşmalı işletme yok.</p>
              <button type="button" className="btn btn-secondary" onClick={() => choose(null, null)}>
                Başka bir tür seç
              </button>
            </div>
          ) : null}

          {shown.map(({ b, km }) => (
            <Link key={b.slug} to={`/b/${b.slug}`} className="card row" style={{ alignItems: 'center', gap: 12 }}>
              {b.avatarUrl ? (
                <img
                  src={mediaUrl(b.avatarUrl)}
                  alt=""
                  style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                />
              ) : (
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    flexShrink: 0,
                  }}
                >
                  {b.name.charAt(0)}
                </div>
              )}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700 }}>{b.name}</div>
                {kindLabel(b.category, b.audience) ? <div className="small">{kindLabel(b.category, b.audience)}</div> : null}
                {b.address ? <div className="small muted">{b.address}</div> : null}
              </div>
              {km != null ? <span className="small muted" style={{ flexShrink: 0 }}>{formatKm(km)}</span> : null}
            </Link>
          ))}
        </section>
      )}

      <form className="card stack" onSubmit={go} style={{ marginTop: 24 }}>
        <label htmlFor="slug" style={{ fontWeight: 700 }}>
          Kısa adı ya da linki biliyor musun?
        </label>
        <div className="row">
          <input id="slug" className="input" style={{ flex: 1 }} placeholder="örn. guzellik-merkezi" value={slug} onChange={(e) => setSlug(e.target.value)} />
          <Button type="submit" disabled={!slug.trim()}>
            Aç
          </Button>
        </div>
      </form>
    </div>
  );
}

