import { Link, useLocation, useNavigate } from 'react-router-dom';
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
          <h1 className="lp-hero-title">Sen uyurken de randevun dolsun.</h1>
          <p className="lp-hero-lead">Müşterin uygulama indirmeden, 30 saniyede randevu alır.</p>
          <div className="lp-hero-who">
            <p className="lp-hero-who-label" id="lp-hero-who">Şu işletmelerden birini yönetiyorsan:</p>
            {/* Simgeli kutular: dokununca o türdeki gerçek işletme sayfaları (/ara) açılır */}
            <nav className="lp-kinds" aria-labelledby="lp-hero-who">
              {HERO_KINDS.map((k) => (
                <Link key={k.label} className="lp-kind" to={k.to}>
                  <KindIcon name={k.icon} />
                  <span>{k.label}</span>
                </Link>
              ))}
            </nav>
            <p className="lp-hero-fit">
              <strong>HadiBakıma tam sana göre.</strong> <span>Kurulum 2 dakika.</span>
            </p>
          </div>
          <div className="lp-actions">
            <a className="btn btn-lg lp-cta" href={CTA_HREF} target="_blank" rel="noopener" data-cta="hero">{CTA_TEXT}</a>
            <Link className="btn btn-lg lp-ghost" to="#nasil">Nasıl çalışıyor?</Link>
          </div>
          {/* Müşteri buraya yanlışlıkla geldiyse ilk saniyede kendi yoluna gitsin */}
          <p className="lp-hero-customer">
            Randevu almaya mı geldin? <Link to="/ara">Anlaşmalı işletmeler →</Link>
          </p>
        </div>
        <Link className="lp-scroll" to="#neden" aria-label="Aşağı kaydır" />
      </header>

      {/* ===== FARK ===== */}
      <section id="neden" className="lp-light lp-night lp-fark">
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
              <div className="lp-path-body">
                <ol>
                  <li>Uygulamayı bul, indir</li>
                  <li>Hesap aç, şifre belirle</li>
                  <li>Telefonunu doğrula</li>
                  <li>Sonunda saat seç</li>
                </ol>
                {/* Süs: indirilmeyi bekleyen 40 MB uygulama */}
                <div className="lp-dl" aria-hidden="true">
                  <span className="lp-dl-box">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 4v10M7 10l5 5 5-5M5 19h14" />
                    </svg>
                    <svg className="lp-dl-no" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M5.6 5.6l12.8 12.8" />
                    </svg>
                  </span>
                  <span className="lp-dl-bar"><span /></span>
                  <span className="lp-dl-size">40MB</span>
                </div>
              </div>
              <p className="lp-path-end"><Icon name="x" size={18} /> Çoğu müşteri yarıda bırakır, seni arar.</p>
            </div>
            <div className="lp-path lp-path-new" data-reveal>
              <div className="lp-path-top">
                <span className="lp-path-name">{SITE_NAME}</span>
                <span className="lp-path-count">Sadece 2 adım</span>
              </div>
              <ol>
                <li>QR'ı okut ya da linke dokun</li>
                <li>Saati seç, adını yaz</li>
              </ol>
              <p className="lp-path-end"><Icon name="check" size={18} /> Randevu isteği anında telefonuna düşer.</p>
              {/* Süs: QR'lı telefon ve neon etiket */}
              <div className="lp-qr-phone" aria-hidden="true">
                <div className="lp-qr-screen">
                  <span>{SITE_NAME}</span>
                  <QrMock />
                </div>
              </div>
              <span className="lp-2step-tag" aria-hidden="true">2 adımda<br />randevu!</span>
            </div>
          </div>
        </div>
      </section>

      {/* ===== NASIL ===== */}
      <section id="nasil" className="lp-light lp-night lp-how">
        <div className="lp-in">
          <h2 className="lp-h2">Üç adımda online randevu</h2>
          <div className="lp-nasil-grid">
            <div className="lp-phone-stage" data-reveal aria-hidden="true">
              {Array.from({ length: 14 }, (_, i) => (
                <span key={i} className={`lp-dust d${i}`} />
              ))}
              <div className="lp-phone">
              <div className="lp-phone-screen">
                <div className="lp-phone-header"><b>Bugün</b><span>6 randevu</span></div>
                <div className="lp-slot">10:00 · Saç kesimi</div>
                <div className="lp-slot">11:30 · Sakal</div>
                <div className="lp-slot lp-slot-new">14:30 · Fön<em>Yeni istek</em></div>
                <div className="lp-slot">16:00 · Boya</div>
              </div>
              </div>
            </div>
            <ol className="lp-steps">
              <li data-reveal>
                <span className="lp-step-n">1</span>
                <span className="lp-step-art art-qr" aria-hidden="true">
                  <QrMock />
                  <i className="lp-ig" />
                </span>
                <h3>QR kodunu as</h3>
                <p>Uygulamadan kendi QR kodunu indir, duvara as ya da Instagram'a koy.</p>
              </li>
              <li data-reveal>
                <span className="lp-step-n">2</span>
                <span className="lp-step-art art-scan" aria-hidden="true">
                  <i />
                </span>
                <h3>Müşterin okutsun</h3>
                <p>Kamerayı tutması yeterli. İşletme sayfan açılır: hizmetlerin, fiyatların, fotoğrafların, boş saatlerin.</p>
              </li>
              <li data-reveal>
                <span className="lp-step-n">3</span>
                <span className="lp-step-art art-ok" aria-hidden="true">
                  <Icon name="check" size={22} />
                  <i>•••</i>
                </span>
                <h3>Sen onayla</h3>
                <p>İstek telefonuna düşer, tek dokunuşla onaylarsın.</p>
              </li>
            </ol>
          </div>
        </div>
      </section>

      {/* ===== YONETIM ===== */}
      <section id="yonetim" className="lp-light lp-night lp-manage">
        <div className="lp-in">
          <div className="lp-manage-head" data-reveal>
            <h2 className="lp-h2">İşletmeni tek yerden <span className="lp-hl">yönet.</span></h2>
            <p className="lp-lead">Randevular, ekibin, profilin ve hizmetlerin aynı uygulamada. Bir bölüme dokun, nasıl göründüğüne bak.</p>
          </div>
          <div data-reveal>
            <ManageShowcase />
          </div>
        </div>
      </section>

      {/* ===== KAZANC: bento ızgara, ilk kart büyük ve canlı ===== */}
      <section className="lp-light lp-night lp-gain">
        <div className="lp-gain-blocks" aria-hidden="true">
          <i className="b1" />
          <i className="b2" />
          <i className="b3" />
          <i className="b4" />
        </div>
        <div className="lp-in">
          <div className="lp-gain-head" data-reveal>
            <h2 className="lp-h2">Sana ne kazandırır?</h2>
            <p className="lp-lead">Daha az telefon, daha dolu takvim, daha az boş koltuk.</p>
          </div>
          <dl className="lp-gain-stats" data-reveal>
            <div>
              <dd><span data-count="30">30</span><small>sn</small></dd>
              <dt>Müşterinin ilk randevusu</dt>
            </div>
            <div>
              <dd><span data-count="2">2</span><small>dk</small></dd>
              <dt>İşletmeni kurman</dt>
            </div>
            <div>
              <dd><span>7</span><small>/24</small></dd>
              <dt>Randevu alınabilir</dt>
            </div>
          </dl>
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
                <span className="lp-notif-deco" aria-hidden="true">
                  <i className="ok"><Icon name="check" size={16} /></i>
                  <i className="chat">•••</i>
                  <b className="sp1">✦</b>
                  <b className="sp2">✦</b>
                  <b className="sp3">✦</b>
                </span>
              </div>
            </article>
            {/* Bilgisayarda ızgaranın parçası (display: contents); telefonda yana kaydırılan şerit */}
            <div className="lp-bento-row">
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
          </div>
          <p className="lp-note lp-gain-note">Adisyon, stok ve prim modülü bilerek yok. Randevu işini iyi yapan sade bir uygulama istedik.</p>
        </div>
      </section>

      {/* ===== KAPANIS ===== */}
      <section className="lp-dark lp-end">
        {/* Süsler: takvim, saatler, telefon, parıltılar (yalnız görsel) */}
        <div className="lp-end-deco" aria-hidden="true">
          <img className="lp-end-cal" src="/brand-mark.png" alt="" />
          <span className="lp-end-clock c1"><Icon name="clock" size={22} /></span>
          <span className="lp-end-clock c2"><Icon name="clock" size={32} /></span>
          <div className="lp-end-phone">
            <div className="lp-end-phone-screen" />
            <div className="lp-end-card">
              <b>Hadi<br />Bakıma</b>
              <span className="lp-end-ring" />
              <span className="lp-end-lines"><i /><i /></span>
              <span className="lp-end-bar" />
            </div>
            <span className="lp-end-badge b1">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 22a2.5 2.5 0 0 0 2.4-2h-4.8A2.5 2.5 0 0 0 12 22zm7-6V11a7 7 0 0 0-5.5-6.8V3a1.5 1.5 0 0 0-3 0v1.2A7 7 0 0 0 5 11v5l-2 2v1h18v-1z" /></svg>
            </span>
            <span className="lp-end-badge b2">
              <svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 5h18v14H3zm2 2v.5l7 4.5 7-4.5V7z" /></svg>
            </span>
          </div>
          <span className="lp-spark s1">✦</span>
          <span className="lp-spark s2">✦</span>
          <span className="lp-spark s3">✦</span>
          <span className="lp-spark s4">✦</span>
          <span className="lp-spark s5">✦</span>
        </div>
        <div className="lp-in" data-reveal>
          <span className="lp-end-brand">
            <img src="/brand-mark.png" alt="" width={40} height={40} />
            <span><b>Hadi</b>Bakıma</span>
          </span>
          <h2 className="lp-h2">Bugün kur,<br />yarın randevu al.</h2>
          <div className="lp-end-cta-row">
            <a className="btn btn-lg lp-cta lp-end-btn" href={CTA_HREF} target="_blank" rel="noopener" data-cta="kapanis">
              {CTA_TEXT} <span aria-hidden="true">»</span>
            </a>
            <span className="lp-end-hint" aria-hidden="true">Hemen<br />başla</span>
          </div>
          <Link to="/ara" className="lp-link">Müşteri gibi dene →</Link>
        </div>
      </section>

      {/* ===== RANDEVU AL (müşteri) ===== */}
      <section id="randevu-al" className="lp-types lp-randevu">
        <div className="lp-randevu-deco" aria-hidden="true">
          <span className="lp-spark s1">✦</span>
          <span className="lp-spark s2">✦</span>
          <span className="lp-spark s3">✦</span>
          <span className="lp-spark s4">✦</span>
        </div>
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
            <p className="lp-lead">Kurulumda takıldın, bir sorun mu var ya da önce görmek mi istiyorsun? Yaz, sana dönelim. Aradığın cevap aşağıdaki sorularda da olabilir.</p>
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
          {/* Sık sorulan sorular iletişimle aynı bölümde: önce cevabına bak, bulamazsan yaz */}
          <div className="lp-faq" data-reveal>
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
        </div>
      </section>
    </div>
  );
}

/** Süs amaçlı QR görünümü (okutulmaz); desen sabit, her açılışta aynı. */
function QrMock() {
  const n = 21;
  const finder = (x: number, y: number) => {
    const inBox = (ox: number, oy: number) => x >= ox && x < ox + 7 && y >= oy && y < oy + 7;
    for (const [ox, oy] of [[0, 0], [n - 7, 0], [0, n - 7]] as const) {
      if (inBox(ox, oy)) {
        const dx = x - ox;
        const dy = y - oy;
        const ring = dx === 0 || dy === 0 || dx === 6 || dy === 6;
        const core = dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4;
        return ring || core ? 1 : 0;
      }
    }
    return -1;
  };
  let d = '';
  for (let y = 0; y < n; y++) {
    for (let x = 0; x < n; x++) {
      const f = finder(x, y);
      const on = f === -1 ? (x * 7 + y * 13 + x * y * 3) % 5 < 2 : f === 1;
      if (on) d += `M${x} ${y}h1v1h-1z`;
    }
  }
  return (
    <svg viewBox={`0 0 ${n} ${n}`} shapeRendering="crispEdges">
      <path d={d} fill="#0b1a30" />
    </svg>
  );
}

/** Girişteki tür kutuları. Sistemde 3 tür var (kuaför, güzellik, masaj/spa); alt türler en yakınına gider. */
const HERO_KINDS: { label: string; icon: KindIconName; to: string }[] = [
  { label: 'Kuaför', icon: 'scissors', to: '/ara?tur=kuafor' },
  { label: 'Berber', icon: 'razor', to: '/ara?tur=kuafor&cinsiyet=erkek' },
  { label: 'Güzellik', icon: 'lotus', to: '/ara?tur=guzellik' },
  { label: 'Tırnak', icon: 'polish', to: '/ara?tur=guzellik' },
  { label: 'Cilt bakımı', icon: 'face', to: '/ara?tur=guzellik' },
  { label: 'Masaj ve spa', icon: 'stones', to: '/ara?tur=masaj' },
];

type KindIconName = 'scissors' | 'razor' | 'lotus' | 'polish' | 'face' | 'stones';

/** İnce çizgili tür simgeleri (24x24, currentColor). */
function KindIcon({ name }: { name: KindIconName }) {
  const paths: Record<KindIconName, string> = {
    scissors: 'M6 9a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12',
    razor: 'M4 15h9l3-3V8H7a3 3 0 0 0-3 3zM16 10h4M13 15l-2 5h-3l1-5M7 11h6',
    lotus: 'M12 20c-4 0-8-2.5-9-7 3 0 6 1.5 9 4.5 3-3 6-4.5 9-4.5-1 4.5-5 7-9 7zM12 17.5C9.5 15 9 9 12 4c3 5 2.5 11 0 13.5zM8.5 11.5C7 9.5 6.5 7.5 7 6c1.5.5 3 1.7 3.8 3.2M15.5 11.5C17 9.5 17.5 7.5 17 6c-1.5.5-3 1.7-3.8 3.2',
    polish: 'M10 3h4v5h-4zM8 8h8l1 3v8a2 2 0 0 1-2 2H9a2 2 0 0 1-2-2v-8zM10 15l1.5 1.5L14 14',
    face: 'M12 3c-4 0-6.5 3-6.5 7.5 0 3.5 1.5 6 3 7.5.8.8 2 1.5 3.5 1.5s2.7-.7 3.5-1.5c1.5-1.5 3-4 3-7.5C18.5 6 16 3 12 3zM9.5 10.5h.01M14.5 10.5h.01M10 15c1.2.8 2.8.8 4 0M19.5 6.5l1-1M20.5 9.5h1',
    stones: 'M5 20h14c1 0 1.5-1 1-2-1-2-4-3-8-3s-7 1-8 3c-.5 1 0 2 1 2zM7.5 14.5c0-1.7 2-3 4.5-3s4.5 1.3 4.5 3M9 11c0-1.4 1.3-2.5 3-2.5s3 1.1 3 2.5M10.5 8.5c0-1 .7-2 1.5-2s1.5 1 1.5 2',
  };
  return (
    <svg className="lp-kind-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={paths[name]} />
    </svg>
  );
}
