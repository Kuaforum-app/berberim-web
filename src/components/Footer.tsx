import { Link, useLocation } from 'react-router-dom';
import { legal } from '../core/legal';
import { TURLER } from '../core/turVeri';
import './Footer.css';

/** Telif yılı: sayfa yüklenirken bir kez (render içinde Date çağrısı lint uyarısı veriyor). */
const YEAR = new Date().getFullYear();

/** Her sayfanın altında: yasal metin bağlantıları; satış sayfasında (/) 4 sütunlu alt bilgi. */
export function Footer() {
  const location = useLocation();
  const isLanding = location.pathname === '/';

  if (!isLanding) {
    return (
      <footer className="site-footer">
        <div className="container">
          <Link to="/hakkimizda">Hakkımızda</Link>
          <span aria-hidden="true">·</span>
          <Link to="/iletisim">İletişim</Link>
          <span aria-hidden="true">·</span>
          <Link to="/gizlilik">Gizlilik ve KVKK</Link>
          <span aria-hidden="true">·</span>
          <Link to="/kullanim-kosullari">Kullanım koşulları</Link>
          <span aria-hidden="true">·</span>
          <Link to="/mesafeli-satis-sozlesmesi">Satış sözleşmesi</Link>
          <span aria-hidden="true">·</span>
          <Link to="/iptal-ve-iade">İptal ve iade</Link>
          <span aria-hidden="true">·</span>
          <span>© {YEAR} HadiBakıma</span>
        </div>
      </footer>
    );
  }

  return (
    <footer className="site-footer lp-footer">
      <div className="lp-in">
        <div className="lp-footer-grid">
          <div className="lp-footer-col">
            <Link to="/" className="brand" aria-label="HadiBakıma ana sayfa">
              <span className="brand-dot" aria-hidden="true">
                <img className="brand-img-dark" src="/brand-mark-dark.png?v=3" alt="" width={34} height={34} />
                <img className="brand-img-light" src="/brand-mark.png?v=3" alt="" width={34} height={34} />
              </span>
              <span>
                <span className="brand-hadi">Hadi</span>Bakıma
              </span>
            </Link>
            <p className="lp-footer-tagline">Kişisel bakım işletmeleri için randevu sistemi.</p>
          </div>

          <div className="lp-footer-col">
            <h2 className="lp-footer-heading">Ana sayfada</h2>
            <ul className="lp-footer-list">
              <li className="yalniz-genis"><Link to="/#kendi-sayfaniz">Kendi sayfanız</Link></li>
              <li><Link to="/#nasil">Nasıl çalışır</Link></li>
              <li><Link to="/#fiyat">Fiyat</Link></li>
            </ul>
            <h2 className="lp-footer-heading lp-footer-heading-alt">Sayfalar</h2>
            <ul className="lp-footer-list">
              <li><Link to="/ara">Randevu alın</Link></li>
              {TURLER.map((t) => (
                <li key={t.anahtar}><Link to={t.yol}>{t.ad}</Link></li>
              ))}
            </ul>
          </div>

          <div className="lp-footer-col">
            <h2 className="lp-footer-heading">Şirket</h2>
            <ul className="lp-footer-list">
              <li><Link to="/hakkimizda">Hakkımızda</Link></li>
              <li><Link to="/iletisim">İletişim</Link></li>
              <li><a href={`mailto:${legal.email}`}>{legal.email}</a></li>
              <li><a href={legal.phoneHref}>{legal.phone}</a></li>
            </ul>
          </div>

          <div className="lp-footer-col">
            <h2 className="lp-footer-heading">Yasal</h2>
            <ul className="lp-footer-list">
              <li><Link to="/gizlilik">Gizlilik ve KVKK</Link></li>
              <li><Link to="/kullanim-kosullari">Kullanım koşulları</Link></li>
              <li><Link to="/mesafeli-satis-sozlesmesi">Mesafeli satış sözleşmesi</Link></li>
              <li><Link to="/iptal-ve-iade">İptal ve iade</Link></li>
              <li><Link to="/hesap-silme">Hesap silme</Link></li>
            </ul>
          </div>
        </div>
        <div className="lp-footer-bottom">
          <span>© {YEAR} HadiBakıma</span>
          <img
            className="lp-footer-cards"
            src="/media/iyzico-ile-ode.svg"
            alt="iyzico ile öde, Mastercard, Visa, American Express, Troy"
            width={456}
            height={32}
            loading="lazy"
          />
        </div>
      </div>
    </footer>
  );
}
