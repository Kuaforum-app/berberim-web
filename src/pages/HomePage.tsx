import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';

import { Button } from '../components/ui';
import { mediaUrl } from '../core/api';
import { CATEGORIES, GENDERS, kindLabel, matchesFilter } from '../core/businessKind';
import { startPageMotion } from '../core/motion';
import { useSeo } from '../core/seo';
import { savedTokens } from '../core/storage';
import type { BusinessBrief } from '../core/types';
import { tidyAddress } from '../core/types';
import { getBusinesses } from '../services/publicService';

// Harita kütüphanesi ağır: yalnız konumlu işletme varsa ve gerektiğinde ayrı parça olarak yüklenir.
const BusinessMap = lazy(() => import('../components/BusinessMap'));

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
 * istemiyorum)  3) Uygun işletmeler (liste, istenirse yakınlığa göre). Seçimler adres çubuğunda durur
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
  const points = useMemo(
    () =>
      filtered.flatMap((b) => (b.latitude != null && b.longitude != null ? [{ slug: b.slug, name: b.name, lat: b.latitude, lng: b.longitude }] : [])),
    [filtered],
  );
  const hasCoords = points.length > 0;

  // İğne ↔ kart: iğneye dokununca kart vurgulanır ve görünür olur; karttan "Haritada göster" iğneyi seçer
  const [selected, setSelected] = useState<string | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  function selectFromMap(s: string) {
    setSelected(s);
    document.getElementById(`biz-${s}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }
  function showOnMap(s: string) {
    setSelected(s);
    mapRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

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
    const q = slug.trim().toLocaleLowerCase('tr-TR');
    const byName = q ? businesses.find((b) => b.name.toLocaleLowerCase('tr-TR').includes(q)) : undefined;
    if (byName) {
      navigate(`/b/${byName.slug}`);
      return;
    }
    const s = slug
      .trim()
      .toLocaleLowerCase('tr-TR')
      .replace(/^.*\/b\//, '')
      .replace(/[^a-z0-9-]/g, '');
    if (s) navigate(`/b/${s}`);
  }

  if (!cat) {
    const featured = businesses.slice(0, 8);
    return (
      <div className="ara" ref={pageRef}>
        <section className="ara-hero">
          <div className="ara-in">
            <h1 className="ara-title">Kendine ayırdığın zaman, şimdi başlıyor.</h1>
            <p className="ara-sub">Anlaşmalı işletmelerden hesap açmadan randevunu iste.</p>
            <form className="ara-search" role="search" onSubmit={go}>
              <label htmlFor="slug" className="sr-only">İşletme adı ya da linki</label>
              <input id="slug" placeholder="İşletme adı ya da linki" value={slug} onChange={(e) => setSlug(e.target.value)} autoComplete="off" />
              <button type="submit" disabled={!slug.trim()}>Ara</button>
            </form>
          </div>
        </section>

        <div className="ara-in">
          <h2 className="sr-only" id="step-title">Ne için randevu almak istiyorsun?</h2>
          <div className="ara-kinds" role="group" aria-labelledby="step-title">
            {CATEGORIES.map((c) => (
              <button key={c.value} type="button" className="ara-kind" onClick={() => choose(c.slug, null)}>
                <AraIcon kind={c.value} />
                {c.label}
              </button>
            ))}
          </div>

          {featured.length > 0 ? (
            <section aria-labelledby="ara-featured" data-reveal>
              <h2 className="ara-h2" id="ara-featured">Öne çıkan işletmeler</h2>
              <div className="ara-biz">
                {featured.map((b) => {
                  const kind = kindLabel(b.category, b.audience);
                  const fallback = CATEGORIES.find((c) => c.value === b.category)?.image ?? '/media/hero.jpg';
                  return (
                    <Link key={b.slug} to={`/b/${b.slug}`} className="ara-card">
                      <span className="ara-card-img" style={{ backgroundImage: `url(${b.coverImageUrl ? mediaUrl(b.coverImageUrl) : fallback})` }}>
                        {b.avatarUrl ? (
                          <img src={mediaUrl(b.avatarUrl)} alt="" className="ara-card-logo" />
                        ) : (
                          <span className="ara-card-logo" aria-hidden="true">{b.name.charAt(0).toLocaleUpperCase('tr-TR')}</span>
                        )}
                      </span>
                      <span className="ara-card-body">
                        <span className="ara-card-name">{b.name}</span>
                        {b.address ? <span className="ara-card-addr">{tidyAddress(b.address)}</span> : null}
                        {kind ? <span className="ara-card-tag">{kind}</span> : null}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </section>
          ) : null}

          <div className="ara-band" data-reveal>
            <div>
              <h2>Randevunu takip et</h2>
              <p>Aldığın randevular bu cihazda saklanır; iptal etmek tek dokunuş.</p>
            </div>
            <Link to="/randevularim" className="ara-band-btn">{hasRequests ? 'Randevularımı gör →' : 'Randevularım →'}</Link>
          </div>
        </div>
      </div>
    );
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

      {!gender ? (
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

          {shown.length > 0 ? (
            <>
              <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
                <span className="small muted">{filtered.length} işletme</span>
                {hasCoords ? (
                  <button type="button" className="btn btn-secondary" onClick={findNearby} disabled={locState === 'loading'}>
                    {locState === 'loading' ? 'Konum alınıyor…' : me ? 'Yakınlığa göre sıralandı' : 'Yakınımdakiler'}
                  </button>
                ) : null}
              </div>
              {locState === 'denied' ? (
                <p className="small muted" role="status">Konumuna erişilemedi. Tarayıcı ayarlarından konum iznini açıp tekrar deneyebilirsin.</p>
              ) : null}
            </>
          ) : null}

          {hasCoords ? (
            <div ref={mapRef} className="biz-map-wrap">
              <Suspense fallback={<div className="biz-map biz-map-loading" aria-hidden="true" />}>
                <BusinessMap points={points} me={me} selected={selected} onSelect={selectFromMap} />
              </Suspense>
            </div>
          ) : null}

          {shown.length === 0 ? (
            <div className="card stack" style={{ textAlign: 'center' }}>
              <p className="muted" style={{ margin: 0 }}>Bu seçimde henüz anlaşmalı işletme yok.</p>
              <button type="button" className="btn btn-secondary" onClick={() => choose(null, null)}>
                Başka bir tür seç
              </button>
            </div>
          ) : null}

          {shown.map(({ b, km }) => {
            const onMap = b.latitude != null && b.longitude != null;
            return (
              <div key={b.slug} id={`biz-${b.slug}`} className={`card biz-row${selected === b.slug ? ' is-selected' : ''}`}>
                <Link to={`/b/${b.slug}`} className="row biz-row-link">
                  {b.avatarUrl ? (
                    <img src={mediaUrl(b.avatarUrl)} alt="" className="biz-row-avatar" />
                  ) : (
                    <span className="biz-row-avatar biz-row-initial" aria-hidden="true">{b.name.charAt(0).toLocaleUpperCase('tr-TR')}</span>
                  )}
                  <span style={{ flex: 1, minWidth: 0 }}>
                    <span className="biz-row-name">{b.name}</span>
                    {kindLabel(b.category, b.audience) ? <span className="small biz-row-line">{kindLabel(b.category, b.audience)}</span> : null}
                    {b.address ? <span className="small muted biz-row-line">{tidyAddress(b.address)}</span> : null}
                  </span>
                  {km != null ? <span className="small muted" style={{ flexShrink: 0 }}>{formatKm(km)}</span> : null}
                </Link>
                {onMap ? (
                  <button type="button" className="link-btn biz-row-map" onClick={() => showOnMap(b.slug)}>
                    Haritada göster
                  </button>
                ) : null}
              </div>
            );
          })}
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

/** Tür simgeleri (ince çizgi, 24x24). */
function AraIcon({ kind }: { kind: string }) {
  const d =
    kind === 'KUAFOR'
      ? 'M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12'
      : kind === 'GUZELLIK'
        ? 'M12 20c-4 0-8-2.5-9-7 3 0 6 1.5 9 4.5 3-3 6-4.5 9-4.5-1 4.5-5 7-9 7zM12 17.5C9.5 15 9 9 12 4c3 5 2.5 11 0 13.5z'
        : 'M5 20h14c1 0 1.5-1 1-2-1-2-4-3-8-3s-7 1-8 3c-.5 1 0 2 1 2zM7.5 14.5c0-1.7 2-3 4.5-3s4.5 1.3 4.5 3M9 11c0-1.4 1.3-2.5 3-2.5s3 1.1 3 2.5';
  return (
    <svg className="ara-kind-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={d} />
    </svg>
  );
}
