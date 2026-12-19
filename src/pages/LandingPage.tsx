import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { PhoneShot } from '../components/PhoneShot';
import { PhoneTabs, type PhoneTabScreen } from './PhoneTabs';
import { useSeo, SITE_NAME } from '../core/seo';
import { startPageMotion, prefersReducedMotion } from '../core/motion';
import { useEffect, useLayoutEffect, useRef } from 'react';
import './LandingHero.css';
import './LandingPage.css';
import './LandingPricing.css';
import './PriceCompare.css';
import './LandingSon.css';

import { CTA_HREF, CTA_TEXT } from '../core/cta';
import { legal } from '../core/legal';
import { ManageShowcase } from './ManageShowcase';
import { FlowSteps } from './FlowSteps';
import { HeroMedia } from './HeroMedia';
import { HeroDemo } from './HeroDemo';

const FAQ = [
  { q: 'Mevcut müşterilerimi aktarabilir miyim?', a: 'Elle randevu ekleyebilirsiniz; müşteri listesi geldikçe kendi oluşur.' },
  { q: 'İnternetim kesilirse?', a: 'Randevular sunucuda. Telefonun bağlanınca liste güncellenir.' },
  { q: 'Deneme bitince ne oluyor?', a: 'Vitrininiz açık kalır, yeni randevu alınamaz. Eski randevularınızı görmeye devam edersiniz.' },
  { q: 'Taahhüt var mı?', a: 'Yok. İstediğiniz zaman bırakabilirsiniz.' },
  { q: 'Müşterim uygulama indirmek zorunda mı?', a: 'Hayır. QR kodu okutması ya da linke dokunması yeter.' },
];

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

type CompareValue = string | boolean;

const COMPARE_ROWS: Array<{ label: string; soon?: boolean; basic: CompareValue; pro: CompareValue }> = [
  { label: 'Personel', basic: '2 kişiye kadar', pro: 'Sınırsız' },
  { label: 'Randevu', basic: 'Sınırsız', pro: 'Sınırsız' },
  { label: 'QR ve randevu sayfası', basic: true, pro: true },
  { label: 'İstekler ve takvim', basic: true, pro: true },
  { label: 'Mola ve mesai', basic: true, pro: true },
  { label: 'İstatistik', basic: false, pro: true },
  { label: 'Portföyde video', basic: false, pro: true },
  { label: 'Sesle randevu', basic: false, pro: true },
  { label: 'Otomatik WhatsApp onay ve hatırlatma', soon: true, basic: false, pro: true },
];

function CompareCell({ value }: { value: CompareValue }) {
  if (value === true) {
    return (
      <>
        <Icon name="check" size={18} />
        <span className="sr-only">var</span>
      </>
    );
  }
  if (value === false) {
    return (
      <>
        <span className="lp-compare-no" aria-hidden="true">–</span>
        <span className="sr-only">yok</span>
      </>
    );
  }
  return <>{value}</>;
}

export function LandingPage() {
  const pageRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => (pageRef.current ? startPageMotion(pageRef.current) : undefined), []);

  // Üst menüden "/#nasil", "/#yonetim" gibi gelinince (başka sayfadan da) o bölüme kaydır.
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
          url: CTA_HREF,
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

  return (
    <div className="lp" ref={pageRef}>
      {/* ===== HERO ===== */}
      <header className="lp-hero" id="hero">
        <HeroMedia />
        <div className="lp-hero-scrim" aria-hidden="true" />
        <div className="lp-hero-inner">
          <div className="lp-hero-copy">
            <h1 className="lp-hero-title">
              <span className="lp-hero-title-line">Siz müşterinize</span>
              <span className="lp-hero-title-line">odaklanın</span>
              <span className="lp-hero-title-line lp-hero-title-accent">randevular bizden</span>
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
            <p className="lp-hero-note">Taahhüt yok · Beğenmezseniz hiçbir şey ödemezsiniz</p>
            <ul className="lp-hero-facts" aria-label="Temel özellikler">
              <li className="lp-hero-fact">0 indirme</li>
              <li className="lp-hero-fact">30 saniyede randevu</li>
            </ul>
          </div>
          <div className="lp-hero-stage">
            <HeroDemo />
          </div>
        </div>
        <div className="lp-hero-bottom-fade" aria-hidden="true" />
      </header>

      {/* ===== 2. İKİ TARAF TEK SİSTEM (lp-sec-dual) ===== */}
      <section className="lp-sec lp-night lp-sec-dual">
        <div className="lp-in">
          <div className="lp-dual-head" data-reveal>
            <h2 className="lp-h2">İki&nbsp;taraf tek&nbsp;sistem</h2>
            <p className="lp-dual-lead">
              Müşteriniz telefonundan randevu ister, siz kendi telefonunuzdan onaylarsınız. Arada uygulama indirmek,
              hesap açmak yok.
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

      {/* ===== 3. NASIL ÇALIŞIR (lp-sec-how) ===== */}
      <section id="nasil" className="lp-sec lp-night lp-sec-how">
        <div className="lp-in" data-reveal>
          <FlowSteps />
        </div>
        <div className="lp-in" data-reveal>
          <div className="lp-compare-strip">
            <div className="lp-compare-row lp-compare-row--other">
              <p className="lp-compare-label">Çoğu randevu uygulaması: indir, hesap aç, doğrula, sonra saat seç</p>
              <span className="lp-compare-count">— 4 adım</span>
            </div>
            <div className="lp-compare-row lp-compare-row--hb">
              <p className="lp-compare-label"><span className="lp-compare-brand">{SITE_NAME}</span>: QR'ı okut, saati seç ve adını yaz</p>
              <span className="lp-compare-count">— 2 adım</span>
            </div>
          </div>
        </div>
      </section>

      {/* ===== 4. UYGULAMA TURU (lp-sec-tour) ===== */}
      <section id="yonetim" className="lp-sec lp-deep lp-sec-tour">
        <div className="lp-in" data-reveal>
          <ManageShowcase head={<><p className="lp-eyebrow">Uygulama turu</p><h2 className="lp-h2">Salonunuzun tamamı cebinizde</h2></>} />
        </div>
      </section>

      {/* ===== 5. SESLE RANDEVU (lp-sec-voice) ===== */}
      <section id="sesle" className="lp-sec lp-night lp-sec-voice">
        <div className="lp-in" data-reveal>
          <div className="lp-voice-grid">
            <div className="lp-voice-text">
              <p className="lp-eyebrow">Sesle randevu</p>
              <h2 className="lp-h2">Söyleyin <br />randevu yazılsın</h2>
              <p className="lp-voice-intro">Eliniz işteyken telefona bir dokunuş yeter:</p>
              <blockquote className="lp-voice-quote">“Yarın saat 3’te Ahmet Yılmaz, saç sakal.”</blockquote>
              <p className="lp-voice-body">Telefonunuzun ses tanıması söylediğinizi yazıya döker; gün, saat, hizmet ve müşteri kendiliğinden dolar. Siz yalnızca onaylarsınız.</p>
              <ul className="lp-voice-list">
                <li>
                  <Icon name="check" size={16} />
                  <span>Gün ve saati anlar</span>
                </li>
                <li>
                  <Icon name="check" size={16} />
                  <span>Hizmeti ve personeli seçer</span>
                </li>
                <li>
                  <Icon name="check" size={16} />
                  <span>Müşteri adını ve telefonunu yazar</span>
                </li>
              </ul>
            </div>
            <div className="lp-voice-shot">
              <PhoneShot
                src="/media/app/sesle.webp"
                alt="İşletme uygulamasında Sesle randevu penceresi: örnek cümleler ve dinleme düğmesi"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ===== 6. FİYAT (lp-sec-pricing) ===== */}
      <section id="fiyat" className="lp-sec lp-deep lp-sec-pricing">
        <div className="lp-in" data-reveal>
          <div className="lp-pricing-head">
            <h2 className="lp-h2">Size uygun paketi seçin</h2>
            <p className="lp-section-lead">İlk ay ücretsiz. Taahhüt yok. Fiyatlara KDV dahildir.</p>
          </div>
        </div>
        <div className="lp-in" data-reveal>
          <div className="lp-pricing-grid">
            <article className="lp-plan">
              <div className="lp-plan-top">
                <h3 className="lp-plan-name">Başlangıç</h3>
              </div>
              <p className="lp-plan-price">999 ₺ <span>/ ay</span></p>
              <ul className="lp-plan-features">
                <li>
                  <Icon name="check" size={16} />
                  <span>2 personele kadar (sahip dahil)</span>
                </li>
                <li>
                  <Icon name="check" size={16} />
                  <span>Sınırsız randevu</span>
                </li>
                <li>
                  <Icon name="check" size={16} />
                  <span>QR ve randevu sayfası</span>
                </li>
                <li>
                  <Icon name="check" size={16} />
                  <span>İstekler ve takvim</span>
                </li>
                <li>
                  <Icon name="check" size={16} />
                  <span>Mola ve mesai</span>
                </li>
              </ul>
              <a className="btn btn-secondary btn-lg lp-cta" href={CTA_HREF} target="_blank" rel="noopener" data-cta="fiyat-baslangic">
                {CTA_TEXT}
              </a>
            </article>

            <article className="lp-plan lp-plan--pro">
              <div className="lp-plan-top">
                <h3 className="lp-plan-name">Pro</h3>
                <span className="lp-plan-badge">Önerilen</span>
              </div>
              <p className="lp-plan-price">1.500 ₺ <span>/ ay</span></p>
              <ul className="lp-plan-features">
                <li>
                  <Icon name="check" size={16} />
                  <span>Sınırsız personel</span>
                </li>
                <li>
                  <Icon name="check" size={16} />
                  <span>Sınırsız randevu</span>
                </li>
                <li>
                  <Icon name="check" size={16} />
                  <span>QR ve randevu sayfası</span>
                </li>
                <li>
                  <Icon name="check" size={16} />
                  <span>İstekler ve takvim</span>
                </li>
                <li>
                  <Icon name="check" size={16} />
                  <span>Mola ve mesai</span>
                </li>
                <li>
                  <Icon name="check" size={16} />
                  <span>İstatistik</span>
                </li>
                <li>
                  <Icon name="check" size={16} />
                  <span>Portföyde video</span>
                </li>
                <li>
                  <Icon name="check" size={16} />
                  <span>Sesle randevu</span>
                </li>
                <li>
                  <Icon name="check" size={16} />
                  <span>Otomatik WhatsApp onay ve hatırlatma <span className="lp-tag-soon">yakında</span></span>
                </li>
              </ul>
              <a className="btn btn-primary btn-lg lp-cta" href={CTA_HREF} target="_blank" rel="noopener" data-cta="fiyat-pro">
                {CTA_TEXT}
              </a>
            </article>
          </div>
          <div className="lp-compare">
            <table className="lp-compare-table">
              <caption className="sr-only">Paket karşılaştırması</caption>
              <thead>
                <tr>
                  <td />
                  <th scope="col" className="lp-compare-plan">Başlangıç <span className="lp-compare-price">999 ₺<small>/ay</small></span></th>
                  <th scope="col" className="lp-compare-plan lp-compare-plan--pro">Pro <span className="lp-plan-badge">Önerilen</span> <span className="lp-compare-price">1.500 ₺<small>/ay</small></span></th>
                </tr>
              </thead>
              <tbody>
                {COMPARE_ROWS.map((row) => (
                  <tr key={row.label}>
                    <th scope="row">
                      {row.label}
                      {row.soon && <span className="lp-tag-soon">yakında</span>}
                    </th>
                    <td><CompareCell value={row.basic} /></td>
                    <td className="lp-compare-pro"><CompareCell value={row.pro} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
            <div className="lp-compare-actions">
              <a className="btn btn-secondary btn-lg lp-cta" href={CTA_HREF} target="_blank" rel="noopener" data-cta="tablo-baslangic">Başlangıç ile deneyin</a>
              <a className="btn btn-primary btn-lg lp-cta" href={CTA_HREF} target="_blank" rel="noopener" data-cta="tablo-pro">Pro ile deneyin</a>
            </div>
          </div>
        </div>
      </section>

      {/* ===== 7. SIK SORULAN SORULAR (lp-sec-faq) ===== */}
      <section id="sss" className="lp-sec lp-night lp-sec-faq">
        <div className="lp-in" data-reveal>
          <h2 className="lp-h2">Sık sorulan sorular</h2>
        </div>
        <div className="lp-in" data-reveal>
          <div className="lp-faq-columns">
            <div className="lp-faq-col">
              {FAQ.slice(0, 3).map((item, idx) => (
                <details key={idx} name="sss" className="lp-faq-item">
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
            <div className="lp-faq-col">
              {FAQ.slice(3).map((item, idx) => (
                <details key={idx + 3} name="sss" className="lp-faq-item">
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ===== 8. BÜYÜK SON ÇAĞRI (lp-sec-cta) ===== */}
      <section id="iletisim" className="lp-sec lp-deep lp-sec-cta">
        <img className="lp-cta-bg" src="/media/tur-guzellik.webp" alt="" loading="lazy" decoding="async" />
        <div className="lp-cta-scrim" aria-hidden="true" />
        <div className="lp-in" data-reveal>
          <h2 className="lp-h2">İlk ay bizden</h2>
          <p className="lp-cta-sub">Beğenmezseniz hiçbir şey ödemezsiniz.</p>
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
    </div>
  );
}
