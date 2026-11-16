import { Link, NavLink, useLocation } from 'react-router-dom';

import { savedTokens } from '../core/storage';

/** Sade üst çubuk: marka + "Randevularım" (bu cihazdan gönderilen istekler). */
export function Header() {
  // Sayfa değiştikçe yeniden çiz: yeni istek gönderilince sayaç güncellensin
  useLocation();
  const count = savedTokens().length;
  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="brand">
          <span className="brand-dot" aria-hidden="true">
            <img src="/brand-mark.png" alt="" width={28} height={28} />
          </span>
          <span>
            <span className="brand-hadi">Hadi</span>Bakıma
          </span>
        </Link>
        <NavLink to="/randevularim" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          Randevularım{count > 0 ? <span className="nav-count">{count}</span> : null}
        </NavLink>
      </div>
    </header>
  );
}
