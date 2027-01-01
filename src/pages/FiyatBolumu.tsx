import { Icon } from '../components/Icon';
import { CTA_HREF, CTA_TEXT } from '../core/cta';
import { KurulumKarti } from './KurulumKarti';
import { SoruSor } from './SoruSor';
import './FiyatBolumu.css';

const ORTAK: string[] = [
  'Sınırsız randevu',
  'QR ve randevu sayfası',
  'İstekler ve takvim',
  'Mola ve mesai',
  'Portföyde video',
  'Ücretsiz kurulum hizmeti',
];

const BASLANGIC: string[] = ['2 personele kadar'];

const PRO: { metin: string; not?: string }[] = [
  { metin: 'Sınırsız personel' },
  { metin: 'İstatistik' },
  { metin: 'Sesle randevu' },
  { metin: 'Otomatik WhatsApp onay ve hatırlatma', not: '(yakında)' },
];

export function FiyatBolumu() {
  return (
    <section id="fiyat" className="ak-sec-pricing fb" aria-labelledby="pricing-heading">
      <div className="ak-container">
        <div className="fb-layout">
          <div className="fb-aside" data-reveal>
            <div className="fb-header">
              <h2 id="pricing-heading" className="fb-title">Size uygun paketi seçin</h2>
              <p className="fb-lead">İlk ay ücretsiz. Aylık ödemede taahhüt yok. Fiyatlara KDV dahildir.</p>
            </div>

            <div className="fb-shared" aria-labelledby="ortak-baslik">
              <h3 id="ortak-baslik" className="fb-shared-title">İki pakette de</h3>
              <ul className="fb-feature-list">
                {ORTAK.map((m) => (
                  <li key={m} className="fb-feature-item">
                    <Icon name="check" size={16} />
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          <div className="fb-plans" data-reveal>
            <article className="fb-card" aria-labelledby="paket-baslangic">
              <h3 id="paket-baslangic" className="fb-card-name">Başlangıç</h3>

              <div className="fb-pricing">
                <div className="fb-price-row">
                  <span className="fb-price">599{'\u00a0'}₺</span>
                  <span className="fb-period">/ ay</span>
                </div>
                <div className="fb-annual">
                  <span>Yıllık</span>
                  <strong>5.990{'\u00a0'}₺</strong>
                </div>
              </div>

              <a className="fb-cta" href={CTA_HREF} target="_blank" rel="noopener" data-cta="fiyat-baslangic">{CTA_TEXT}</a>

              <hr className="fb-divider" />

              <ul className="fb-feature-list fb-card-features">
                {BASLANGIC.map((m) => (
                  <li key={m} className="fb-feature-item">
                    <Icon name="check" size={16} />
                    <span>{m}</span>
                  </li>
                ))}
              </ul>
            </article>

            <article className="fb-card fb-card-pro" aria-labelledby="paket-pro">
              <h3 id="paket-pro" className="fb-card-name">Pro</h3>

              <div className="fb-pricing">
                <div className="fb-price-row">
                  <span className="fb-price">1.199{'\u00a0'}₺</span>
                  <span className="fb-period">/ ay</span>
                </div>
                <div className="fb-annual">
                  <span>Yıllık</span>
                  <strong>11.990{'\u00a0'}₺</strong>
                </div>
              </div>

              <a className="fb-cta" href={CTA_HREF} target="_blank" rel="noopener" data-cta="fiyat-pro">{CTA_TEXT}</a>

              <hr className="fb-divider" />

              <ul className="fb-feature-list fb-card-features">
                {PRO.map((o) => (
                  <li key={o.metin} className="fb-feature-item">
                    <Icon name="check" size={16} />
                    <span>
                      {o.metin}
                      {o.not && <span className="fb-feature-note"> {o.not}</span>}
                    </span>
                  </li>
                ))}
              </ul>
            </article>

            <KurulumKarti />
          </div>
        </div>

        <div className="fb-footer" data-reveal>
          <p className="fb-terms">
            <span>Yıllık ödeme tek çekimdir, 2 ay bedavaya gelir.</span>
            <span>Yıllıkta ücret iadesi yapılmaz.</span>
          </p>
          <SoruSor metin="Hangi paket olsun diye kararsız mısınız?" yer="fiyat-soru" />
        </div>
      </div>
    </section>
  );
}
