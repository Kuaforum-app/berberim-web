import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Icon } from '../components/Icon';
import { PhoneShot } from '../components/PhoneShot';
import { useSeo, SITE_NAME } from '../core/seo';
import { startPageMotion, prefersReducedMotion } from '../core/motion';
import { useEffect, useLayoutEffect, useRef } from 'react';
import type { SyntheticEvent } from 'react';
import './LandingPage.css';

import { CTA_HREF, CTA_TEXT } from '../core/cta';
import { legal } from '../core/legal';
import { ManageShowcase } from './ManageShowcase';
import { FlowSteps } from './FlowSteps';

const FAQ = [
  { q: 'Mevcut müşterilerimi aktarabilir miyim?', a: 'Elle randevu ekleyebilirsiniz; müşteri listesi geldikçe kendi oluşur.' },
  { q: 'İnternetim kesilirse?', a: 'Randevular sunucuda. Telefonun bağlanınca liste güncellenir.' },
  { q: 'Deneme bitince ne oluyor?', a: 'Vitrininiz açık kalır, yeni randevu alınamaz. Eski randevularınızı görmeye devam edersiniz.' },
  { q: 'Taahhüt var mı?', a: 'Yok. İstediğiniz zaman bırakabilirsiniz.' },
];

/** Hero fotoğrafı yüklenemezse kaldırılır; hero'nun CSS gradyanı görünür. */
function hideBrokenHero(e: SyntheticEvent<HTMLImageElement>) {
  e.currentTarget.remove();
}

/** Hero'daki güven maddeleri (kısa, kanıtlanabilir üçlü). */
const TRUST = ['Kolay randevu yönetimi', 'Müşteriye uygulama yok', 'WhatsApp hatırlatma', 'Konuşarak randevu ekleme', 'Ciro ve istatistik', 'Ekip ve mola yönetimi'];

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
      {/* ===== HERO: foto üstünde sol tarafta koyu gradyan, sağda gerçek ekran ===== */}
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
            <a className="btn btn-primary btn-lg lp-cta" href={CTA_HREF} target="_blank" rel="noopener" data-cta="hero">
              {CTA_TEXT}
            </a>
            <ul className="lp-trust">
              {TRUST.map((t) => (
                <li key={t}>
                  <Icon name="check" size={16} />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="lp-hero-phone">
            <PhoneShot
              src="/media/app/bugun.webp"
              alt="Uygulamanın Bugün ekranı: günün randevuları ve sıradaki müşteri"
              eager
            />
          </div>
        </div>
      </header>

      {/* ===== İKİ TARAF: müşterinin gördüğü / işletmenin gördüğü ===== */}
      <section className="lp-sec lp-night lp-dual">
        <div className="lp-in">
          <h2 className="lp-h2 lp-dual-title">İki&nbsp;taraf tek&nbsp;sistem</h2>
          <div className="lp-dual-grid">
            <div className="lp-dual-col" data-reveal>
              <h3>Müşteriniz bunu görür</h3>
              <p>Uygulama yok, üyelik yok. İşletmenizin sayfası açılır, hizmeti ve saati seçer.</p>
              <PhoneShot
                src="/media/app/musteri.webp"
                alt="Müşterinin gördüğü işletme sayfası: hizmetler, saatler ve randevu isteği düğmesi"
                width={390}
                height={844}
                className="shot-dual"
              />
            </div>
            <div className="lp-dual-col" data-reveal>
              <h3>Siz bunu görürsünüz</h3>
              <p>Gelen istek, günün akışı, sıradaki müşteri. Hepsi tek ekranda.</p>
              <PhoneShot
                src="/media/app/detay.webp"
                alt="İşletme uygulamasındaki randevu detayı: müşteri, hizmet ve saat bilgisi"
                className="shot-dual"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ===== NASIL İŞLER: müşteri isteğinden onaya dört adım ===== */}
      <section id="nasil-isler" className="lp-sec lp-night lp-flow">
        <div className="lp-in" data-reveal>
          <FlowSteps />
        </div>
      </section>

      {/* ===== UYGULAMA TURU: sekmeler + gerçek ekran ===== */}
      <section id="yonetim" className="lp-sec lp-night lp-tour-sec">
        <div className="lp-in">
          <div className="lp-sec-head" data-reveal>
            <p className="lp-eyebrow">Uygulama turu</p>
            <h2 className="lp-h2">Salonunuzun tamamı cebinizde</h2>
          </div>
          <div data-reveal>
            <ManageShowcase />
          </div>
        </div>
      </section>

      {/* ===== SESLE RANDEVU: konuş, alanlar kendiliğinden dolsun ===== */}
      <section id="sesle" className="lp-sec lp-night lp-voice">
        <div className="lp-in">
          <div className="lp-voice-grid">
            <div className="lp-voice-text" data-reveal>
              <p className="lp-eyebrow">Sesle randevu</p>
              <h2 className="lp-h2">Söyleyin randevu&nbsp;yazılsın</h2>
              <p className="lp-voice-lead">
                Eliniz makastayken telefona bir dokunuş yeter: “Yarın saat 3’te Ahmet Yılmaz, saç sakal.” Telefonunuzun
                ses tanıması söylediğinizi yazıya döker; gün, saat, hizmet ve müşteri kendiliğinden dolar. Siz
                yalnızca onaylarsınız.
              </p>
              <ul className="lp-voice-list">
                <li>Gün ve saati anlar</li>
                <li>Hizmeti ve personeli seçer</li>
                <li>Müşteri adını ve telefonunu yazar</li>
              </ul>
            </div>
            <div className="lp-voice-shot" data-reveal>
              <PhoneShot
                src="/media/app/sesle.webp"
                alt="İşletme uygulamasında Sesle randevu penceresi: örnek cümleler ve dinleme düğmesi"
                className="shot-voice"
              />
            </div>
          </div>
        </div>
      </section>

      {/* ===== NASIL ÇALIŞIR: üç adım ===== */}
      <section id="nasil" className="lp-sec lp-night lp-how">
        <div className="lp-in">
          <div className="lp-sec-head" data-reveal>
            <p className="lp-eyebrow">Nasıl çalışır</p>
            <h2 className="lp-h2">Üç adımda başlarsınız</h2>
          </div>
          <ol className="lp-steps">
            <li data-reveal>
              <span className="lp-step-n">1</span>
              <h3>QR kodunuzu aynaya asın</h3>
            </li>
            <li data-reveal>
              <span className="lp-step-n">2</span>
              <h3>Müşteri okutup saat seçsin</h3>
            </li>
            <li data-reveal>
              <span className="lp-step-n">3</span>
              <h3>Siz&nbsp;onaylayın hatırlatma&nbsp;gitsin</h3>
            </li>
          </ol>
        </div>
      </section>

      {/* ===== FARK: 4 adım / 2 adım (kısa) ===== */}
      <section id="neden" className="lp-sec lp-night lp-fark">
        <div className="lp-in">
          <div className="lp-sec-head" data-reveal>
            <h2 className="lp-h2">Müşteriniz yarıda&nbsp;bırakmasın</h2>
          </div>
          <div className="lp-paths">
            <div className="lp-path lp-path-old" data-reveal>
              <div className="lp-path-top">
                <span className="lp-path-name">Çoğu randevu uygulaması</span>
                <span className="lp-path-count">4 adım</span>
              </div>
              <ol>
                <li>Uygulamayı bulun, indirin</li>
                <li>Hesap açın, şifre belirleyin</li>
                <li>Telefonunuzu doğrulayın</li>
                <li>Sonunda saat seçin</li>
              </ol>
              <p className="lp-path-end">
                <Icon name="x" size={18} /> Çoğu müşteri yarıda bırakır, sizi arar.
              </p>
            </div>
            <div className="lp-path lp-path-new" data-reveal>
              <div className="lp-path-top">
                <span className="lp-path-name">{SITE_NAME}</span>
                <span className="lp-path-count">Sadece 2 adım</span>
              </div>
              <ol>
                <li>QR'ı okutun ya da linke dokunun</li>
                <li>Saati seçin, adınızı yazın</li>
              </ol>
              <p className="lp-path-end">
                <Icon name="check" size={18} /> Randevu isteği anında telefonunuza düşer.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== SON ÇAĞRI ===== */}
      <section className="lp-sec lp-night lp-end">
        <div className="lp-in" data-reveal>
          <h2 className="lp-h2">İlk ay bizden</h2>
          <p className="lp-end-lead">Beğenmezseniz hiçbir şey ödemezsiniz.</p>
          <a className="btn btn-primary btn-lg lp-cta" href={CTA_HREF} target="_blank" rel="noopener" data-cta="kapanis">
            {CTA_TEXT}
          </a>
        </div>
      </section>

      {/* ===== İLETİŞİM + SSS ===== */}
      <section id="iletisim" className="lp-sec lp-night lp-contact">
        <div className="lp-in">
          <div className="lp-contact-head" data-reveal>
            <h2 className="lp-h2">Bize ulaşın</h2>
            <p className="lp-lead">Kurulumda takıldınız mı, bir sorun mu var ya da önce görmek mi istiyorsunuz? Yazın, size dönelim. Aradığınız cevap aşağıdaki sorularda da olabilir.</p>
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
              <span className="lp-contact-title">Tanıtım isteyin</span>
              <span className="lp-contact-sub">İşletmenize uygun mu, birlikte bakalım.</span>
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
