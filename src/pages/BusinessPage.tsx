import { lazy, Suspense, useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams, useNavigate, useLocation } from 'react-router-dom';

import { BookingSheet } from '../components/BookingSheet';
import { MediaViewer } from '../components/MediaViewer';
import type { MediaItem } from '../components/MediaViewer';
import { Avatar, Button, EmptyState, PageSpinner } from '../components/ui';
import { ApiError, errorMessage, imageSrcSet, mediaUrl, thumbUrl } from '../core/api';
import { kindLabel } from '../core/businessKind';
import { DEFAULT_DESCRIPTION, useSeo } from '../core/seo';
import { closedDaysText, formatDuration, formatPrice, hm } from '../core/types';
import type { Business, Staff } from '../core/types';
import { getBusiness } from '../services/publicService';
import { Icon } from '../components/Icon';


// Harita (Leaflet) sadece konumu olan işletmede ve ayrı parça olarak yüklenir: sayfa daha hızlı açılır
const MapView = lazy(() => import('../components/MapView').then((m) => ({ default: m.MapView })));

/** Arama sonucunda görünen kısa açıklama. */
function describe(b: Business): string {
  const bio = (b.bio ?? '').replace(/\s+/g, ' ').trim();
  if (bio) return bio.length > 155 ? `${bio.slice(0, 152).trim()}…` : bio;
  const where = b.address?.trim() ? `${b.address.trim()} · ` : '';
  return `${where}${b.name}: hizmetler, fiyatlar ve boş saatler. ${DEFAULT_DESCRIPTION}`;
}

/** Google için işletme bilgisi (schema.org HairSalon). */
function salonJsonLd(b: Business): object {
  const origin = window.location.origin;
  const abs = (u: string | null | undefined) => (u ? (u.startsWith('http') ? u : origin + u) : undefined);
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const open = days.filter((_, i) => !b.closedDays.includes(i + 1));
  return {
    '@context': 'https://schema.org',
    '@type': 'HairSalon',
    name: b.name,
    url: `${origin}/b/${b.slug}`,
    description: describe(b),
    image: abs(b.coverImageUrl) ?? abs(b.avatarUrl),
    telephone: b.phoneNumber ?? undefined,
    address: b.address ? { '@type': 'PostalAddress', streetAddress: b.address, addressCountry: 'TR' } : undefined,
    geo: b.latitude != null && b.longitude != null ? { '@type': 'GeoCoordinates', latitude: b.latitude, longitude: b.longitude } : undefined,
    sameAs: b.instagramUrl ? [b.instagramUrl] : undefined,
    openingHoursSpecification: open.length
      ? [{ '@type': 'OpeningHoursSpecification', dayOfWeek: open, opens: hm(b.workStartTime), closes: hm(b.workEndTime) === '24:00' ? '23:59' : hm(b.workEndTime) }]
      : undefined,
    makesOffer: b.services.map((sv) => ({
      '@type': 'Offer',
      price: sv.price,
      priceCurrency: 'TRY',
      itemOffered: { '@type': 'Service', name: sv.name },
    })),
  };
}

/**
 * QR / link ile açılan işletme sayfası: müşteri önce profili görür (galeri, ekip, hizmetler),
 * içine sinerse "Randevu iste" ile istek gönderir.
 */
export function BusinessPage() {
  const { slug = '' } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [business, setBusiness] = useState<Business | null>(null);
  const [error, setError] = useState<{ notFound: boolean; message: string } | null>(null);
  const [sheet, setSheet] = useState<{ staffId: number | null; serviceIds?: number[] } | null>(null);
  const [viewer, setViewer] = useState<{ items: MediaItem[]; index: number } | null>(null);
  const [staffDetail, setStaffDetail] = useState<Staff | null>(null);
  const [paramsProcessed, setParamsProcessed] = useState(false);

  useEffect(() => {
    let active = true;
    setBusiness(null);
    setError(null);
    getBusiness(slug)
      .then((b) => {
        if (!active) return;
        setBusiness(b);
      })
      .catch((e) => active && setError({ notFound: e instanceof ApiError && e.status === 404, message: errorMessage(e) }));
    return () => {
      active = false;
    };
  }, [slug]);

  // URL parametrelerini işle (s ve p)
  useEffect(() => {
    if (business && !paramsProcessed) {
      const sParam = searchParams.get('s');
      const pParam = searchParams.get('p');
      if (sParam) {
        const serviceIds = sParam.split(',').map((id) => Number(id)).filter((id) => !isNaN(id));
        const validServiceIds = serviceIds.filter((id) => business.services.some((svc) => svc.id === id));
        if (validServiceIds.length > 0) {
          const staffId = pParam ? Number(pParam) : null;
          setSheet({ staffId, serviceIds: validServiceIds });
          navigate(location.pathname, { replace: true });
          setParamsProcessed(true);
        }
      }
    }
  }, [business, searchParams, location.pathname, navigate, paramsProcessed]);

  const media: MediaItem[] = useMemo(() => {
    if (!business) return [];
    return [
      ...business.videos.map((u) => ({ url: mediaUrl(u)!, type: 'video' as const })),
      ...business.galleryImages.map((u) => ({ url: mediaUrl(u)!, type: 'image' as const })),
    ];
  }, [business]);

  useSeo(
    business
      ? {
          title: `${business.name} · Online randevu`,
          description: describe(business),
          path: `/b/${business.slug}`,
          jsonLd: salonJsonLd(business),
        }
      : { title: error?.notFound ? 'İşletme bulunamadı · HadiBakıma' : 'HadiBakıma · Online randevu', noindex: !!error },
  );

  if (error) {
    return (
      <div className="container narrow page">
        {error.notFound ? (
          <EmptyState icon={<Icon name="search" size={40} />} title="İşletme bulunamadı" subtitle="Link hatalı olabilir ya da işletme sayfası şu an kapalı." />
        ) : (
          <EmptyState icon={<Icon name="wifiOff" size={40} />} title="Sayfa yüklenemedi" subtitle={error.message} />
        )}
      </div>
    );
  }
  if (!business) return <PageSpinner />;

  const b = business;
  const closed = closedDaysText(b.closedDays);
  const mapsUrl =
    b.latitude != null && b.longitude != null
      ? `https://www.google.com/maps/dir/?api=1&destination=${b.latitude},${b.longitude}`
      : b.address
        ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(b.address)}`
        : null;
  const canBook = b.bookingOpen && b.services.length > 0 && b.staff.length > 0;

  return (
    <div className="business">
      {/* Kapak */}
      <div
        className="cover"
        style={
          b.coverImageUrl
            ? { backgroundImage: `linear-gradient(180deg, rgba(0,0,0,0.05), rgba(0,0,0,0.55)), url(${thumbUrl(b.coverImageUrl, 800) ?? mediaUrl(b.coverImageUrl)})` }
            : b.coverColor
              ? { background: `linear-gradient(135deg, ${b.coverColor} 0%, var(--brand-2) 120%)` }
              : undefined
        }
      />

      <div className="container narrow">
        <div className="biz-head">
          <Avatar src={mediaUrl(b.avatarUrl)} name={b.name} size={88} />
          <h1 className="biz-name">{b.name}</h1>
          {kindLabel(b.category, b.audience) ? <p className="muted" style={{ margin: 0 }}>{kindLabel(b.category, b.audience)}</p> : null}
          {b.address ? <p className="muted with-icon"><Icon name="mapPin" size={16} />{b.address}</p> : null}
          <div className="chips">
            <span className="chip">
              <Icon name="clock" size={14} /> {hm(b.workStartTime)} – {hm(b.workEndTime)}
            </span>
            {closed ? <span className="chip chip-muted">{closed} kapalı</span> : null}
          </div>

          <div className="quick-actions">
            {b.phoneNumber ? (
              <a className="quick" href={`tel:${b.phoneNumber.replace(/\s/g, '')}`}>
                <Icon name="phone" size={22} />Ara
              </a>
            ) : null}
            {mapsUrl ? (
              <a className="quick" href={mapsUrl} target="_blank" rel="noreferrer">
                <Icon name="navigation" size={22} />Yol tarifi
              </a>
            ) : null}
            {b.instagramUrl ? (
              <a className="quick" href={b.instagramUrl} target="_blank" rel="noreferrer">
                <Icon name="instagram" size={22} />Instagram
              </a>
            ) : null}
            <button
              className="quick"
              onClick={() => {
                const url = window.location.href;
                if (navigator.share) navigator.share({ title: b.name, url }).catch(() => undefined);
                else navigator.clipboard?.writeText(url);
              }}
            >
              <Icon name="share" size={22} />Paylaş
            </button>
          </div>
        </div>

        {!b.bookingOpen ? (
          <div className="notice">Şu an online randevu alınamıyor. Randevu için lütfen işletmeyi arayın.</div>
        ) : null}

        {b.bio ? <p className="bio">{b.bio}</p> : null}

        {media.length > 0 ? (
          <section className="section">
            <h2 className="section-title">Çalışmalarımız</h2>
            <div className="media-grid">
              {media.map((m, i) => (
                <button key={m.url + i} className="media-tile" onClick={() => setViewer({ items: media, index: i })}>
                  {m.type === 'video' ? (
                    <>
                      <video muted playsInline preload="metadata" src={m.url} />
                      <span className="play-badge">▶</span>
                    </>
                  ) : (
                    <img
                      src={thumbUrl(m.url, 480) ?? mediaUrl(m.url)}
                      srcSet={imageSrcSet(m.url)}
                      sizes="(max-width: 480px) 33vw, 160px"
                      alt={`${b.name} – çalışma ${i + 1}`}
                      loading="lazy"
                      decoding="async"
                      width={160}
                      height={160}
                    />
                  )}
                </button>
              ))}
            </div>
          </section>
        ) : null}

        {b.staff.length > 0 ? (
          <section className="section">
            <h2 className="section-title">Ekibimiz</h2>
            <div className="staff-row">
              {b.staff.map((st) => (
                <button key={st.id} className="staff-card" onClick={() => setStaffDetail(st)}>
                  <Avatar src={mediaUrl(st.avatarUrl)} name={st.fullName} size={64} />
                  <strong>{st.fullName}</strong>
                  <span className="muted">{st.title ?? 'Personel'}</span>
                  {st.experienceYears ? <span className="staff-exp">{st.experienceYears} yıl</span> : null}
                </button>
              ))}
            </div>
          </section>
        ) : null}

        <section className="section">
          <h2 className="section-title">Hizmetler</h2>
          {b.services.length === 0 ? (
            <p className="muted">Hizmet listesi henüz eklenmemiş.</p>
          ) : (
            <div className="service-list">
              {b.services.map((s) => (
                <div key={s.id} className="service-row">
                  <div>
                    <strong>{s.name}</strong>
                    {s.description ? <p className="muted small">{s.description}</p> : null}
                    {formatDuration(s.durationMinutes) ? <p className="muted small">⏱ {formatDuration(s.durationMinutes)}</p> : null}
                  </div>
                  <span className="amount">{formatPrice(s.price)}</span>
                </div>
              ))}
            </div>
          )}
        </section>

        {b.latitude != null && b.longitude != null ? (
          <section className="section">
            <h2 className="section-title">Konum</h2>
            <Suspense fallback={<div className="map-placeholder" style={{ height: 200 }} aria-hidden="true" />}>
              <MapView markers={[{ lat: b.latitude, lng: b.longitude, label: b.name }]} height={200} />
            </Suspense>
          </section>
        ) : null}

        <p className="powered">berberim ile online randevu</p>
      </div>

      {/* Mobilde altta sabit buton */}
      {canBook ? (
        <div className="cta-bar">
          <div className="container narrow">
            <Button className="btn-block btn-lg" onClick={() => setSheet({ staffId: null })}>
              Randevu iste
            </Button>
          </div>
        </div>
      ) : null}

      {staffDetail ? (
        <div className="modal-overlay" onClick={() => setStaffDetail(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <div className="row" style={{ gap: 14, marginBottom: 14 }}>
              <Avatar src={mediaUrl(staffDetail.avatarUrl)} name={staffDetail.fullName} size={64} />
              <div style={{ flex: 1 }}>
                <h2 style={{ fontSize: 20 }}>{staffDetail.fullName}</h2>
                <p className="muted">
                  {[staffDetail.title, staffDetail.experienceYears ? `${staffDetail.experienceYears} yıl deneyim` : null]
                    .filter(Boolean)
                    .join(' · ')}
                </p>
              </div>
              <button className="icon-btn" onClick={() => setStaffDetail(null)} aria-label="Kapat">
                <Icon name="x" />
              </button>
            </div>
            {staffDetail.bio ? <p style={{ marginBottom: 14, lineHeight: 1.5 }}>{staffDetail.bio}</p> : null}
            {staffDetail.certificates.length > 0 ? (
              <div className="chips" style={{ marginBottom: 14, justifyContent: 'flex-start' }}>
                {staffDetail.certificates.map((c) => (
                  <span key={c} className="chip">
                    <Icon name="award" size={14} /> {c}
                  </span>
                ))}
              </div>
            ) : null}
            {staffDetail.portfolioImages.length > 0 ? (
              <div className="media-grid" style={{ marginBottom: 16 }}>
                {staffDetail.portfolioImages.map((u, i) => (
                  <button
                    key={u + i}
                    className="media-tile"
                    onClick={() =>
                      setViewer({ items: staffDetail.portfolioImages.map((x) => ({ url: mediaUrl(x)!, type: 'image' })), index: i })
                    }
                  >
                    <img
                      src={thumbUrl(u ?? '', 480) ?? mediaUrl(u)}
                      srcSet={imageSrcSet(u)}
                      sizes="(max-width: 480px) 33vw, 160px"
                      alt={`${staffDetail.fullName} – çalışma ${i + 1}`}
                      loading="lazy"
                      decoding="async"
                      width={160}
                      height={160}
                    />
                  </button>
                ))}
              </div>
            ) : null}
            {canBook ? (
              <Button
                className="btn-block"
                onClick={() => {
                  setSheet({ staffId: staffDetail.id });
                  setStaffDetail(null);
                }}
              >
                {staffDetail.fullName.split(' ')[0]} ile randevu iste
              </Button>
            ) : null}
          </div>
        </div>
      ) : null}

      {sheet ? <BookingSheet business={b} initialStaffId={sheet.staffId} initialServiceIds={sheet.serviceIds} onClose={() => setSheet(null)} /> : null}

      {viewer ? (
        <MediaViewer
          items={viewer.items}
          index={viewer.index}
          onClose={() => setViewer(null)}
          onIndex={(i) => setViewer((v) => (v ? { ...v, index: i } : v))}
        />
      ) : null}
    </div>
  );
}
