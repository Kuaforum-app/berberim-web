import { Link } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { useSeo, SITE_NAME } from '../core/seo';
import { startPageMotion, prefersReducedMotion } from '../core/motion';
import { useLayoutEffect, useRef } from 'react';
import type { SyntheticEvent } from 'react';
import './LandingPage.css';

const CTA_HREF = 'https://play.google.com/store/apps/details?id=app.hadibakima.isletme'; // uygulama yayinlaninca calisir; kayit uygulamada
const CTA_TEXT = '14 gün ücretsiz dene';

const FAQ = [
  { q: 'Müşterimin uygulama indirmesi gerekiyor mu?', a: 'Hayır. QR kodu okutması ya da linke dokunması yeterli.' },
  { q: 'Mevcut müşterilerimi aktarabilir miyim?', a: 'Elle randevu ekleyebilirsin; müşteri listesi geldikçe kendi oluşur.' },
  { q: 'İnternetim kesilirse?', a: 'Randevular sunucuda. Telefonun bağlanınca liste güncellenir.' },
  { q: 'Deneme bitince ne oluyor?', a: 'Vitrinin açık kalır, yeni randevu alınamaz. Eski randevularını görmeye devam edersin.' },
  { q: 'Taahhüt var mı?', a: 'Yok. İstediğin zaman bırakabilirsin.' },
  { q: 'Hangi işletmeler kullanabilir?', a: 'Kuaför, berber, güzellik salonu, tırnak stüdyosu, masaj ve spa; randevuyla çalışan her kişisel bakım işletmesi.' },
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

  useSeo({
    title: `${SITE_NAME} — Kişisel bakım işletmeleri için online randevu`,
    description: "Müşterin QR kodunu okutup uygulama indirmeden randevu alsın. Sen telefonundan onayla. Berber, kuaför, güzellik salonu ve spa için.",
    path: '/',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQ.map((x) => ({
        '@type': 'Question',
        name: x.q,
        acceptedAnswer: { '@type': 'Answer', text: x.a }
      }))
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
          <p className="lp-hero-sub">Duvarına QR kodunu as. Müşterin telefonuyla okutsun, 30 saniyede randevu istesin. Hesap açmak, uygulama indirmek, şifre hatırlamak yok.</p>
          <div className="lp-actions">
            <a className="btn btn-lg lp-cta" href={CTA_HREF} target="_blank" rel="noopener" data-cta="hero">{CTA_TEXT}</a>
            <a className="btn btn-lg lp-ghost" href="#nasil">Nasıl çalışıyor?</a>
          </div>
        </div>
        <a className="lp-scroll" href="#rakamlar" aria-label="Aşağı kaydır"><span aria-hidden="true">↓</span></a>
      </header>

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
                <dt>Müşterinin ilk randevusuna kadar</dt>
                <dd><span data-count="30">30</span><small>sn</small></dd>
              </div>
              <div className="lp-stat" data-reveal>
                <dt>Müşterinin indirmesi gereken</dt>
                <dd><span>0</span><small>uygulama</small></dd>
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
                <p>İstek telefonuna düşer. Süreyi sen belirlersin, onaylarsın. Müşterine WhatsApp'tan bilgi gider.</p>
              </li>
            </ol>
          </div>
        </div>
      </section>

      {/* ===== KIMLER ===== */}
      <section className="lp-types">
        <div className="lp-in">
          <h2 className="lp-h2">Randevuyla çalışan her işletme için</h2>
          <p className="lp-lead">Kaydır, kendini bul.</p>
        </div>
        <div className="lp-hscroll" data-hscroll>
          <div className="lp-track" data-hscroll-track>
            <article className="lp-type">
              <img src="/media/tur-berber.jpg" alt="Berber" loading="lazy" onError={hideBroken} />
              <div className="lp-type-shade" />
              <h3>Berber</h3>
            </article>
            <article className="lp-type">
              <img src="/media/tur-kuafor.jpg" alt="Kuaför" loading="lazy" onError={hideBroken} />
              <div className="lp-type-shade" />
              <h3>Kuaför</h3>
            </article>
            <article className="lp-type">
              <img src="/media/tur-guzellik.jpg" alt="Güzellik salonu" loading="lazy" onError={hideBroken} />
              <div className="lp-type-shade" />
              <h3>Güzellik salonu</h3>
            </article>
            <article className="lp-type">
              <img src="/media/tur-tirnak.jpg" alt="Tırnak stüdyosu" loading="lazy" onError={hideBroken} />
              <div className="lp-type-shade" />
              <h3>Tırnak stüdyosu</h3>
            </article>
            <article className="lp-type">
              <img src="/media/tur-spa.jpg" alt="Masaj ve spa" loading="lazy" onError={hideBroken} />
              <div className="lp-type-shade" />
              <h3>Masaj ve spa</h3>
            </article>
          </div>
        </div>
      </section>

      {/* ===== FARK ===== */}
      <section className="lp-light">
        <div className="lp-in" data-reveal>
          <h2 className="lp-h2">Müşteriyi uygulama indirmeye zorlamıyoruz.</h2>
          <p className="lp-lead">Çoğu randevu uygulaması müşteriden hesap açmasını ister. Kuaförüne gitmek isteyen biri 40 MB uygulama indirip şifre belirlemez; telefonu eline alır, seni arar. Sen de kesim yaparken telefona koşarsın.</p>
          <p className="lp-lead">{SITE_NAME}'da müşterin hiçbir şey indirmez. QR'ı okutur, saati seçer, adını yazar. Bitti.</p>
          <table className="lp-compare">
            <thead>
              <tr><th></th><th>Diğerleri</th><th>{SITE_NAME}</th></tr>
            </thead>
            <tbody>
              <tr><td>Müşteri uygulama indirir mi</td><td>Evet</td><td className="lp-us">Hayır</td></tr>
              <tr><td>Hesap açması gerekir mi</td><td>Evet</td><td className="lp-us">Hayır</td></tr>
              <tr><td>İlk randevuya kadar</td><td>Dakikalar</td><td className="lp-us">30 saniye</td></tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* ===== KAZANC ===== */}
      <section className="lp-light">
        <div className="lp-in">
          <h2 className="lp-h2">Sana ne kazandırır?</h2>
          <div className="lp-grid">
            <article className="lp-card" data-reveal>
              <Icon name="phone" size={28} />
              <h3>Telefon susar.</h3>
              <p>Randevular ekrana düşer, kesim yaparken telefona koşmazsın.</p>
            </article>
            <article className="lp-card" data-reveal>
              <Icon name="hourglass" size={28} />
              <h3>Süreyi sen belirlersin.</h3>
              <p>Müşteri saat seçer, süreyi onaylarken sen yazarsın. Fön 30 dakika, boya 2 saat; takvimin gerçeği yansıtır.</p>
            </article>
            <article className="lp-card" data-reveal>
              <Icon name="users" size={28} />
              <h3>Çalışanların kendi takvimi.</h3>
              <p>Davet kodu gönder, telefonundan katılsın. Herkes yalnız kendi randevusunu görür.</p>
            </article>
            <article className="lp-card" data-reveal>
              <Icon name="check" size={28} />
              <h3>Gelmeyenler azalır.</h3>
              <p>Müşterine onay ve hatırlatma mesajı WhatsApp'tan gider.</p>
            </article>
          </div>
          <p className="lp-note">Adisyon, stok ve prim modülü bilerek yok. Randevu işini iyi yapan sade bir uygulama istedik.</p>
        </div>
      </section>

      {/* ===== SSS ===== */}
      <section className="lp-light lp-faq">
        <div className="lp-in">
          <h2 className="lp-h2">Sık sorulan sorular</h2>
          {FAQ.map((item, idx) => (
            <details key={idx}>
              <summary>{item.q}</summary>
              <p>{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ===== KAPANIS ===== */}
      <section className="lp-dark lp-end">
        <div className="lp-in" data-reveal>
          <h2 className="lp-h2">Bugün kur, yarın randevu al.</h2>
          <p className="lp-lead">Kaydolman 2 dakika. Hizmetlerini gir, QR kodunu indir, duvara as.</p>
          <a className="btn btn-lg lp-cta" href={CTA_HREF} target="_blank" rel="noopener" data-cta="kapanis">{CTA_TEXT}</a>
          <Link to="/ara" className="lp-link">Müşteri gibi dene →</Link>
        </div>
      </section>
    </div>
  );
}
