import { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams, useNavigate, useLocation } from 'react-router-dom';

import { BookingSheet } from '../components/BookingSheet';
import { MediaViewer } from '../components/MediaViewer';
import type { MediaItem } from '../components/MediaViewer';
import { Avatar, Button, EmptyState } from '../components/ui';
import { BusinessSkeleton } from '../components/BusinessSkeleton';
import { ApiError, errorMessage, fallbackToOriginal, imageSrcSet, mediaUrl, thumbUrl } from '../core/api';
import { kindLabel } from '../core/businessKind';
import { DEFAULT_DESCRIPTION, SITE_NAME, useSeo } from '../core/seo';
import { isPackage, partsTotal } from '../core/combo';
import { announcementKindLabel, formatDuration, formatPrice, formatShortDate, hm, SHOW_REVIEWS, tidyAddress } from '../core/types';
import type { Business, BusinessReviews, MediaTag, Staff } from '../core/types';
import { getBusiness, getBusinessReviews } from '../services/publicService';
import { Icon } from '../components/Icon';
import { directionsUrl } from '../core/maps';
import { soonest, useEarliest } from '../core/earliest';

const VIDEO_EXT = /\.(mp4|mov|webm|m4v)(\?|$)/i;

/** Düz adres listesini etiketleriyle birleştirir (etiket alanı yoksa etiketsiz). */
function toMedia(urls: string[], tags: MediaTag[] | undefined, staffId: number | null = null): MediaItem[] {
  const byUrl = new Map((tags ?? []).map((t) => [t.url, t]));
  return urls.map((u) => {
    const t = byUrl.get(u);
    return {
      url: mediaUrl(u)!,
      type: VIDEO_EXT.test(u) ? ('video' as const) : ('image' as const),
      serviceId: t?.serviceId ?? null,
      caption: t?.caption?.trim() || null,
      staffId,
    };
  });
}

const FULL_DAYS = ['Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi', 'Pazar'];

/** Şu an mesai içinde mi (cihaz saatiyle). */
function isOpenNow(b: Business): boolean {
  const now = new Date();
  const day = now.getDay() === 0 ? 7 : now.getDay();
  if (b.closedDays.includes(day)) return false;
  const cur = now.getHours() * 60 + now.getMinutes();
  const toMin = (s: string) => Number(s.slice(0, 2)) * 60 + Number(s.slice(3, 5));
  return cur >= toMin(b.workStartTime) && cur < toMin(b.workEndTime);
}

/** Arama sonucunda görünen kısa açıklama. */
function describe(b: Business): string {
  const bio = (b.bio ?? '').replace(/\s+/g, ' ').trim();
  if (bio) return bio.length > 155 ? `${bio.slice(0, 152).trim()}…` : bio;
  const where = b.address?.trim() ? `${tidyAddress(b.address)} · ` : '';
  return `${where}${b.name}: hizmetler, fiyatlar ve boş saatler. ${DEFAULT_DESCRIPTION}`;
}

/** schema.org türü; türü girilmemiş işletme genel sınıfta kalır. */
const SCHEMA_TYPE = { KUAFOR: 'HairSalon', GUZELLIK: 'BeautySalon', MASAJ_SPA: 'DaySpa', NAIL_ART: 'NailSalon' } as const;

/** Google için işletme bilgisi (schema.org). */
function salonJsonLd(b: Business): object {
  const origin = window.location.origin;
  const abs = (u: string | null | undefined) => (u ? (u.startsWith('http') ? u : origin + u) : undefined);
  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const open = days.filter((_, i) => !b.closedDays.includes(i + 1));
  return {
    '@context': 'https://schema.org',
    '@type': b.category ? SCHEMA_TYPE[b.category] : 'HealthAndBeautyBusiness',
    name: b.name,
    url: `${origin}/b/${b.slug}`,
    description: describe(b),
    image: abs(b.coverImageUrl) ?? abs(b.avatarUrl),
    telephone: b.phoneNumber ?? undefined,
    address: b.address
      ? {
          '@type': 'PostalAddress',
          streetAddress: b.address,
          addressCountry: 'TR',
        }
      : undefined,
    geo:
      b.latitude != null && b.longitude != null
        ? {
            '@type': 'GeoCoordinates',
            latitude: b.latitude,
            longitude: b.longitude,
          }
        : undefined,
    sameAs: b.instagramUrl ? [b.instagramUrl] : undefined,
    openingHoursSpecification: open.length
      ? [
          {
            '@type': 'OpeningHoursSpecification',
            dayOfWeek: open,
            opens: hm(b.workStartTime),
            closes: hm(b.workEndTime) === '24:00' ? '23:59' : hm(b.workEndTime),
          },
        ]
      : undefined,
    makesOffer: b.services.map((sv) => ({
      '@type': 'Offer',
      price: sv.price,
      priceCurrency: 'TRY',
      itemOffered: { '@type': 'Service', name: sv.name },
    })),
    aggregateRating:
      SHOW_REVIEWS && (b.reviewCount ?? 0) > 0 && b.averageRating != null
        ? {
            '@type': 'AggregateRating',
            ratingValue: Number(b.averageRating.toFixed(1)),
            reviewCount: b.reviewCount,
            bestRating: 5,
            worstRating: 1,
          }
        : undefined,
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
  const [error, setError] = useState<{
    notFound: boolean;
    message: string;
  } | null>(null);
  /** Hizmetler sekmesinde telefon filtresi: hepsi / paketler / tekli. */
  const [svcFilter, setSvcFilter] = useState<'all' | 'pkg' | 'single'>('all');
  const [sheet, setSheet] = useState<{
    staffId: number | null;
    serviceIds?: number[];
  } | null>(null);
  const [viewer, setViewer] = useState<{
    items: MediaItem[];
    index: number;
  } | null>(null);
  const [staffDetail, setStaffDetail] = useState<Staff | null>(null);
  const [paramsProcessed, setParamsProcessed] = useState(false);
  const earliest = useEarliest(business, !!business?.bookingOpen);
  const [activeTab, setActiveTab] = useState('hakkinda');
  // Telefonda açıklama 2 satırda kısalır; uzunsa "Devamını okuyun" ile tamamı açılır
  const [bioOpen, setBioOpen] = useState(false);
  const [reviewsData, setReviewsData] = useState<BusinessReviews | null>(null);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [reviewsError, setReviewsError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setBusiness(null);
    setError(null);
    setReviewsData(null);
    setReviewsError(null);
    getBusiness(slug)
      .then((b) => {
        if (!active) return;
        setBusiness(b);
      })
      .catch(
        (e) =>
          active &&
          setError({
            notFound: e instanceof ApiError && e.status === 404,
            message: errorMessage(e),
          }),
      );
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    if (activeTab !== 'yorumlar' || !business || reviewsData || reviewsLoading) return;
    let active = true;
    setReviewsLoading(true);
    setReviewsError(null);
    getBusinessReviews(business.slug)
      .then((data) => {
        if (active) setReviewsData(data);
      })
      .catch((e) => {
        if (active) setReviewsError(errorMessage(e));
      })
      .finally(() => {
        if (active) setReviewsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [activeTab, business, reviewsData, reviewsLoading]);

  // URL parametrelerini işle (s ve p)
  useEffect(() => {
    if (business && !paramsProcessed) {
      const sParam = searchParams.get('s');
      const pParam = searchParams.get('p');
      if (sParam) {
        const serviceIds = sParam
          .split(',')
          .map((id) => Number(id))
          .filter((id) => !isNaN(id));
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

  /** Çalışmalar: işletmenin + personelin yüklediği işler; kişiye ve hizmete göre süzülebilir. */
  const works: MediaItem[] = useMemo(() => {
    if (!business) return [];
    return [
      ...toMedia(business.videos, business.videoItems),
      ...toMedia(business.galleryImages, business.galleryItems),
      ...business.staff.flatMap((st) => toMedia(st.portfolioImages, st.portfolioItems, st.id)),
    ];
  }, [business]);
  const [workFilter, setWorkFilter] = useState<number | 'all'>('all');
  const [workService, setWorkService] = useState<number | 'all'>('all');

  useSeo(
    business
      ? {
          title: `${business.name} · Online randevu`,
          description: describe(business),
          path: `/b/${business.slug}`,
          jsonLd: salonJsonLd(business),
        }
      : {
          title: error?.notFound ? 'İşletme bulunamadı · HadiBakıma' : 'HadiBakıma · Online randevu',
          noindex: !!error,
        },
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
  if (!business) return <BusinessSkeleton />;

  const b = business;
  const mapsUrl = directionsUrl(b.latitude, b.longitude, b.address);
  const canBook = b.bookingOpen && b.services.length > 0 && b.staff.length > 0;
  const serviceOf = (id: number | null | undefined) => (id == null ? undefined : b.services.find((x) => x.id === id));
  const workServices = b.services.filter((sv) => works.some((w) => w.serviceId === sv.id));
  const shownWorks = works.filter((w) => (workFilter === 'all' || w.staffId === workFilter) && (workService === 'all' || w.serviceId === workService));
  /** Karttaki tek satır: başlık, yoksa hizmet adı, yoksa personel adı. */
  const workLabel = (m: MediaItem) => m.caption ?? serviceOf(m.serviceId)?.name ?? (m.staffId != null ? b.staff.find((x) => x.id === m.staffId)?.fullName : undefined);
  const workAlt = (m: MediaItem, i: number) => {
    const l = workLabel(m);
    return l ? `${b.name} – ${l}` : `${b.name} – çalışma ${i + 1}`;
  };
  const first = canBook ? soonest(b.staff.map((st) => earliest[st.id])) : null;
  const packages = b.services.filter(isPackage);
  const singles = b.services.filter((x) => !isPackage(x));

  // Kapak sırası: işletmenin kapak fotoğrafı → ilk çalışma/galeri fotoğrafı → türün hazır görseli
  // (tür girilmemişse ilk türün görseli). Hiç görsel yoksa işletmenin kapak rengi, o da yoksa marka geçişi.
  // İşletme kapak rengi seçtiyse ona saygı: fotoğraf yerine o renk kullanılır.
  // Kapak yalnız işletme seçtiyse; galeriden otomatik alınmaz (yakın çekim iş fotoğrafı kapağı bozuyordu), yoksa türün hazır görseli
  const cover = b.coverImageUrl ?? null;
  const coverImage = cover ?? (b.coverColor ? null : '/media/kapak-varsayilan.webp');
  const coverBg = coverImage ? undefined : b.coverColor ? { background: b.coverColor } : undefined;
  const openNow = isOpenNow(b);
  const todayNo = new Date().getDay() || 7;
  const specialties = b.services.filter((sv) => !!sv.imageUrl);
  const tags = b.services
    .filter((s) => (s.includesServiceIds ?? []).length === 0)
    .slice(0, 5)
    .map((s) => s.name);
  const share = () => {
    const url = window.location.href;
    if (navigator.share) navigator.share({ title: b.name, url }).catch(() => undefined);
    else navigator.clipboard?.writeText(url);
  };
  const hasReviews = SHOW_REVIEWS && (b.reviewCount ?? 0) > 0 && b.averageRating != null;
  const announcements = b.announcements ?? [];
  const openReviewsTab = () => {
    setActiveTab('yorumlar');
    requestAnimationFrame(() => {
      document.getElementById('tab-yorumlar')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };
  const tabs = [
    { id: 'hakkinda', label: 'Hakkında' },
    b.staff.length > 0 ? { id: 'ekip', label: 'Ekibimiz' } : null,
    { id: 'hizmetler', label: 'Hizmetler' },
    works.length > 0 ? { id: 'calismalar', label: 'Çalışmalar' } : null,
    hasReviews ? { id: 'yorumlar', label: 'Değerlendirmeler' } : null,
  ].filter((x): x is { id: string; label: string } => x !== null);

  return (
    <div className={canBook ? 'business has-cta' : 'business'}>
      <div className="biz-cover" style={coverBg}>
        {coverImage ? <img
          src={cover ? (thumbUrl(cover, 960) ?? mediaUrl(cover)) : coverImage}
          srcSet={cover ? imageSrcSet(cover) : undefined}
          onError={cover ? fallbackToOriginal(cover) : undefined}
          sizes="(max-width: 720px) 100vw, 760px"
          alt=""
          decoding="async"
        /> : null}
        {/* Okunabilirlik perdesi: yazı ve kapak düğmeleri her fotoğrafta okunur kalsın */}
        <div className="biz-cover-scrim" aria-hidden="true" />
        {/* Alt kenar dalgası: sayfa zemini rengiyle kapağa kavisli geçiş */}
        <svg className="biz-wave" viewBox="0 0 1000 70" preserveAspectRatio="none" aria-hidden="true">
          <path d="M0 70 L0 40 C 170 72, 340 74, 520 46 C 700 20, 860 14, 1000 38 L1000 70 Z" />
        </svg>
      </div>

      <div className="container narrow biz-body">
        {/* Instagram / paylaş: kapağın altındaki boşlukta, logonun sağında (kapak sade kalsın) */}
        <div className="biz-head-actions">
          {b.instagramUrl ? (
            <a className="cover-btn" href={b.instagramUrl} target="_blank" rel="noreferrer" aria-label="Instagram">
              <Icon name="instagram" size={20} />
            </a>
          ) : null}
          <button className="cover-btn" onClick={share} aria-label="Paylaşın">
            <Icon name="share" size={20} />
          </button>
        </div>
        <div className="biz-head">
          <Avatar src={mediaUrl(b.avatarUrl)} name={b.name} size={104} className="avatar-biz biz-logo" />
          <h1 className="biz-name">{b.name}</h1>
          {kindLabel(b.category, b.audience) ? <p className="biz-kind">{kindLabel(b.category, b.audience)}</p> : null}
          {hasReviews ? (
            <button type="button" className="biz-rating-pill" onClick={openReviewsTab} aria-label={`${b.averageRating!.toFixed(1)} puan, ${b.reviewCount} doğrulanmış değerlendirme`}>
              <span className="biz-rating-star" aria-hidden="true">★</span>
              <strong>{b.averageRating!.toFixed(1).replace('.', ',')}</strong>
              <span className="biz-rating-count">· {b.reviewCount} değerlendirme</span>
            </button>
          ) : null}
          {b.address ? (
            <p className="muted with-icon biz-address">
              <Icon name="mapPin" size={16} />
              {tidyAddress(b.address)}
            </p>
          ) : null}
          {b.bio ? <p className={`bio${bioOpen ? ' is-open' : ''}`}>{b.bio}</p> : null}
          {b.bio && b.bio.length > 80 && !bioOpen ? (
            <button type="button" className="bio-more" onClick={() => setBioOpen(true)}>
              Devamını okuyun
            </button>
          ) : null}
          {tags.length > 0 ? (
            <div className="biz-tags">
              {tags.map((x) => (
                <span key={x} className="biz-tag">
                  {x}
                </span>
              ))}
            </div>
          ) : null}
          <div className="biz-actions">
            {mapsUrl ? (
              <a className="btn btn-secondary biz-action" href={mapsUrl} target="_blank" rel="noreferrer">
                <Icon name="navigation" size={18} /> Yol tarifi
              </a>
            ) : null}
            {b.phoneNumber ? (
              <a className="btn btn-secondary biz-action biz-call" href={`tel:${b.phoneNumber.replace(/\s/g, '')}`}>
                <Icon name="phone" size={18} /> Arayın
              </a>
            ) : null}
          </div>
        </div>

        {announcements.length > 0 ? (
          <section className="biz-announcements" aria-label="İşletme duyuruları">
            {announcements.map((ann) => (
              <article key={ann.id} className={`biz-ann-card kind-${ann.kind.toLowerCase()}`}>
                <div className="biz-ann-top">
                  <span className="biz-ann-badge">{announcementKindLabel(ann.kind)}</span>
                  {ann.expiresAt ? (
                    <span className="biz-ann-date">{formatShortDate(ann.expiresAt)} tarihine kadar</span>
                  ) : null}
                </div>
                <strong className="biz-ann-title">{ann.title}</strong>
                <p className="biz-ann-msg">{ann.message}</p>
              </article>
            ))}
          </section>
        ) : null}


        {specialties.length > 0 ? (
          <section className="section" id="uzmanlik">
            <h2 className="section-title">Uzmanlık alanlarımız</h2>
            <div className="specialty-row">
              {specialties.map((sv) => (
                <button
                  key={sv.id}
                  type="button"
                  className="specialty-card"
                  disabled={!canBook}
                  onClick={() => setSheet({ staffId: null, serviceIds: [sv.id] })}
                  aria-label={canBook ? `${sv.name} için randevu isteyin` : sv.name}
                >
                  <img
                    src={thumbUrl(sv.imageUrl!, 480) ?? mediaUrl(sv.imageUrl)}
                    onError={fallbackToOriginal(sv.imageUrl!)}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    width={160}
                    height={200}
                  />
                  <span className="specialty-info">
                    <strong>{sv.name}</strong>
                    <span>{formatPrice(sv.price)}</span>
                  </span>
                </button>
              ))}
            </div>
          </section>
        ) : null}

        {!b.bookingOpen ? <div className="notice">Şu an online randevu alınamıyor. Randevu için lütfen işletmeyi arayın.</div> : null}

        <div className="biz-tabs" role="tablist" aria-label="İşletme bilgileri">
          {tabs.map((x) => (
            <button
              key={x.id}
              type="button"
              role="tab"
              id={`tab-${x.id}`}
              aria-selected={activeTab === x.id}
              aria-controls={x.id}
              className={activeTab === x.id ? 'biz-tab active' : 'biz-tab'}
              onClick={() => setActiveTab(x.id)}
            >
              {x.label}
            </button>
          ))}
        </div>


        {activeTab === 'ekip' && b.staff.length > 0 ? (
          <section className="section team biz-panel" id="ekip" role="tabpanel" aria-labelledby="tab-ekip">
            <div className="team-head">
              <h2 className="section-title">Ekibimiz</h2>
              {first ? (
                <span className="open-badge">
                  <span className="open-dot" aria-hidden="true" />
                  {first.day} {first.time} müsait
                </span>
              ) : null}
            </div>
            <div className="staff-row">
              {b.staff.map((st) => (
                <button key={st.id} className="staff-card" onClick={() => setStaffDetail(st)}>
                  <span className="staff-card-top">
                    <Avatar src={mediaUrl(st.avatarUrl)} name={st.fullName} size={84} className="staff-photo" />
                  </span>
                  <span className="staff-card-body">
                    <strong>{st.fullName}</strong>
                    <span className="muted">{st.title ?? 'Personel'}</span>
                    {st.experienceYears ? <span className="staff-exp">{st.experienceYears} yıl</span> : null}
                  </span>
                </button>
              ))}
            </div>
          </section>
        ) : null}

        {activeTab === 'hakkinda' ? (
          <section className="section biz-card biz-panel" id="hakkinda" role="tabpanel" aria-labelledby="tab-hakkinda">
            <div className="biz-card-head">
              <h2 className="section-title">Çalışma saatleri</h2>
              <span className={openNow ? 'open-badge' : 'open-badge closed'}>
                <span className="open-dot" aria-hidden="true" />{openNow ? `Açık · Kapanış ${hm(b.workEndTime)}` : 'Şu an kapalı'}</span>
            </div>
            <ul className="hours-list">
              {FULL_DAYS.map((name, k) => {
                const d = k + 1;
                const off = b.closedDays.includes(d);
                const today = d === todayNo;
                return (
                  <li key={d} className={`hours-day${today ? ' today' : ''}${off ? ' off' : ''}`}>
                    <span className="hours-dot" aria-hidden="true" />
                    <span className="hours-name">
                      {name}
                      {today ? <span className="hours-today">Bugün</span> : null}
                    </span>
                    <span className="hours-time">{off ? 'Kapalı' : `${hm(b.workStartTime)} – ${hm(b.workEndTime)}`}</span>
                  </li>
                );
              })}
            </ul>
            {works.length > 0 ? (
              <div className="about-works">
                <div className="biz-card-head">
                  <h3 className="about-works-title">Çalışmalarımız</h3>
                  <button type="button" className="link-btn" onClick={() => setActiveTab('calismalar')}>
                    Tümünü gör →
                  </button>
                </div>
                <div className="about-works-row">
                  {works.slice(0, 4).map((m, i) => (
                    <button key={m.url + i} type="button" className="media-tile" onClick={() => setViewer({ items: works, index: i })}>
                      {m.type === 'video' ? (
                        <>
                          <video muted playsInline preload="metadata" src={m.url} />
                          <span className="play-badge">▶</span>
                        </>
                      ) : (
                        <img src={thumbUrl(m.url, 320) ?? mediaUrl(m.url)} onError={fallbackToOriginal(m.url)} alt={workAlt(m, i)} loading="lazy" decoding="async" />
                      )}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </section>
        ) : null}

        {activeTab === 'calismalar' && works.length > 0 ? (
          <section className="section biz-panel" id="calismalar" role="tabpanel" aria-labelledby="tab-calismalar">
            {workServices.length > 0 ? (
              <div className="work-filter" role="group" aria-label="Hizmete göre">
                {[{ id: 'all' as const, name: 'Tüm işler' }, ...workServices].map((x) => (
                  <button key={x.id} type="button" className={`svc-chip ${workService === x.id ? 'on' : ''}`} aria-pressed={workService === x.id} onClick={() => setWorkService(x.id)}>
                    {x.name}
                  </button>
                ))}
              </div>
            ) : null}
            {b.staff.filter((st) => st.portfolioImages.length > 0).length > 1 || (workServices.length === 0 && b.staff.some((st) => st.portfolioImages.length > 0)) ? (
              <div className="work-filter work-filter-people" role="group" aria-label="Kişiye göre">
                {[{ id: 'all' as const, name: 'Herkes' }, ...b.staff.filter((st) => st.portfolioImages.length > 0).map((st) => ({ id: st.id, name: st.fullName }))].map((x) => (
                  <button key={x.id} type="button" className={`svc-chip ${workFilter === x.id ? 'on' : ''}`} aria-pressed={workFilter === x.id} onClick={() => setWorkFilter(x.id)}>
                    {x.name}
                  </button>
                ))}
              </div>
            ) : null}
            {shownWorks.length === 0 ? <p className="muted work-empty">Bu seçimde henüz paylaşılan iş yok.</p> : null}
            <div className="media-grid">
              {shownWorks.map((m, i) => (
                <button key={m.url + i} className="media-tile" onClick={() => setViewer({ items: shownWorks, index: i })}>
                  {m.type === 'video' ? (
                    <>
                      <video muted playsInline preload="metadata" src={m.url} />
                      <span className="play-badge">▶</span>
                    </>
                  ) : (
                    <img
                      src={thumbUrl(m.url, 480) ?? mediaUrl(m.url)}
                      srcSet={imageSrcSet(m.url)}
                      onError={fallbackToOriginal(m.url)}
                      sizes="(max-width: 480px) 33vw, 160px"
                      alt={workAlt(m, i)}
                      loading="lazy"
                      decoding="async"
                    />
                  )}
                  {workLabel(m) ? <span className="work-cap">{workLabel(m)}</span> : null}
                </button>
              ))}
            </div>
          </section>
        ) : null}

        {activeTab === 'hizmetler' ? (
          <section className="section biz-panel" id="hizmetler" role="tabpanel" aria-labelledby="tab-hizmetler">
            <h2 className="section-title">Hizmetler</h2>
            {b.services.length === 0 ? (
              <p className="muted">Hizmet listesi henüz eklenmemiş.</p>
            ) : (
              <>
                {packages.length > 0 && singles.length > 0 ? (
                  <div className="svc-filter" role="group" aria-label="Hizmet filtresi">
                    {(
                      [
                        ['all', 'Tümü'],
                        ['pkg', `Paketler (${packages.length})`],
                        ['single', `Tekli (${singles.length})`],
                      ] as const
                    ).map(([k, label]) => (
                      <button key={k} type="button" className={`svc-chip ${svcFilter === k ? 'on' : ''} ${k === 'pkg' ? 'pkg' : ''}`} aria-pressed={svcFilter === k} onClick={() => setSvcFilter(k)}>
                        {label}
                      </button>
                    ))}
                  </div>
                ) : null}
                {packages.length > 0 ? (
                  <div className={`svc-block ${svcFilter === 'single' ? 'svc-hide-phone' : ''}`}>
                    <div className="svc-block-head">
                      <h3 className="service-group-title">
                        Avantajlı paketler <span className="svc-count">{packages.length} Paket</span>
                      </h3>
                      {canBook ? <span className="muted small">Tıklayıp randevu al</span> : null}
                    </div>
                    <div className="pkg-grid">
                      {packages.map((p) => {
                        const ayri = partsTotal(b.services, p.includesServiceIds ?? []).price;
                        const kar = ayri - p.price;
                        const icerik = (p.includesServiceIds ?? []).map((id) => b.services.find((x) => x.id === id)?.name).filter(Boolean).join(' + ');
                        const body = (
                          <>
                            <span className="pkg-top">
                              <strong className="pkg-name">{p.name}</strong>
                              {kar > 0 ? <span className="pkg-save">{formatPrice(kar)} kâr</span> : null}
                            </span>
                            {icerik ? <span className="pkg-parts">{icerik}</span> : null}
                            <span className="pkg-dur muted small">{formatDuration(p.durationMinutes) ? `⏱ ${formatDuration(p.durationMinutes)}` : ''}</span>
                            <span className="pkg-price">
                              {kar > 0 ? <s>{formatPrice(ayri)}</s> : null}
                              <strong>{formatPrice(p.price)}</strong>
                              {canBook ? <span className="pkg-arrow" aria-hidden="true">→</span> : null}
                            </span>
                          </>
                        );
                        return canBook ? (
                          <button key={p.id} type="button" className="pkg-card" onClick={() => setSheet({ staffId: null, serviceIds: [p.id] })} aria-label={`${p.name} için randevu al`}>
                            {body}
                          </button>
                        ) : (
                          <div key={p.id} className="pkg-card">{body}</div>
                        );
                      })}
                    </div>
                  </div>
                ) : null}
                {singles.length > 0 ? (
                  <div className={`svc-block ${svcFilter === 'pkg' ? 'svc-hide-phone' : ''}`}>
                    <div className="svc-block-head">
                      <h3 className="service-group-title">Tekli hizmetler</h3>
                      <span className="muted small">{singles.length} hizmet</span>
                    </div>
                    <div className="service-list">
                      {singles.map((sv) => {
                        const inner = (
                          <>
                            <div>
                              <strong>{sv.name}</strong>
                              {sv.description ? <p className="muted small">{sv.description}</p> : null}
                              {formatDuration(sv.durationMinutes) ? <p className="muted small">⏱ {formatDuration(sv.durationMinutes)}</p> : null}
                            </div>
                            <span className="service-amount">
                              <strong>{formatPrice(sv.price)}</strong>
                              {canBook ? <span className="svc-pick">Seç →</span> : null}
                            </span>
                          </>
                        );
                        return canBook ? (
                          <button key={sv.id} type="button" className="service-row service-row-btn" onClick={() => setSheet({ staffId: null, serviceIds: [sv.id] })} aria-label={`${sv.name} için randevu al`}>
                            {inner}
                          </button>
                        ) : (
                          <div key={sv.id} className="service-row">{inner}</div>
                        );
                      })}
                    </div>
                  </div>
                ) : null}
              </>
            )}
          </section>
        ) : null}

        {activeTab === 'yorumlar' && hasReviews ? (
          <section className="section biz-panel" id="yorumlar" role="tabpanel" aria-labelledby="tab-yorumlar">
            <div className="biz-card biz-rev-summary">
              <div className="biz-rev-score">
                <strong>{(reviewsData?.averageRating ?? b.averageRating)!.toFixed(1).replace('.', ',')}</strong>
                <div className="biz-rev-stars" aria-hidden="true">
                  {[1, 2, 3, 4, 5].map((n) => (
                    <span key={n} className={n <= Math.round((reviewsData?.averageRating ?? b.averageRating) ?? 0) ? 'on' : ''}>★</span>
                  ))}
                </div>
                <span className="muted small">{reviewsData?.reviewCount ?? b.reviewCount} doğrulanmış değerlendirme</span>
              </div>
              {reviewsData ? (
                <div className="biz-rev-bars" aria-label="Yıldız dağılımı">
                  {[5, 4, 3, 2, 1].map((star) => {
                    const count = reviewsData.distribution[star - 1] ?? 0;
                    const pct = reviewsData.reviewCount > 0 ? Math.round((count / reviewsData.reviewCount) * 100) : 0;
                    return (
                      <div key={star} className="biz-rev-bar-row">
                        <span className="biz-rev-bar-lbl">{star} ★</span>
                        <span className="biz-rev-bar-track"><span className="biz-rev-bar-fill" style={{ width: `${pct}%` }} /></span>
                        <span className="biz-rev-bar-cnt">{count}</span>
                      </div>
                    );
                  })}
                </div>
              ) : null}
            </div>

            {reviewsLoading ? (
              <p className="muted biz-rev-state">Değerlendirmeler yükleniyor…</p>
            ) : reviewsError ? (
              <p className="muted biz-rev-state">{reviewsError}</p>
            ) : reviewsData && reviewsData.reviews.length > 0 ? (
              <div className="biz-rev-list">
                {reviewsData.reviews.map((rev) => (
                  <article key={rev.id} className="biz-rev-card">
                    <div className="biz-rev-card-top">
                      <div>
                        <strong className="biz-rev-author">{rev.customerDisplayName}</strong>
                        <span className="biz-rev-meta">
                          {[rev.serviceSummary, rev.staffName, formatShortDate(rev.createdAt)].filter(Boolean).join(' · ')}
                        </span>
                      </div>
                      <div className="biz-rev-stars biz-rev-stars-sm" aria-label={`5 üzerinden ${rev.rating} yıldız`}>
                        {[1, 2, 3, 4, 5].map((n) => (
                          <span key={n} className={n <= rev.rating ? 'on' : ''}>★</span>
                        ))}
                      </div>
                    </div>
                    {rev.comment ? <p className="biz-rev-comment">{rev.comment}</p> : null}
                    {rev.ownerReply ? (
                      <div className="biz-rev-reply">
                        <span className="biz-rev-reply-label">{b.name} yanıtı</span>
                        <p>{rev.ownerReply}</p>
                      </div>
                    ) : null}
                  </article>
                ))}
              </div>
            ) : null}
          </section>
        ) : null}

        <p className="powered">{SITE_NAME} ile online randevu</p>
      </div>

      {/* Mobilde altta sabit buton */}
      {/* Pencere açıkken arkadaki sabit düğme gizlenir */}
      {canBook && !sheet ? (
        <div className="cta-bar">
          <div className="container narrow">
            <Button className="btn-block btn-lg btn-cta" onClick={() => setSheet({ staffId: null })}>
              <span className="cta-text">
                <span>Randevu isteyin</span>
                {first ? (
                  <span className="cta-sub">
                    <span className="open-dot" aria-hidden="true" />
                    En erken: {first.day} {first.time}
                  </span>
                ) : null}
              </span>
              <span className="cta-arrow" aria-hidden="true">→</span>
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
                  {[staffDetail.title, staffDetail.experienceYears ? `${staffDetail.experienceYears} yıl deneyim` : null].filter(Boolean).join(' · ')}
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
                {toMedia(staffDetail.portfolioImages, staffDetail.portfolioItems, staffDetail.id).map((m, i, all) => (
                  <button key={m.url + i} className="media-tile" onClick={() => setViewer({ items: all, index: i })}>
                    {m.type === 'video' ? (
                      <>
                        <video muted playsInline preload="metadata" src={m.url} />
                        <span className="play-badge">▶</span>
                      </>
                    ) : (
                      <img
                        src={thumbUrl(m.url, 480) ?? m.url}
                        srcSet={imageSrcSet(m.url)}
                        onError={fallbackToOriginal(m.url)}
                        sizes="(max-width: 480px) 33vw, 160px"
                        alt={workAlt(m, i)}
                        loading="lazy"
                        decoding="async"
                        width={160}
                        height={160}
                      />
                    )}
                    {m.caption ?? serviceOf(m.serviceId)?.name ? <span className="work-cap">{m.caption ?? serviceOf(m.serviceId)?.name}</span> : null}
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
                {staffDetail.fullName.split(' ')[0]} ile randevu isteyin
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
          footer={(m) => {
            const sv = serviceOf(m.serviceId);
            const who = m.staffId != null ? b.staff.find((x) => x.id === m.staffId)?.fullName : undefined;
            if (!sv && !m.caption && !who) return null;
            return (
              <div className="work-info">
                <div className="work-info-text">
                  {m.caption ? <p className="work-info-title">{m.caption}</p> : null}
                  <p className="work-info-meta">
                    {[sv ? `${sv.name} · ${formatPrice(sv.price)}` : null, who].filter(Boolean).join(' · ')}
                  </p>
                </div>
                {sv && canBook ? (
                  <button
                    type="button"
                    className="work-info-cta"
                    onClick={() => {
                      setViewer(null);
                      setStaffDetail(null);
                      setSheet({ staffId: m.staffId ?? null, serviceIds: [sv.id] });
                    }}
                  >
                    Bu hizmete randevu al
                  </button>
                ) : null}
              </div>
            );
          }}
        />
      ) : null}
    </div>
  );
}
