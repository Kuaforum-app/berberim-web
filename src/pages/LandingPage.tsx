import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { PhoneShot } from '../components/PhoneShot';
import { useSeo, SITE_NAME } from '../core/seo';
import { startPageMotion, prefersReducedMotion } from '../core/motion';
import { useEffect, useLayoutEffect, useRef } from 'react';
import type { SyntheticEvent } from 'react';
import './LandingPage.css';
import './LandingPricing.css';

import { CTA_HREF, CTA_TEXT } from '../core/cta';
import { legal } from '../core/legal';
import { ManageShowcase } from './ManageShowcase';
import { FlowSteps } from './FlowSteps';

const FAQ = [
  { q: 'Mevcut müşterilerimi aktarabilir miyim?', a: 'Elle randevu ekleyebilirsiniz; müşteri listesi geldikçe kendi oluşur.' },
  { q: 'İnternetim kesilirse?', a: 'Randevular sunucuda. Telefonun bağlanınca liste güncellenir.' },
  { q: 'Deneme bitince ne oluyor?', a: 'Vitrininiz açık kalır, yeni randevu alınamaz. Eski randevularınızı görmeye devam edersiniz.' },
  { q: 'Taahhüt var mı?', a: 'Yok. İstediğiniz zaman bırakabilirsiniz.' },
  { q: 'Müşterim uygulama indirmek zorunda mı?', a: 'Hayır. QR kodu okutması ya da linke dokunması yeter.' },
];

/** Hero fotoğrafı yüklenemezse kaldırılır; hero'nun CSS gradyanı görünür. */
function hideBrokenHero(e: SyntheticEvent<HTMLImageElement>) {
  e.currentTarget.remove();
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
      <header className="lp-hero">
        <img
          className="lp-hero-media"
          src="/media/hero.webp"
          srcSet="/media/hero-1280.webp 1280w, /media/hero.webp 1376w"
          sizes="100vw"
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          decoding="async"
          onError={hideBrokenHero}
        />
        <div className="lp-hero-shade" aria-hidden="true" />
        <div className="lp-in lp-hero-in">
          <div className="lp-hero-copy">
            <p className="lp-eyebrow">Kuaför · Berber · Güzellik<span className="lp-eyebrow-sep"> · </span><br className="lp-eyebrow-br" />Tırnak · Spa</p>
            {/* Başlıklarda noktalama yok (18 Ara, kullanıcı isteği): virgülün yerini satır sonu, &nbsp; ise bir arada
                kalması gereken kelimeleri tutar (dar ekranda satır ifade arasından kırılsın). */}
            <h1 className="lp-hero-title">Siz müşterinize odaklanın <br />randevular bizden</h1>
            <p className="lp-hero-lead">
              Müşteriniz QR'ı okutur, uygulama indirmeden 30 saniyede randevu ister. Siz tek dokunuşla onaylarsınız.
            </p>
            {/* Büyük sitelerdeki gibi iki yol (HB-017): ana düğme ve bölüme kaydıran "Nasıl çalışır"; altta tek satır not. */}
            <div className="lp-hero-actions">
              <a className="btn btn-primary btn-lg lp-cta" href={CTA_HREF} target="_blank" rel="noopener" data-cta="hero">
                {CTA_TEXT}
              </a>
              <Link to="/#nasil" className="lp-cta-2">
                Nasıl çalışır
                <Icon name="arrowRight" size={18} />
              </Link>
            </div>
            <p className="lp-hero-note">Taahhüt yok · Beğenmezseniz hiçbir şey ödemezsiniz</p>
          </div>
        </div>
      </header>

      {/* ===== 2. İKİ TARAF TEK SİSTEM (lp-sec-dual) ===== */}
      <section className="lp-sec lp-day lp-sec-dual">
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
                <PhoneShot
                  src="/media/app/musteri.webp"
                  alt="Müşterinin gördüğü işletme sayfası: hizmetler, saatler ve randevu isteği düğmesi"
                  width={390}
                  height={844}
                />
              </div>
            </article>
            <article className="lp-dual-col" data-reveal>
              <span className="lp-dual-index">İşletme tarafı</span>
              <h3>Siz bunu görürsünüz</h3>
              <p>Gelen istek, günün akışı, sıradaki müşteri. Hepsi tek ekranda.</p>
              <div className="lp-dual-stage">
                <PhoneShot
                  src="/media/app/bugun.webp"
                  alt="İşletme uygulamasının Bugün ekranı: sıradaki müşteri ve günün akışı"
                />
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* ===== 3. NASIL ÇALIŞIR (lp-sec-how) ===== */}
      <section id="nasil" className="lp-sec lp-day lp-sec-how">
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
      <section id="yonetim" className="lp-sec lp-day lp-sec-tour">
        <div className="lp-in" data-reveal>
          <div className="lp-sec-head">
            <p className="lp-eyebrow">Uygulama turu</p>
            <h2 className="lp-h2">Salonunuzun tamamı cebinizde</h2>
          </div>
        </div>
        <div className="lp-in" data-reveal>
          <ManageShowcase />
        </div>
      </section>

      {/* ===== 5. SESLE RANDEVU (lp-sec-voice) ===== */}
      <section id="sesle" className="lp-sec lp-day lp-sec-voice">
        <div className="lp-in" data-reveal>
          <div className="lp-voice-grid">
            <div className="lp-voice-text">
              <p className="lp-eyebrow">Sesle randevu</p>
              <h2 className="lp-h2">Söyleyin <br />randevu yazılsın</h2>
              <p className="lp-voice-lead">
                Eliniz işteyken telefona bir dokunuş yeter: “Yarın saat 3’te Ahmet Yılmaz, saç sakal.” Telefonunuzun
                ses tanıması söylediğinizi yazıya döker; gün, saat, hizmet ve müşteri kendiliğinden dolar. Siz
                yalnızca onaylarsınız.
              </p>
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
      <section id="fiyat" className="lp-sec lp-day lp-sec-pricing">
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
                  <span>Başlangıç'taki her şey</span>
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
        </div>
      </section>

      {/* ===== 7. SIK SORULAN SORULAR (lp-sec-faq) ===== */}
      <section id="sss" className="lp-sec lp-day lp-sec-faq">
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
      <section id="iletisim" className="lp-sec lp-day lp-sec-cta">
        <div className="lp-in" data-reveal>
          <h2 className="lp-h2">İlk ay bizden</h2>
          <p className="lp-cta-sub">Beğenmezseniz hiçbir şey ödemezsiniz.</p>
          <div className="lp-cta-actions">
            <a className="btn btn-primary btn-lg lp-cta" href={CTA_HREF} target="_blank" rel="noopener" data-cta="kapanis">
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
