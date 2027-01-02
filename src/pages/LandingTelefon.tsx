import { Link } from 'react-router-dom';
import { CTA_HREF, CTA_TEXT } from '../core/cta';
import { legal } from '../core/legal';
import { FeatureGrid } from './FeatureGrid';
import { UygulamaTuru } from './UygulamaTuru';
import { FiyatBolumu } from './FiyatBolumu';
import { KendiSayfanizBanner } from './KendiSayfanizBanner';
import { PhoneTabs, type PhoneTabScreen } from './PhoneTabs';
import './LandingPricing.css';
import './LandingSon.css';
import { GuvenSatiri, SoruSor } from './SoruSor';

const CUSTOMER_SCREENS: PhoneTabScreen[] = [
  { label: 'Hakkında', img: '/media/app/vitrin-ust.webp', width: 780, height: 1688, alt: 'Müşterinin gördüğü işletme sayfası: Hakkında bölümü' },
  { label: 'Ekibimiz', img: '/media/app/vitrin-ekip.webp', width: 780, height: 1688, alt: 'Müşterinin gördüğü işletme sayfası: Ekibimiz bölümü' },
  { label: 'Hizmetler', img: '/media/app/vitrin-hizmetler.webp', width: 780, height: 1688, alt: 'Müşterinin gördüğü işletme sayfası: Hizmetler bölümü' },
  { label: 'Çalışmalar', img: '/media/app/vitrin-calismalar.webp', width: 780, height: 1688, alt: 'Müşterinin gördüğü işletme sayfası: Çalışmalar bölümü' },
];

const BUSINESS_SCREENS: PhoneTabScreen[] = [
  { label: 'Bugün', img: '/media/app/bugun.webp', width: 432, height: 960, alt: 'İşletme uygulamasının Bugün ekranı' },
  { label: 'İstekler', img: '/media/app/istekler.webp', width: 432, height: 960, alt: 'İşletme uygulamasının İstekler ekranı' },
  { label: 'Takvim', img: '/media/app/takvim.webp', width: 432, height: 960, alt: 'İşletme uygulamasının Takvim ekranı' },
  { label: 'İstatistik', img: '/media/app/istatistik.webp', width: 432, height: 960, alt: 'İşletme uygulamasının İstatistik ekranı' },
];

/** Satış sayfasının telefon ve tablet hali (<1024px). Bilgisayar hali LandingPage.tsx içinde. */
export function LandingTelefon({ faq }: { faq: { q: string; a: string }[] }) {
  return (
    <>
      {/* ===== HERO ===== */}
      <header className="lp-hero" id="hero">
        <div className="lp-hero-inner">
          <div className="lp-hero-copy">
            <h1 className="lp-hero-title">
              <span className="lp-hero-title-line">Siz müşterinize</span>
              <span className="lp-hero-title-line">odaklanın</span>
              <span className="lp-hero-title-line lp-hero-title-accent">randevular bizim işimiz</span>
            </h1>
            <p className="lp-hero-subtext">
              Müşteriniz QR'ı okutur, uygulama indirmeden 30 saniyede randevu ister. Siz tek dokunuşla onaylarsınız.
            </p>
            <div className="lp-hero-actions">
              <a className="lp-btn-pill lp-cta" href={CTA_HREF} target="_blank" rel="noopener" data-cta="hero">
                {CTA_TEXT}
              </a>
              <Link to="/#nasil" className="lp-btn-link">
                <span>Nasıl çalışır</span>
                <span className="lp-btn-link-arrow" aria-hidden="true">↓</span>
              </Link>
            </div>
            <GuvenSatiri />
          </div>
        </div>
      </header>

      {/* ===== 1.5 KENDİ SAYFANIZI GÖRÜN YÖNLENDİRME (Neon 3) ===== */}
      <KendiSayfanizBanner />

      {/* ===== 2. NASIL ÇALIŞIR: İKİ TARAF TEK SİSTEM (lp-sec-dual) ===== */}
      <section id="nasil" className="lp-sec lp-night lp-sec-dual">
        <div className="lp-in">
          <div className="lp-dual-head" data-reveal>
            <h2 className="lp-h2">İki&nbsp;taraf tek&nbsp;sistem</h2>
            <p className="lp-dual-lead">
              Müşteriniz kendi telefonundan randevu ister, siz kendi telefonunuzdan yönetirsiniz. İki ekran aynı anda
              güncellenir.
            </p>
          </div>
          <div className="lp-dual-grid">
            <article className="lp-dual-col" data-reveal>
              <span className="lp-dual-index">Müşteri tarafı</span>
              <h3>Müşteriniz bunu görür</h3>
              <p>Uygulama yok, üyelik yok. İşletmenizin sayfası açılır, hizmeti ve saati seçer.</p>
              <div className="lp-dual-stage">
                <PhoneTabs screens={CUSTOMER_SCREENS} groupLabel="İşletme sayfası sekmeleri" />
              </div>
            </article>
            <article className="lp-dual-col" data-reveal>
              <span className="lp-dual-index">İşletme tarafı</span>
              <h3>Siz bunu görürsünüz</h3>
              <p>Gelen istek, günün akışı, sıradaki müşteri. Hepsi tek ekranda.</p>
              <div className="lp-dual-stage">
                <PhoneTabs screens={BUSINESS_SCREENS} groupLabel="Uygulama ekranları" startDelayMs={1750} />
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ===== 4. ÖZELLİKLER (FeatureGrid) ===== */}
      <FeatureGrid />

      {/* ===== 4.5 SEKMELİ CANLI UYGULAMA TURU (Öneri 2) ===== */}
      <UygulamaTuru />

      {/* ===== 5. FİYAT (Öneri 4 Bento — bilgisayarla ortak) ===== */}
      <div className="ak">
        <FiyatBolumu />
      </div>

      {/* ===== 7. SIK SORULAN SORULAR (lp-sec-faq) ===== */}
      <section id="sss" className="lp-sec lp-night lp-sec-faq">
        <div className="lp-in" data-reveal>
          <h2 className="lp-h2">Sık sorulan sorular</h2>
        </div>
        <div className="lp-in" data-reveal>
          <div className="lp-faq-columns">
            <div className="lp-faq-col">
              {faq.slice(0, 3).map((item, idx) => (
                <details key={idx} name="sss" className="lp-faq-item">
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
            <div className="lp-faq-col">
              {faq.slice(3).map((item, idx) => (
                <details key={idx + 3} name="sss" className="lp-faq-item">
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
          <SoruSor metin="Başka bir sorunuz mu var?" yer="sss-soru" />
        </div>
      </section>

      {/* ===== 8. BÜYÜK SON ÇAĞRI (lp-sec-cta) ===== */}
      <section id="iletisim" className="lp-sec lp-deep lp-sec-cta">
        <img className="lp-cta-bg" src="/media/tur-guzellik.webp" alt="" loading="lazy" decoding="async" />
        <div className="lp-cta-scrim" aria-hidden="true" />
        <div className="lp-in" data-reveal>
          <h2 className="lp-h2">İlk ay bizden</h2>
          <p className="lp-cta-sub">Bugün kurun, QR'ınızı asın, randevular gelmeye başlasın.</p>
          <div className="lp-cta-actions">
            <a className="lp-btn-pill lp-cta" href={CTA_HREF} target="_blank" rel="noopener" data-cta="kapanis">
              {CTA_TEXT}
            </a>
            <a
              className="lp-cta-secondary"
              href={`mailto:${legal.email}?subject=${encodeURIComponent('HadiBakıma tanıtım isteği')}&body=${encodeURIComponent('Merhaba,\n\nİşletme adı:\nİşletme türü (kuaför / güzellik / masaj ve spa):\nŞehir:\nTelefon:\n\nHadiBakıma\'yı görmek istiyorum.')}`}
            >
              Tanıtım isteyin
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
