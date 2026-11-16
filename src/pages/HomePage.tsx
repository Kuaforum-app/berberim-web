import { Suspense, lazy, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { Button } from '../components/ui';
import { mediaUrl } from '../core/api';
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
 * Doğrudan ana adrese gelenler için: müşteriler normalde QR / link ile /b/{slug} sayfasına gelir.
 * Kısa adı bilen kişi buradan da açabilir.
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
    title: 'İşletmeler · HadiBakıma',
    description: 'HadiBakıma ile online randevu alan işletmeler. Haritada yakınındakini bul, hesap açmadan randevu iste.',
    path: '/ara',
  });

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
    const withDist = businesses.map((b) => ({
      b,
      km: me && b.latitude != null && b.longitude != null ? distanceKm(me, [b.latitude, b.longitude]) : null,
    }));
    if (!me) return withDist;
    return [...withDist].sort((x, y) => (x.km ?? Infinity) - (y.km ?? Infinity));
  }, [businesses, me]);
  const markers = businesses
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
        <h1 className="hero-title">İşletmenin sayfasını aç, randevunu iste.</h1>
        <p className="hero-sub">
          İşletmenin QR kodunu telefonunun kamerasıyla okut ya da paylaştığı linke dokun. Hesap açmana gerek yok.
        </p>
      </div>

      <form className="card stack" onSubmit={go}>
        <label htmlFor="slug" style={{ fontWeight: 700 }}>
          İşletme kısa adı veya linki
        </label>
        <div className="row">
          <input id="slug" className="input" style={{ flex: 1 }} placeholder="örn. guzellik-merkezi" value={slug} onChange={(e) => setSlug(e.target.value)} />
          <Button type="submit" disabled={!slug.trim()}>
            Aç
          </Button>
        </div>
      </form>

      {hasRequests ? (
        <Link to="/randevularim" className="btn btn-secondary btn-block" style={{ marginTop: 16 }}>
          Randevularımı gör
        </Link>
      ) : null}

      {businesses.length > 0 ? (
        <section className="stack" aria-labelledby="businesses-title" data-reveal>
          <div className="row" style={{ justifyContent: 'space-between', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
            <h2 id="businesses-title" style={{ margin: 0 }}>Anlaşmalı işletmeler</h2>
            {markers.length > 0 ? (
              <button type="button" className="btn btn-secondary" onClick={findNearby} disabled={locState === 'loading'}>
                {locState === 'loading' ? 'Konum alınıyor…' : me ? 'Yakınlığa göre sıralandı' : 'Yakınımdakiler'}
              </button>
            ) : null}
          </div>
          {locState === 'denied' ? (
            <p className="small muted" role="status">Konumuna erişilemedi. Tarayıcı ayarlarından konum iznini açıp tekrar deneyebilirsin.</p>
          ) : null}
          {markers.length > 0 ? (
            <Suspense fallback={<div className="card muted" style={{ height: 260 }}>Harita yükleniyor…</div>}>
              <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                <MapView markers={me ? [...markers, { lat: me[0], lng: me[1], label: 'Sen buradasın' }] : markers} height={260} />
              </div>
            </Suspense>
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
                {b.address ? <div className="small muted">{b.address}</div> : null}
              </div>
              {km != null ? <span className="small muted" style={{ flexShrink: 0 }}>{formatKm(km)}</span> : null}
            </Link>
          ))}
        </section>
      ) : null}

    </div>
  );
}
