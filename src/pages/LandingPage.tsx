import { Link, useLocation } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { useSeo, SITE_NAME } from '../core/seo';
import { startPageMotion, prefersReducedMotion } from '../core/motion';
import { useEffect, useLayoutEffect, useRef } from 'react';
import type { SyntheticEvent } from 'react';
import './LandingPage.css';

import { CTA_HREF, CTA_TEXT } from '../core/cta';
import { legal } from '../core/legal';
import { ManageShowcase } from './ManageShowcase';

const FAQ = [
  { q: 'Mevcut müşterilerimi aktarabilir miyim?', a: 'Elle randevu ekleyebilirsin; müşteri listesi geldikçe kendi oluşur.' },
  { q: 'İnternetim kesilirse?', a: 'Randevular sunucuda. Telefonun bağlanınca liste güncellenir.' },
  { q: 'Deneme bitince ne oluyor?', a: 'Vitrinin açık kalır, yeni randevu alınamaz. Eski randevularını görmeye devam edersin.' },
  { q: 'Taahhüt var mı?', a: 'Yok. İstediğin zaman bırakabilirsin.' },
];

/** Hero fotografi yuklenemezse kaldirilir; hero'nun CSS gradyani gorunur. */
function hideBrokenHero(e: SyntheticEvent<HTMLImageElement>) {
  e.currentTarget.remove();
}

/** Video dosyasi yoksa yalniz <video> kaldirilir; altindaki fotograf gorunur. */
function hideBrokenVideo(e: SyntheticEvent<HTMLSourceElement>) {
  e.currentTarget.parentElement?.remove();
}

function hideBroken(e: SyntheticEvent<HTMLImageElement>) {
  const target = e.currentTarget;
  target.parentElement?.classList.add('lp-photo-empty');
  target.remove();
}

export function LandingPage() {
  const pageRef = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => (pageRef.current ? startPageMotion(pageRef.current) : undefined), []);

  // Üst menüden "/#nasil", "/#randevu-al" gibi gelinince (başka sayfadan da) o bölüme kaydır.
  // key: aynı #bölüme tekrar dokunulduğunda da (adres değişmese bile) yeniden kaydırır.
  const { hash, key } = useLocation();
  useEffect(() => {
    if (!hash) return;
    document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  }, [hash, key]);

  useSeo({
    title: `${SITE_NAME} — Kuaför, güzellik salonu ve spa için online randevu`,
    description: "Müşterin QR kodunu okutup uygulama indirmeden randevu alsın. Sen telefonundan onayla. Kuaför, güzellik salonu, masaj ve spa için.",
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
          src="/media/hero.jpg"
          srcSet="/media/hero-1280.jpg 1280w, /media/hero.jpg 2400w"
          sizes="100vw"
          alt=""
          aria-hidden="true"
          fetchPriority="high"
          decoding="async"
          onError={hideBrokenHero}
        />
        {/* Video (varsa) fotografin ustunde oynar. Telefonda (dar ekran, mobil veri) ve hareket azaltma
            acik kullanicida hic yuklenmez; fotograf kalir. */}
        {prefersReducedMotion() || !window.matchMedia('(min-width: 768px)').matches ? null : (
          <video className="lp-hero-media" autoPlay muted loop playsInline preload="metadata" aria-hidden="true">
            <source src="/media/hero.mp4" type="video/mp4" onError={hideBrokenVideo} />
          </video>
        )}
        <div className="lp-hero-shade" aria-hidden="true" />
        <div className="lp-hero-body">
          <p className="lp-eyebrow">Kişisel bakım işletmeleri için</p>
          <h1 className="lp-hero-title">Müşterin uygulama indirmeden randevu alsın.</h1>
          <p className="lp-hero-sub">Duvarına QR kodunu as; müşterin telefonuyla okutup boş saatini kendisi seçsin.</p>
          <div className="lp-actions">
            <a className="btn btn-lg lp-cta" href={CTA_HREF} target="_blank" rel="noopener" data-cta="hero">{CTA_TEXT}</a>
            <Link className="btn btn-lg lp-ghost" to="#nasil">Nasıl çalışıyor?</Link>
          </div>
        </div>
        <Link className="lp-scroll" to="#nasil" aria-label="Aşağı kaydır"><span aria-hidden="true">↓</span></Link>
      </header>

      {/* ===== NASIL ===== */}
      <section id="nasil" className="lp-light">
        <div className="lp-in">
          <h2 className="lp-h2">Üç adımda online randevu</h2>
          <div className="lp-nasil-grid">
            <div className="lp-phone" data-reveal aria-hidden="true">
              <div className="lp-phone-screen">
                <div className="lp-phone-header"><b>Bugün</b><span>6 randevu</span></div>
                <div className="lp-slot">10:00 · Saç kesimi</div>
                <div className="lp-slot">11:30 · Sakal</div>
                <div className="lp-slot lp-slot-new">14:30 · Fön<em>Yeni istek</em></div>
                <div className="lp-slot">16:00 · Boya</div>
              </div>
            </div>
            <ol className="lp-steps">
              <li data-reveal>
                <span className="lp-step-n">1</span>
                <h3>QR kodunu as</h3>
                <p>Uygulamadan kendi QR kodunu indir, duvara as ya da Instagram'a koy.</p>
              </li>
              <li data-reveal>
                <span className="lp-step-n">2</span>
                <h3>Müşterin okutsun</h3>
                <p>Kamerayı tutması yeterli. İşletme sayfan açılır: hizmetlerin, fiyatların, fotoğrafların, boş saatlerin.</p>
              </li>
              <li data-reveal>
                <span className="lp-step-n">3</span>
                <h3>Sen onayla</h3>
                <p>İstek telefonuna düşer, tek dokunuşla onaylarsın.</p>
              </li>
            </ol>
          </div>
        </div>
      </section>

      {/* ===== FARK ===== */}
      <section className="lp-light lp-fark">
        <div className="lp-in">
          <div className="lp-fark-head" data-reveal>
            <h2 className="lp-h2">Müşteriyi uygulama indirmeye zorlamıyoruz.</h2>
            <p className="lp-lead">İşletmene gelmek isteyen biri 40 MB uygulama indirip şifre belirlemez; telefonu eline alır, seni arar.</p>
          </div>
          <div className="lp-paths">
            <div className="lp-path lp-path-old" data-reveal>
              <div className="lp-path-top">
                <span className="lp-path-name">Çoğu randevu uygulaması</span>
                <span className="lp-path-count">4 adım</span>
              </div>
              <ol>
                <li>Uygulamayı bul, indir</li>
                <li>Hesap aç, şifre belirle</li>
                <li>Telefonunu doğrula</li>
                <li>Sonunda saat seç</li>
              </ol>
              <p className="lp-path-end"><Icon name="x" size={18} /> Çoğu müşteri yarıda bırakır, seni arar.</p>
            </div>
            <div className="lp-path lp-path-new" data-reveal>
              <div className="lp-path-top">
                <span className="lp-path-name">{SITE_NAME}</span>
                <span className="lp-path-count">2 adım</span>
              </div>
              <ol>
                <li>QR'ı okut ya da linke dokun</li>
                <li>Saati seç, adını yaz</li>
              </ol>
              <p className="lp-path-end"><Icon name="check" size={18} /> Randevu isteği telefonuna düşer.</p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== YONETIM ===== */}
      <section id="yonetim" className="lp-light lp-manage">
        <div className="lp-in">
          <div className="lp-manage-head" data-reveal>
            <h2 className="lp-h2">İşletmeni tek yerden yönet.</h2>
            <p className="lp-lead">Randevular, ekibin, profilin ve hizmetlerin aynı uygulamada. Bir bölüme dokun, nasıl göründüğüne bak.</p>
          </div>
          <div data-reveal>
            <ManageShowcase />
          </div>
        </div>
      </section>

      {/* ===== KAZANC: bento ızgara, ilk kart büyük ve canlı ===== */}
      <section className="lp-light lp-gain">
        <div className="lp-in">
          <div className="lp-gain-head" data-reveal>
            <h2 className="lp-h2">Sana ne kazandırır?</h2>
            <p className="lp-lead">Daha az telefon, daha dolu takvim, daha az boş koltuk.</p>
          </div>
          <div className="lp-bento">
            <article className="lp-bento-card lp-bento-hero" data-reveal>
              <div>
                <Icon name="clock" size={28} />
                <h3>Sen kapalıyken de randevu gelir.</h3>
                <p>Gece 23'te Instagram'da seni gören müşteri sabahı beklemez. İsteği bırakır, sen sabah tek dokunuşla onaylarsın.</p>
              </div>
              <div className="lp-notif" aria-hidden="true">
                <span className="lp-notif-icon">H</span>
                <span className="lp-notif-body">
                  <span className="lp-notif-top">
                    <b>Yeni randevu isteği</b>
                    <small>23:14</small>
                  </span>
                  <span>Fön · Yarın 10:00 · Elif</span>
                </span>
              </div>
            </article>
            <article className="lp-bento-card" data-reveal>
              <Icon name="phone" size={26} />
              <h3>Telefon susar.</h3>
              <p>Randevular ekrana düşer; müşteriyle ilgilenirken telefona koşmazsın.</p>
            </article>
            <article className="lp-bento-card" data-reveal>
              <Icon name="hourglass" size={26} />
              <h3>Süreyi sen belirlersin.</h3>
              <p>Fön 30 dakika, masaj 1 saat. Onaylarken yazarsın, takvimin gerçeği yansıtır.</p>
            </article>
            <article className="lp-bento-card" data-reveal>
              <Icon name="calendar" size={26} />
              <h3>Çakışma biter.</h3>
              <p>Dolu saate randevu düşmez; kapıdan gelen müşteriyi de iki dokunuşla takvime yazarsın.</p>
            </article>
            <article className="lp-bento-card" data-reveal>
              <Icon name="check" size={26} />
              <h3>Gelmeyenler azalır.</h3>
              <p>Onay mesajını tek dokunuşla WhatsApp'tan gönderirsin; müşteri saatini unutmaz.</p>
            </article>
            <article className="lp-bento-card" data-reveal>
              <Icon name="search" size={26} />
              <h3>Yeni müşteri bulursun.</h3>
              <p>Sitemizdeki “Randevu al” listesinde türüne göre görünürsün; yakındaki müşteri seni bulur.</p>
            </article>
          </div>
          <p className="lp-note lp-gain-note">Adisyon, stok ve prim modülü bilerek yok. Randevu işini iyi yapan sade bir uygulama istedik.</p>
        </div>
      </section>

      {/* ===== RAKAMLAR ===== */}
      <section id="rakamlar" className="lp-dark">
        <div className="lp-in">
          <figure className="lp-photo" data-reveal>
            <img
              src="/media/salon.jpg"
              alt="Randevuyla çalışan bir kişisel bakım salonu"
              loading="lazy"
              onError={hideBroken}
            />
          </figure>
          <div>
            <h2 className="lp-h2">Rakamlarla {SITE_NAME}</h2>
            <dl className="lp-stats">
              <div className="lp-stat" data-reveal>
                <dt>Müşterinin ilk randevusu</dt>
                <dd><span data-count="30">30</span><small>sn</small></dd>
              </div>
              <div className="lp-stat" data-reveal>
                <dt>İşletmeni kurman</dt>
                <dd><span data-count="2">2</span><small>dk</small></dd>
              </div>
              <div className="lp-stat" data-reveal>
                <dt>Randevu alınabilir</dt>
                <dd><span>7</span><small>/24</small></dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* ===== KAPANIS ===== */}
      <section className="lp-dark lp-end">
        <div className="lp-in" data-reveal>
          <h2 className="lp-h2">Bugün kur, yarın randevu al.</h2>
          <a className="btn btn-lg lp-cta" href={CTA_HREF} target="_blank" rel="noopener" data-cta="kapanis">{CTA_TEXT}</a>
          <Link to="/ara" className="lp-link">Müşteri gibi dene →</Link>
        </div>
      </section>

      {/* ===== RANDEVU AL (müşteri) ===== */}
      <section id="randevu-al" className="lp-types lp-randevu">
        <div className="lp-in">
          <div data-reveal>
            <h2 className="lp-h2">Randevu al</h2>
            <p className="lp-lead">Anlaşmalı olduğumuz işletmelerden şimdi randevunu alabilirsin. Ne için randevu istediğini seç.</p>
          </div>
          <div className="lp-type-grid" data-reveal>
            <Link className="lp-type" to="/ara?tur=kuafor" aria-label="Kuaför: randevu al">
              <img src="/media/tur-kuafor.jpg" alt="" loading="lazy" onError={hideBroken} />
              <div className="lp-type-shade" />
              <h3>Kuaför</h3>
              <span className="lp-type-go">Randevu al →</span>
            </Link>
            <Link className="lp-type" to="/ara?tur=guzellik" aria-label="Güzellik salonu: randevu al">
              <img src="/media/tur-guzellik.jpg" alt="" loading="lazy" onError={hideBroken} />
              <div className="lp-type-shade" />
              <h3>Güzellik salonu</h3>
              <span className="lp-type-go">Randevu al →</span>
            </Link>
            <Link className="lp-type" to="/ara?tur=masaj" aria-label="Masaj ve spa: randevu al">
              <img src="/media/tur-spa.jpg" alt="" loading="lazy" onError={hideBroken} />
              <div className="lp-type-shade" />
              <h3>Masaj ve spa</h3>
              <span className="lp-type-go">Randevu al →</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ===== ILETISIM ===== */}
      <section id="iletisim" className="lp-light lp-contact">
        <div className="lp-in">
          <div className="lp-contact-head" data-reveal>
            <h2 className="lp-h2">Bize ulaşın</h2>
            <p className="lp-lead">Kurulumda takıldın, bir sorun mu var ya da önce görmek mi istiyorsun? Yaz, sana dönelim.</p>
          </div>
          <div className="lp-contact-grid">
            <a className="lp-contact-card" href={`mailto:${legal.email}`} data-reveal>
              <Icon name="info" size={26} />
              <span className="lp-contact-title">E-posta</span>
              <span className="lp-contact-sub">{legal.email}</span>
            </a>
            <a
              className="lp-contact-card"
              href={`mailto:${legal.email}?subject=${encodeURIComponent('HadiBakıma tanıtım isteği')}&body=${encodeURIComponent('Merhaba,\n\nİşletme adı:\nİşletme türü (kuaför / güzellik / masaj ve spa):\nŞehir:\nTelefon:\n\nHadiBakıma\'yı görmek istiyorum.')}`}
              data-reveal
            >
              <Icon name="calendar" size={26} />
              <span className="lp-contact-title">Tanıtım iste</span>
              <span className="lp-contact-sub">İşletmene uygun mu, birlikte bakalım.</span>
            </a>
            <Link className="lp-contact-card" to="/hakkimizda" data-reveal>
              <Icon name="users" size={26} />
              <span className="lp-contact-title">Biz kimiz?</span>
              <span className="lp-contact-sub">HadiBakıma'yı kim, neden yapıyor.</span>
            </Link>
          </div>
        </div>
      </section>

      {/* ===== SSS: tamamı katlı; açılınca sorular, soruya dokununca cevabı ===== */}
      <section className="lp-light lp-faq">
        <div className="lp-in">
          <details className="lp-faq-all">
            <summary>
              <span className="lp-faq-title">Sık sorulan sorular</span>
              <span className="lp-faq-count">{FAQ.length} soru</span>
            </summary>
            <div className="lp-faq-list">
              {FAQ.map((item, idx) => (
                <details key={idx} name="sss">
                  <summary>{item.q}</summary>
                  <p>{item.a}</p>
                </details>
              ))}
            </div>
          </details>
        </div>
      </section>
    </div>
  );
}
