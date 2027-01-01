import { Link } from 'react-router-dom';

import { useSeo } from '../core/seo';
import './ContactPolish.css';

/** Bilinmeyen adresler için markalı 404 sayfası. */
export function NotFoundPage() {
  useSeo({ title: 'Sayfa bulunamadı · HadiBakıma', noindex: true });

  return (
    <div className="nf-wrap">
      <div className="nf-card">
        <img
          src="/brand-mark-dark.png?v=3"
          alt=""
          width={48}
          height={48}
          className="nf-logo"
        />
        <span className="nf-code">404</span>
        <h1 className="nf-title">Sayfa bulunamadı</h1>
        <p className="nf-sub">
          Aradığınız adres taşınmış ya da hiç var olmamış olabilir.
        </p>
        <div className="nf-actions">
          <Link to="/" className="btn btn-primary">
            Ana sayfaya dönün
          </Link>
          <Link to="/ara" className="btn btn-secondary">
            Randevu alın
          </Link>
        </div>
        <Link to="/randevularim" className="nf-sublink">
          Randevularım
        </Link>
      </div>
    </div>
  );
}
