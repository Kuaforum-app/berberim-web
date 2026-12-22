import { Link } from 'react-router-dom';
import { CTA_HREF, CTA_TEXT } from '../core/cta';
import '../styles/telefon.css';

/** Telefonda ana sayfadan ayrı deneme ekranına (/deneyin) giriş. */
export function DeneyinGirisi() {
  return (
    <section
      id="kendi-sayfaniz"
      className="tl tl-closing-section"
      aria-labelledby="sec-closing-title"
    >
      <img
        className="tl-closing-bg"
        src="/media/tur-kuafor.webp"
        alt=""
        width={768}
        height={1024}
        loading="lazy"
      />
      <div className="tl-closing-scrim" aria-hidden="true"></div>
      <div className="tl-closing-content">
        <h2 id="sec-closing-title" className="tl-section-heading">
          Kendi sayfanızı görün
        </h2>
        <p className="tl-closing-copy">
          İşletmenizin adını yazın, müşterinizin göreceği sayfa hemen açılsın.
        </p>
        <div className="tl-closing-actions">
          <Link to="/deneyin" className="tl-closing-primary-btn">
            Sayfamı göster
          </Link>
          <a
            href={CTA_HREF}
            target="_blank"
            rel="noopener"
            data-cta="deneyin-girisi"
            className="tl-closing-secondary-btn"
          >
            {CTA_TEXT}
          </a>
        </div>
      </div>
    </section>
  );
}
