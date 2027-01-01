import { useState } from 'react';
import { Icon } from '../components/Icon';
import { CTA_HREF, CTA_TEXT } from '../core/cta';
import { soruHref } from '../core/kurulum';
import './FiyatBolumu.css';

export function FiyatBolumu() {
  const [donem, setDonem] = useState<'aylik' | 'yillik'>('aylik');

  return (
    <section id="fiyat" className="ak-sec-pricing fb" aria-labelledby="pricing-heading">
      <div className="ak-container">
        <div className="fb-head" data-reveal>
          <div>
            <h2 id="pricing-heading" className="fb-title">Size uygun paketi seçin</h2>
            <p className="fb-lead">
              İlk ay ücretsiz · Aylıkta taahhüt yok · KDV dahil · Yıllık tek çekimde 2 ay bedava (yıllıkta iade yapılmaz)
            </p>
          </div>
          <div className="fb-toggle" role="group" aria-label="Ödeme dönemi">
            <button type="button" aria-pressed={donem === 'aylik'} onClick={() => setDonem('aylik')}>
              Aylık
            </button>
            <button type="button" aria-pressed={donem === 'yillik'} onClick={() => setDonem('yillik')}>
              Yıllık <span className="fb-save">2 ay bedava</span>
            </button>
          </div>
        </div>

        <div className="fb-bento" data-reveal>
          <article className="fb-card" aria-labelledby="paket-baslangic">
            <h3 id="paket-baslangic" className="fb-card-name">Başlangıç</h3>
            <div className="fb-price-row">
              <span className="fb-price">{donem === 'aylik' ? '599\u00a0₺' : '5.990\u00a0₺'}</span>
              <span className="fb-period">{donem === 'aylik' ? '/ ay' : '/ yıl'}</span>
            </div>
            <span className="fb-yr">
              {donem === 'aylik' ? 'Yıllık tek çekim 5.990\u00a0₺' : 'Tek çekim · 2 ay bedava'}
            </span>
            <a className="fb-cta" href={CTA_HREF} target="_blank" rel="noopener" data-cta="fiyat-baslangic">
              {CTA_TEXT}
            </a>
            <ul className="fb-feature-list">
              <li className="fb-feature-item"><Icon name="check" size={16} /><span><strong>2 personele kadar</strong></span></li>
              <li className="fb-feature-item"><Icon name="check" size={16} /><span>Sınırsız randevu · %0 komisyon</span></li>
              <li className="fb-feature-item"><Icon name="check" size={16} /><span>QR ve randevu sayfası</span></li>
              <li className="fb-feature-item"><Icon name="check" size={16} /><span>Müşteri kayıtları ve takvim</span></li>
              <li className="fb-feature-item"><Icon name="check" size={16} /><span>Portföyde video ve mola/mesai</span></li>
              <li className="fb-feature-item"><Icon name="check" size={16} /><span>Tek dokunuş WhatsApp hatırlatma</span></li>
            </ul>
          </article>

          <article className="fb-card fb-card-pro" aria-labelledby="paket-pro">
            <h3 id="paket-pro" className="fb-card-name">Pro</h3>
            <div className="fb-price-row">
              <span className="fb-price">{donem === 'aylik' ? '1.199\u00a0₺' : '11.990\u00a0₺'}</span>
              <span className="fb-period">{donem === 'aylik' ? '/ ay' : '/ yıl'}</span>
            </div>
            <span className="fb-yr">
              {donem === 'aylik' ? 'Yıllık tek çekim 11.990\u00a0₺' : 'Tek çekim · 2 ay bedava'}
            </span>
            <a className="fb-cta fb-cta-pro" href={CTA_HREF} target="_blank" rel="noopener" data-cta="fiyat-pro">
              {CTA_TEXT}
            </a>
            <p className="fb-plus-lead">Başlangıç’taki her şey +</p>
            <ul className="fb-feature-list">
              <li className="fb-feature-item"><Icon name="check" size={16} /><span><strong>Sınırsız personel</strong></span></li>
              <li className="fb-feature-item"><Icon name="check" size={16} /><span>Detaylı <strong>istatistik ve analiz</strong></span></li>
              <li className="fb-feature-item"><Icon name="check" size={16} /><span><strong>Sesle randevu</strong></span></li>
              <li className="fb-feature-item">
                <Icon name="check" size={16} />
                <span>Otomatik WhatsApp <span className="fb-note">(yakında)</span></span>
              </li>
            </ul>
          </article>

          <div className="fb-side">
            <article id="kurulum" className="fb-side-card fb-concierge" aria-labelledby="kurulum-baslik">
              <div>
                <span className="fb-sbadge">İki pakette de dahil</span>
                <h3 id="kurulum-baslik" className="fb-side-title">Kurulumu biz yapıyoruz</h3>
                <ol className="fb-steps">
                  <li><span className="fb-step-num" aria-hidden="true">01</span><span>Hizmet ve fotoğrafları WhatsApp’tan gönderin</span></li>
                  <li><span className="fb-step-num" aria-hidden="true">02</span><span>Vitrininizi eksiksiz hazırlayalım</span></li>
                  <li><span className="fb-step-num" aria-hidden="true">03</span><span>QR’ınızı asın, linkinizi paylaşın</span></li>
                </ol>
              </div>
              <div className="fb-free-row">
                <span>Ekstra kurulum ücreti</span>
                <strong>Ücretsiz</strong>
              </div>
            </article>

            <div className="fb-help-card">
              <strong>Hangi paket olsun?</strong>
              <p>Ekip sayınızı yazın, işletmenize en uygun planı 1 dakikada söyleyelim.</p>
              <a className="fb-help-btn" href={soruHref()} target="_blank" rel="noopener" data-cta="fiyat-soru">
                WhatsApp’tan yazın →
              </a>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
