import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useSeo, SITE_NAME } from '../core/seo';
import { startPageMotion, prefersReducedMotion } from '../core/motion';
import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import './LandingHero.css';
import './LandingPage.css';
import './AnaAkis.css';

import { CTA_HREF, CTA_TEXT } from '../core/cta';
import { HeroMedia } from './HeroMedia';
import { QrKod } from '../components/QrKod';
import { TekTelefon } from './TekTelefon';
import { LandingTelefon } from './LandingTelefon';

const FAQ = [
  { q: 'Müşterim uygulama indirmek zorunda mı?', a: 'Hayır. QR kodu okutması ya da linke dokunması yeter.' },
  { q: 'Mevcut müşterilerimi aktarabilir miyim?', a: 'Elle randevu ekleyebilirsiniz; müşteri listesi geldikçe kendi oluşur.' },
  { q: 'İnternetim kesilirse?', a: 'Randevular sunucuda. Telefonunuz bağlanınca liste güncellenir.' },
  { q: 'Deneme bitince ne oluyor?', a: 'Vitrininiz açık kalır, yeni randevu alınamaz. Eski randevularınızı görmeye devam edersiniz.' },
  { q: 'Taahhüt var mı?', a: 'Yok. İstediğiniz zaman bırakabilirsiniz.' },
];

// Geniş ekranda yapışkan telefonlu sahne; telefonda ve tablette ayrı sayfa düzeni (LandingTelefon).
const GENIS = '(min-width: 1024px)';
function genisDinle(degisti: () => void) {
  const mq = window.matchMedia(GENIS);
  mq.addEventListener('change', degisti);
  return () => mq.removeEventListener('change', degisti);
}

export function LandingPage() {
  const genis = useSyncExternalStore(genisDinle, () => window.matchMedia(GENIS).matches);
  const pageRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => (pageRef.current ? startPageMotion(pageRef.current) : undefined), [genis]);

  // "/#nasil", "/#fiyat" gibi gelinince (başka sayfadan da) o bölüme kaydır.
  // key: aynı #bölüme tekrar dokunulduğunda da (adres değişmese bile) yeniden kaydırır.
  // Kaydırdıktan sonra #bölüm adresten silinir: sayfa yenilenince (F5) o bölüme değil en başa açılsın.
  const { hash, key } = useLocation();
  const navigate = useNavigate();
  useEffect(() => {
    if (!hash) return;
    document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
    navigate({ hash: '' }, { replace: true, preventScrollReset: true });
  }, [hash, key, navigate]);

  useSeo({
    title: `${SITE_NAME} — Kuaför, güzellik salonu ve spa için online randevu`,
    description: "Müşteriniz QR kodunu okutup uygulama indirmeden randevu alsın. Siz telefonunuzdan onaylayın. Kuaför, güzellik salonu, masaj ve spa için.",
    path: '/',
    jsonLd: {
      '@context': 'https://schema.org',
      '@graph': [
        {
          '@type': 'Organization',
          '@id': `${window.location.origin}/#org`,
          name: SITE_NAME,
          url: `${window.location.origin}/`,
          logo: `${window.location.origin}/icons/icon-512.png`,
        },
        {
          '@type': 'WebSite',
          name: SITE_NAME,
          url: `${window.location.origin}/`,
          inLanguage: 'tr-TR',
          publisher: { '@id': `${window.location.origin}/#org` },
        },
        {
          '@type': 'SoftwareApplication',
          name: `${SITE_NAME} İşletme`,
          applicationCategory: 'BusinessApplication',
          operatingSystem: 'Android',
          description: 'Kuaför, güzellik salonu, masaj ve spa işletmeleri için randevu, personel ve işletme profili yönetimi.',
          url: `${window.location.origin}/`,
          publisher: { '@id': `${window.location.origin}/#org` },
        },
        {
          '@type': 'FAQPage',
          mainEntity: FAQ.map((x) => ({
            '@type': 'Question',
            name: x.q,
            acceptedAnswer: { '@type': 'Answer', text: x.a },
          })),
        },
      ],
    }
  });

  if (!genis) {
    return (
      <div className="lp" ref={pageRef} key="telefon">
        <LandingTelefon faq={FAQ} />
      </div>
    );
  }

  return (
    <div className="lp ak" ref={pageRef} key="genis">
      <header className="ak-sec-hero" id="hero" aria-labelledby="hero-heading">
        <HeroMedia />
        <div className="ak-hero-scrim" aria-hidden="true" />
        <div className="ak-container ak-hero-grid">
          <div className="ak-hero-copy">
            <h1 id="hero-heading" className="ak-hero-title">
              <span>Siz müşterinize</span>
              <span>odaklanın</span>
              <span className="ak-accent-line">randevular bizim işimiz</span>
            </h1>
            <p className="ak-hero-lead">Müşteriniz QR'ı okutur, uygulama indirmeden randevu ister. Siz tek dokunuşla onaylarsınız.</p>
            <div className="ak-hero-actions">
              <a className="ak-btn-primary" href={CTA_HREF} target="_blank" rel="noopener" data-cta="hero">{CTA_TEXT}</a>
              <Link to="/#nasil" className="ak-hero-secondary-link">
                <span>Nasıl çalışır</span>
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                  <path d="M8 3v10m0 0l-4-4m4 4l4-4" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
            </div>
            <p className="ak-hero-customer-entry">
              <span>Randevu almaya mı geldiniz?</span>
              <Link to="/ara" className="ak-hero-customer-link">Randevu alın</Link>
            </p>
          </div>
          <aside className="ak-hero-qr-aside" aria-hidden="true">
            <div className="ak-qr-card">
              <div className="ak-qr-slot"><QrKod /></div>
              <p className="ak-qr-caption">Randevu için okutun</p>
            </div>
          </aside>
        </div>
      </header>

      <TekTelefon />

      <section id="kurulum" className="ak-sec-setup" aria-labelledby="setup-heading">
        <div className="ak-setup-media" aria-hidden="true">
          <img src="/media/tur-spa.webp" alt="" loading="lazy" />
        </div>
        <div className="ak-setup-scrim" aria-hidden="true" />
        <div className="ak-container">
          <div className="ak-setup-content" data-reveal>
            <h2 id="setup-heading" className="ak-section-heading">Kurulumu biz yapıyoruz</h2>
            <ul className="ak-setup-steps">
              <li>Hizmetlerinizi ve fotoğraflarınızı WhatsApp'tan gönderin</li>
              <li>Sayfanızı hazırlayalım</li>
              <li>QR'ınızı asın, linkinizi paylaşın</li>
            </ul>
            <div className="ak-setup-action">
              <a className="ak-btn-primary" href={CTA_HREF} target="_blank" rel="noopener" data-cta="kurulum">{CTA_TEXT}</a>
            </div>
          </div>
        </div>
      </section>

      <section id="fiyat" className="ak-sec-pricing" aria-labelledby="pricing-heading">
        <div className="ak-container">
          <div className="ak-pricing-header" data-reveal>
            <h2 id="pricing-heading" className="ak-section-heading">Size uygun paketi seçin</h2>
            <p className="ak-pricing-note">İlk ay ücretsiz. Taahhüt yok. Fiyatlara KDV dahildir.</p>
          </div>
          <div className="ak-pricing-rows">
            <div className="ak-pricing-row" data-reveal>
              <h3 className="ak-plan-name">Başlangıç</h3>
              <p className="ak-plan-scope">2 personele kadar</p>
              <p className="ak-plan-price">999 ₺<span className="ak-plan-period">/ ay</span></p>
            </div>
            <div className="ak-pricing-row" data-reveal>
              <h3 className="ak-plan-name">Pro</h3>
              <p className="ak-plan-scope">Sınırsız personel, istatistik, sesle randevu, otomatik WhatsApp onay ve hatırlatma (yakında)</p>
              <p className="ak-plan-price">1.499 ₺<span className="ak-plan-period">/ ay</span></p>
            </div>
          </div>
          <div className="ak-shared-features" data-reveal>
            <h3 className="ak-shared-title">İki pakette de</h3>
            <ul className="ak-shared-list">
              <li>Sınırsız randevu</li>
              <li>QR ve randevu sayfası</li>
              <li>İstekler ve takvim</li>
              <li>Mola ve mesai</li>
              <li>Portföyde video</li>
            </ul>
          </div>
        </div>
      </section>

      <section id="iletisim" className="ak-sec-closing" aria-labelledby="closing-heading">
        <div className="ak-container">
          <div className="ak-closing-grid">
            <div className="ak-closing-cta-block" data-reveal>
              <h2 id="closing-heading" className="ak-section-heading">İlk ay bizden</h2>
              <a className="ak-btn-primary" href={CTA_HREF} target="_blank" rel="noopener" data-cta="kapanis">{CTA_TEXT}</a>
            </div>
            <div className="ak-faq-list" data-reveal>
              {FAQ.map((item, idx) => (
                <details key={idx} name="sss" className="ak-faq-item">
                  <summary>
                    <span>{item.q}</span>
                    <span className="ak-faq-icon" aria-hidden="true" />
                  </summary>
                  <p className="ak-faq-answer">{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
