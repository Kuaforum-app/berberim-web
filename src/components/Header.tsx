import { Link, NavLink, useLocation } from 'react-router-dom';

import { savedTokens } from '../core/storage';
import { Icon } from './Icon';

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
            <Icon name="scissors" size={16} />
          </span>
          HadiBakıma
        </Link>
        <NavLink to="/randevularim" className={({ isActive }) => `nav-link${isActive ? ' active' : ''}`}>
          Randevularım{count > 0 ? <span className="nav-count">{count}</span> : null}
        </NavLink>
      </div>
    </header>
  );
}
