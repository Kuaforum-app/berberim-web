import { useState } from 'react';
import { CTA_HREF, CTA_TEXT } from '../core/cta';
import './UygulamaTuru.css';

interface TourModule {
  key: string;
  tab: string;
  badge: string;
  title: string;
  desc: string;
  bullets: [string, string][];
  img: string;
  alt: string;
}

const MODULES: TourModule[] = [
  {
    key: 'kasa',
    tab: 'Kasa & CSV',
    badge: 'KASA · GELİR & GİDER',
    title: 'Net kasanız ve giderleriniz her an elinizde',
    desc: 'Tamamlanan randevuların geliri kasaya otomatik yansır; kira, boya, malzeme giderlerinizi ve ürün satışlarınızı saniyeler içinde ekleyin.',
    bullets: [
      ['Otomatik randevu geliri:', 'Günlük, haftalık, aylık ve 3 aylık net kasa anında hesaplanır.'],
      ['Excel / CSV & WhatsApp:', 'Muhasebecinize veya kendinize tek dokunuşla tablo ya da özet paylaşın.'],
      ['Paket alacağı takibi:', 'Seans paketlerinden bekleyen toplam alacağınızı tek satırda görün.'],
    ],
    img: '/media/app/kasa.webp',
    alt: 'HadiBakıma Kasa, gelir-gider ve CSV dışa aktarma ekranı',
  },
  {
    key: 'seans',
    tab: 'Seans Paketleri',
    badge: 'SEANS & PAKET TAKİBİ',
    title: 'Çoklu seans ve bakım paketlerini deftersiz yönetin',
    desc: 'Lazer epilasyon, cilt yenileme veya keratin kürü gibi çoklu seanslarda hangi müşteri kaçıncı seansta, ne kadar ödeme kaldı anında görün.',
    bullets: [
      ['Tek dokunuşla +1 seans:', 'Müşteri geldikçe seansı düşer, yanlışlıkla düşerseniz geri alırsınız.'],
      ['Ödenen & kalan tutar:', 'Kısmi ödemeleri takip edin, eksik ödemeler gözünüzden kaçmasın.'],
      ['Müşteri kartına bağlı:', 'Her müşterinin aktif ve tamamlanan paketleri kendi sayfasında durur.'],
    ],
    img: '/media/app/seans-paketleri.webp',
    alt: 'HadiBakıma Seans ve paket takibi ekranı',
  },
  {
    key: 'duyuru',
    tab: 'Toplu Duyuru',
    badge: 'TOPLU DUYURU & VİTRİN PANOSU',
    title: 'Bayram saatini ve yenilikleri tek yerden duyurun',
    desc: 'Hazır şablonla 10 saniyede duyuru oluşturun: hem online randevu sayfanızda yayınlansın hem de hedef kitlenize sırayla WhatsApp ile gönderin.',
    bullets: [
      ['Akıllı hedef kitle:', 'Tüm müşteriler, yaklaşan randevular, gecikenler veya düzenli müşteriler.'],
      ['Kişiye özel WhatsApp sırası:', 'Her müşteriye adıyla hitap eder, kime gittiğini otomatik işaretler.'],
      ['Vitrin duyuru panosu:', 'Belirlediğiniz süre dolunca vitrininizden kendiliğinden kalkar.'],
    ],
    img: '/media/app/toplu-duyuru.webp',
    alt: 'HadiBakıma Toplu duyuru ve müşteri bildirimleri ekranı',
  },
  {
    key: 'bugun',
    tab: 'Bugün & Widget',
    badge: 'GÜNLÜK AKIŞ & HIZ',
    title: 'Sabah açın, tüm gününüz tek ekranda aksın',
    desc: 'Sıradaki müşteriniz, günlük kazancınız, onay bekleyen istekler ve sesle randevu ekleme hepsi parmağınızın ucunda.',
    bullets: [
      ['Ana ekran widget’ı:', 'Uygulamayı açmadan sıradaki randevunuzu telefon ana ekranında görün.'],
      ['Sesle & tekrarlayan randevu:', 'Konuşarak randevu yazın veya haftalık/aylık seri oluşturun.'],
      ['Rehberden tek dokunuş:', 'Telefon numarasını elle yazmak yerine rehberinizden seçin.'],
    ],
    img: '/media/app/bugun.webp',
    alt: 'HadiBakıma Bugün ekranı ve günlük randevu akışı',
  },
  {
    key: 'takvim',
    tab: 'Takvim & Ekip',
    badge: 'EKİP & MOLA YÖNETİMİ',
    title: 'Tüm ekibiniz tek takvimde, çakışma sıfır',
    desc: 'Her personel kendi telefonunda kendi randevularını görür; öğle arası, izin günü veya bayramda kapattığınız saate randevu alınmaz.',
    bullets: [
      ['Kişi bazlı görünüm:', 'İşletme sahibi tüm ekibi görür, personel yalnız kendi takvimini.'],
      ['Tek dokunuşla mola:', 'Saat kapatın ya da mesaiyi erken bitirin; vitrin anında güncellenir.'],
      ['Konumlu WhatsApp hatırlatma:', '2 saat kala harita linki ve salon notunuzla hazır hatırlatma.'],
    ],
    img: '/media/app/takvim.webp',
    alt: 'HadiBakıma Takvim ve ekip yönetimi ekranı',
  },
  {
    key: 'istatistik',
    tab: 'İstatistik & Müşteri',
    badge: 'ANALİZ & BÜYÜME',
    title: 'Cironuzu net görün, geciken müşteriyi kaçırmayın',
    desc: 'Aylık ciro grafikleri, gelmeyen oranı, en yoğun günler ve otomatik müşteri analizi ile salonunuzu rakamlarla büyütün.',
    bullets: [
      ['Müşteri analizi & notlar:', 'Boya formülü notu, ziyaret aralığı ve geciken müşteriye geri çağırma.'],
      ['Aylık ciro ve yoğun günler:', 'Hangi gün en yoğun, hangi hizmet en çok tercih ediliyor net görün.'],
      ['Tek tıkla müşteri CSV:', 'Kayıtlı tüm müşteri listenizi istediğiniz an Excel uyumlu dışa aktarın.'],
    ],
    img: '/media/app/istatistik.webp',
    alt: 'HadiBakıma İstatistikler ve ciro takibi ekranı',
  },
];

/** Öneri 2 — Sekmeli Canlı Uygulama Turu (masaüstü + mobil ortak). */
export function UygulamaTuru() {
  const [active, setActive] = useState(0);
  const current = MODULES[active];

  return (
    <section id="moduller" className="ut-sec" aria-labelledby="ut-heading">
      <div className="ut-container">
        <div className="ut-head" data-reveal>
          <span className="ut-eyebrow">Sadece randevu değil, tam kapsamlı salon yönetimi</span>
          <h2 id="ut-heading" className="ut-title">
            Uygulamayı tek ekranda <em>canlı keşfedin</em>
          </h2>
          <p className="ut-lead">
            Kasa, seans paketleri, müşteri analizi ve toplu duyurular aynı uygulamada. Merak ettiğiniz modüle dokunun,
            gerçek ekranı inceleyin.
          </p>
        </div>

        <div className="ut-proof" data-reveal>
          <div className="ut-proof-item">
            <span className="ut-proof-num" aria-hidden="true">∞</span>
            <div>
              <strong>Sınırsız randevu, kota yok</strong>
              <span>Aylık randevu sınırı veya sürpriz ek ücret çıkmaz</span>
            </div>
          </div>
          <div className="ut-proof-item">
            <span className="ut-proof-num" aria-hidden="true">0</span>
            <div>
              <strong>Müşteriye uygulama yok</strong>
              <span>QR okutur, 30 saniyede üye olmadan randevu ister</span>
            </div>
          </div>
          <div className="ut-proof-item">
            <span className="ut-proof-num" aria-hidden="true">5 dk</span>
            <div>
              <strong>Anahtar teslim kurulum</strong>
              <span>Hizmetleriniz, ekibiniz ve QR afişiniz hemen hazır</span>
            </div>
          </div>
        </div>

        <div className="ut-box" data-reveal>
          <div className="ut-tabs" role="tablist" aria-label="Uygulama modülleri">
            {MODULES.map((m, idx) => (
              <button
                key={m.key}
                type="button"
                role="tab"
                id={`ut-tab-${m.key}`}
                aria-selected={active === idx}
                aria-controls={`ut-panel-${m.key}`}
                className={active === idx ? 'ut-tab on' : 'ut-tab'}
                onClick={() => setActive(idx)}
              >
                {m.tab}
              </button>
            ))}
          </div>

          <div
            className="ut-stage"
            role="tabpanel"
            id={`ut-panel-${current.key}`}
            aria-labelledby={`ut-tab-${current.key}`}
          >
            <div className="ut-copy">
              <span className="ut-badge">{current.badge}</span>
              <h3 className="ut-mod-title">{current.title}</h3>
              <p className="ut-mod-desc">{current.desc}</p>

              <ul className="ut-bullets">
                {current.bullets.map(([k, v]) => (
                  <li key={k}>
                    <strong>{k}</strong> {v}
                  </li>
                ))}
              </ul>

              <div className="ut-cta-row">
                <a className="ut-cta-btn" href={CTA_HREF} target="_blank" rel="noopener" data-cta="moduller">
                  {CTA_TEXT}
                </a>
                <span className="ut-cta-note">Tüm bu modüller uygulama içinde hazır</span>
              </div>
            </div>

            <div className="ut-phone-col">
              <div className="ut-phone">
                <div className="ut-phone-screen">
                  <img
                    key={current.key}
                    src={current.img}
                    alt={current.alt}
                    width={780}
                    height={1688}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
