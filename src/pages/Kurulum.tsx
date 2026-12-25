import { CTA_HREF, CTA_TEXT } from '../core/cta';

// "Kurulumu biz yapıyoruz": bilgisayar ve telefon düzeni ortak kullanır. Stiller AnaAkis.css (.ak içinde çalışır).
export function Kurulum() {
  return (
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
  );
}
