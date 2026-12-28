import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';

import { CTA_HREF, CTA_TEXT } from '../core/cta';
import { prefersReducedMotion } from '../core/motion';
import { savedTokens } from '../core/storage';

const CUSTOMER_PREFIXES = ['/ara', '/b/', '/r/', '/randevularim'];

function isCustomerPath(pathname: string): boolean {
  return CUSTOMER_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

/**
 * İki modlu üst çubuk:
 * - Müşteri modu (/ara, /b/, /r/, /randevularim): marka + "Randevularım" sayacı.
 * - Tanıtım modu (diğer sayfalar): marka + bölüm bağlantıları + tek ana eylem (CTA).
 *   Mobilde (<860px) bağlantılar hamburger menüde açılır.
 */
export function Header() {
  const location = useLocation();
  // Logo: ana sayfadaysan (bir bölüme kaymış olsan da) en üste kayar; başka sayfadan gelince sayfa zaten üstten açılır
  const toTop = () => {
    if (location.pathname === '/') window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };
  const customer = isCustomerPath(location.pathname);
  const count = savedTokens().length;

  // Menü hangi adreste açıldıysa yalnız orada açık sayılır: sayfa (ya da #bölüm) değişince
  // ayrıca bir efekt gerekmeden kendiliğinden kapanır.
  const here = location.pathname + location.hash;
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === here;
  const setOpen = (v: boolean | ((prev: boolean) => boolean)) =>
    setOpenAt(((typeof v === 'function' ? v(open) : v) ? here : null));

  // Escape ile kapat
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenAt(null);
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  // Satış sayfasında menü hero fotoğrafının üstünde şeffaf durur; 40 px kaydırınca ya da menü açıkken dolu zemine geçer.
  const overlay = !customer && location.pathname === '/';
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    if (!overlay) return;
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [overlay]);

  if (customer) {
    return (
      <header className="navbar navbar-customer">
        <div className="container navbar-inner">
          <Link to="/" className="brand" aria-label="HadiBakıma ana sayfa" onClick={toTop}>
            <span className="brand-dot" aria-hidden="true">
              <img className="brand-img-dark" src="/brand-mark-dark.png" alt="" width={34} height={34} />
              <img className="brand-img-light" src="/brand-mark.png" alt="" width={34} height={34} />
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
          </div>
        </div>
      </header>
    );
  }

  const closeMenu = () => setOpen(false);

  return (
    <header className={`navbar${overlay ? ' navbar-overlay' : ''}${overlay && (solid || open) ? ' is-solid' : ''}`}>
      <div className="container navbar-inner">
        <Link to="/" className="brand" onClick={toTop}>
          <span className="brand-dot" aria-hidden="true">
            <img className="brand-img-dark" src="/brand-mark-dark.png" alt="" width={34} height={34} />
              <img className="brand-img-light" src="/brand-mark.png" alt="" width={34} height={34} />
          </span>
          <span>
            <span className="brand-hadi">Hadi</span>Bakıma
          </span>
        </Link>
        <nav className="nav-main" aria-label="Ana menü">
          <Link to="/#kendi-sayfaniz" className="nav-link yalniz-genis">
            Kendi sayfanız
          </Link>
          <Link to="/#nasil" className="nav-link">
            Nasıl çalışır
          </Link>
          <Link to="/#fiyat" className="nav-link">
            Fiyat
          </Link>
          {/* Soldakiler ana sayfanın bölümleri, sağdaki ayrı sayfa */}
          <span className="nav-ayrac" aria-hidden="true" />
          <Link to="/hakkimizda" className={`nav-link${location.pathname === '/hakkimizda' ? ' active' : ''}`}>
            Hakkımızda
          </Link>
        </nav>
        {/* Müşteri girişi: telefonda da menü açılmadan görünür. */}
        <Link to="/ara" className="nav-ara">
          Randevu alın
        </Link>
        <a className="btn btn-primary nav-cta" href={CTA_HREF} target="_blank" rel="noopener">
          {CTA_TEXT}
        </a>
        <button
          type="button"
          className="nav-toggle"
          aria-expanded={open}
          aria-controls="nav-drawer"
          aria-label={open ? 'Menüyü kapatın' : 'Menüyü açın'}
          onClick={() => setOpen((v) => !v)}
        >
          <span className="nav-toggle-bar" />
          <span className="nav-toggle-bar" />
          <span className="nav-toggle-bar" />
        </button>
      </div>
      {open ? (
        <div id="nav-drawer" className="nav-drawer">
          <p className="nav-grup">Ana sayfada</p>
          <Link to="/#nasil" className="nav-link" onClick={closeMenu}>
            Nasıl çalışır
          </Link>
          <Link to="/#fiyat" className="nav-link" onClick={closeMenu}>
            Fiyat
          </Link>
          <p className="nav-grup">Sayfalar</p>
          <Link
            to="/ara"
            className={`nav-link${location.pathname === '/ara' ? ' active' : ''}`}
            onClick={closeMenu}
          >
            Randevu alın
          </Link>
          <Link
            to="/hakkimizda"
            className={`nav-link${location.pathname === '/hakkimizda' ? ' active' : ''}`}
            onClick={closeMenu}
          >
            Hakkımızda
          </Link>
          <a className="btn btn-primary nav-cta" href={CTA_HREF} target="_blank" rel="noopener">
            {CTA_TEXT}
          </a>
        </div>
      ) : null}
    </header>
  );
}
