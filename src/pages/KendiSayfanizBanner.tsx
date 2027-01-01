import './KendiSayfaniz.css';
import { Link } from 'react-router-dom';
import { SIHIRBAZ_TUR_SIRASI, SIHIRBAZ_VERI } from '../core/sihirbazVeri';

export function KendiSayfanizBanner() {
  return (
    <section id="kendi-sayfaniz" className="ks-banner" aria-labelledby="ks-banner-heading">
      <img className="ks-banner-bg" src="/media/tur-kuafor.webp" alt="" loading="lazy" decoding="async" />
      <div className="ks-banner-scrim" aria-hidden="true" />
      <div className="ks-banner-content">
        <div className="ks-avatar-stack" aria-hidden="true">
          {SIHIRBAZ_TUR_SIRASI.map((t) => (
            <img key={t} src={SIHIRBAZ_VERI[t].img} alt="" loading="lazy" decoding="async" />
          ))}
        </div>
        <h2 id="ks-banner-heading" className="ks-banner-title">Müşteriniz sizi böyle görecek</h2>
        <p className="ks-banner-lead">İşletmenizin adını ve hizmetlerini seçin; size özel randevu sayfasını 4 kısa adımda canlı görün.</p>
        <Link to="/kendi-sayfaniz" className="ks-banner-cta">
          <span>Kendi sayfanızı görün</span>
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M5 12h14" />
            <path d="M13 6l6 6-6 6" />
          </svg>
        </Link>
        <p className="ks-banner-foot">Üyelik yok · 30 saniyede hazır</p>
      </div>
    </section>
  );
}
