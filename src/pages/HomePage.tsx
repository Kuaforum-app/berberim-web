import { lazy, Suspense, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { RandevuTypes } from '../components/RandevuTypes';

import { mediaUrl } from '../core/api';
import { CATEGORIES, GENDERS, kindLabel, matchesFilter } from '../core/businessKind';
import { startPageMotion } from '../core/motion';
import { useSeo } from '../core/seo';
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
  const [businesses, setBusinesses] = useState<BusinessBrief[]>([]);
  const pageRef = useRef<HTMLDivElement>(null);
  // Yumuşak kaydırma + kaydırdıkça beliren bölümler (yalnız bu sayfada; bkz. core/motion.ts)
  useLayoutEffect(() => (pageRef.current ? startPageMotion(pageRef.current) : undefined), []);
  useSeo({
    title: 'Randevu alın · HadiBakıma',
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
    // Cinsiyet ayrı adım değil, listedeki çipler (?cinsiyet=): "Hepsi" = o türdeki bütün işletmeler,
    // kime hizmet verdiğine bakılmaz (KADIN, ERKEK, KARMA). Kadın = KADIN + KARMA, Erkek = ERKEK + KARMA;
    // eşleşme kuralı core/businessKind.ts matchesFilter içinde.
    () =>
      cat
        ? businesses.filter((b) =>
            gender && gender.value !== 'BELIRTMIYOR'
              ? matchesFilter(b, cat.value, gender.value)
              : b.category === cat.value,
          )
        : [],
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

  if (!cat) {
    // 1. adım: satış sayfasındaki "Randevu al" bölümünün aynısı (koyu zemin, üç fotoğraflı kart)
    return (
      <div className="lp ara-lp" ref={pageRef}>
        <RandevuTypes asPage />
      </div>
    );
  }

  return (
    <div className="ara" ref={pageRef}>
      <section className="ara-hero ara-hero-sm" style={{ backgroundImage: `url(${cat.image})` }}>
        <div className="ara-in">
          <button type="button" className="ara-crumb" onClick={() => choose(null, null)}>
            ← Tür seçimine dönün
          </button>
          <h1 className="ara-title">{cat.label}</h1>
          <p className="ara-sub">Bir işletme seçin; hizmetinizi ve boş saatinizi orada seçersiniz.</p>
          {/* Akış: Tür → İşletme → Hizmet → Saat (son ikisi işletme sayfasındaki randevu penceresinde) */}
          <ol className="ara-steps" aria-label="Randevu adımları">
            <li className="done">Tür</li>
            <li className="now" aria-current="step">İşletme</li>
            <li>Hizmet</li>
            <li>Saat</li>
          </ol>
        </div>
      </section>

      <div className="ara-in">
          <section aria-labelledby="step-title">
            <div className="ara-list-head">
              <h2 id="step-title" className="ara-h2">{filtered.length > 0 ? `${filtered.length} işletme` : 'İşletmeler'}</h2>
              {shown.length > 0 && hasCoords ? (
                <button type="button" className="btn btn-secondary" onClick={findNearby} disabled={locState === 'loading'}>
                  {locState === 'loading' ? 'Konum alınıyor…' : me ? 'Yakınlığa göre sıralandı' : 'Yakınımdakiler'}
                </button>
              ) : null}
            </div>
            <div className="ara-chips" role="group" aria-label="Kime hizmet versin">
              {[
                { slug: null, label: 'Hepsi' },
                { slug: 'kadin', label: 'Kadın' },
                { slug: 'erkek', label: 'Erkek' },
              ].map((c) => {
                const on = (gender?.slug ?? null) === c.slug || (c.slug === null && gender?.value === 'BELIRTMIYOR');
                return (
                  <button key={c.label} type="button" className={`ara-chip${on ? ' on' : ''}`} aria-pressed={on} onClick={() => choose(cat.slug, c.slug)}>
                    {c.label}
                  </button>
                );
              })}
            </div>
            {locState === 'denied' ? (
              <p className="small muted" role="status">Konumunuza erişilemedi. Tarayıcı ayarlarından konum iznini açıp tekrar deneyebilirsiniz.</p>
            ) : null}

            {shown.length === 0 ? (
              <div className="ara-band">
                <div>
                  <h2>Bu seçimde henüz anlaşmalı işletme yok</h2>
                  <p>Başka bir türe bakabilir ya da “Hepsi”ni seçebilirsiniz.</p>
                </div>
                <button type="button" className="ara-band-btn" onClick={() => choose(null, null)}>Başka bir tür seçin</button>
              </div>
            ) : (
              <div className="ara-biz ara-rows">
                {shown.map(({ b, km }) => (
                  <BizCard key={b.slug} b={b} km={km} selected={selected === b.slug}>
                    {b.latitude != null && b.longitude != null ? (
                      <button type="button" className="link-btn ara-card-map" onClick={() => showOnMap(b.slug)}>
                        Haritada göster
                      </button>
                    ) : null}
                  </BizCard>
                ))}
              </div>
            )}

            {hasCoords ? (
              <div ref={mapRef} className="biz-map-wrap ara-map">
                <Suspense fallback={<div className="biz-map biz-map-loading" aria-hidden="true" />}>
                  <BusinessMap points={points} me={me} selected={selected} onSelect={selectFromMap} />
                </Suspense>
              </div>
            ) : null}
          </section>
      </div>
    </div>
  );
}

/** Fotoğraflı işletme kartı (vitrin ve liste ortak). */
function BizCard({ b, km, selected, children }: { b: BusinessBrief; km?: number | null; selected?: boolean; children?: ReactNode }) {
  const kind = kindLabel(b.category, b.audience);
  const fallback = CATEGORIES.find((c) => c.value === b.category)?.image ?? '/media/hero.jpg';
  return (
    <div id={`biz-${b.slug}`} className={`ara-card${selected ? ' is-selected' : ''}`}>
      <Link to={`/b/${b.slug}`} className="ara-card-link">
        <span className="ara-card-img" style={{ backgroundImage: `url(${b.coverImageUrl ? mediaUrl(b.coverImageUrl) : fallback})` }}>
          {b.avatarUrl ? (
            <img src={mediaUrl(b.avatarUrl)} alt="" className="ara-card-logo" />
          ) : (
            <span className="ara-card-logo" aria-hidden="true">{b.name.charAt(0).toLocaleUpperCase('tr-TR')}</span>
          )}
          {km != null ? <span className="ara-card-km">{formatKm(km)}</span> : null}
        </span>
        <span className="ara-card-body">
          <span className="ara-card-name">{b.name}</span>
          {b.address ? <span className="ara-card-addr">{tidyAddress(b.address)}</span> : null}
          {kind ? <span className="ara-card-tag">{kind}</span> : null}
        </span>
      </Link>
      {children}
    </div>
  );
}

