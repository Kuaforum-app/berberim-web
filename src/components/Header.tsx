import { Link, NavLink, useLocation } from 'react-router-dom';

import { prefersReducedMotion } from '../core/motion';
import { savedTokens } from '../core/storage';
import { TemaDugmesi } from './TemaDugmesi';
import { UstMenu } from './UstMenu';

const CUSTOMER_PREFIXES = ['/ara', '/b/', '/r/', '/randevularim'];

function isCustomerPath(pathname: string): boolean {
  return CUSTOMER_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

/**
 * İki modlu üst çubuk:
 * - Müşteri modu (/ara, /b/, /r/, /randevularim): marka + "Randevularım" sayacı.
 * - Tanıtım modu (diğer sayfalar): UstMenu bileşenine devredilir.
 */
export function Header() {
  const location = useLocation();
  // Logo: ana sayfadaysan (bir bölüme kaymış olsan da) en üste kayar; başka sayfadan gelince sayfa zaten üstten açılır
  const toTop = () => {
    if (location.pathname === '/') window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };
  const customer = isCustomerPath(location.pathname);
  const count = savedTokens().length;

  if (!customer) {
    return <UstMenu />;
  }

  return (
    <header className="navbar navbar-customer">
      <div className="container navbar-inner">
        <Link to="/" className="brand" aria-label="HadiBakıma ana sayfa" onClick={toTop}>
          <span className="brand-dot" aria-hidden="true">
            <img className="brand-img-dark" src="/brand-mark-dark.png?v=3" alt="" width={34} height={34} />
            <img className="brand-img-light" src="/brand-mark.png?v=3" alt="" width={34} height={34} />
          </span>
          <span className="brand-text">
            <span className="brand-hadi">Hadi</span>Bakıma
          </span>
        </Link>
        {/* Müşteri her sayfadan randevu almaya (tür seçimine) tek dokunuşla döner; satış sayfasına uğramaz. */}
        <div className="nav-customer">
          <NavLink to="/ara" end className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            Randevu alın
          </NavLink>
          <NavLink to="/randevularim" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
            Randevularım{count > 0 ? <span className="nav-count">{count}</span> : null}
          </NavLink>
          <TemaDugmesi />
        </div>
      </div>
    </header>
  );
}
