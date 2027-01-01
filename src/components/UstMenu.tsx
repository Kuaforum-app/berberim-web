import './UstMenu.css';
import './UstMenuMasaustu.css';

import { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

import { CTA_HREF, CTA_TEXT } from '../core/cta';
import { prefersReducedMotion } from '../core/motion';
import { TURLER } from '../core/turVeri';
import { TemaDugmesi } from './TemaDugmesi';

/* ── Sabit SVG bileşenleri ── */

function OkSag({ size = 14, strokeWidth = 1.9, className }: { size?: number; strokeWidth?: number; className?: string }) {
  return (
    <svg className={className} width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14" />
      <path d="M13 6l6 6-6 6" />
    </svg>
  );
}

function OkAsagi({ size = 14 }: { size?: number }) {
  return (
    <svg className="um-onpage-link-arrow" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 5v14" />
      <path d="M6 13l6 6 6-6" />
    </svg>
  );
}

function Takvim() {
  return (
    <svg width={20} height={20} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round">
      <rect x={3} y={4} width={18} height={17} rx={2.5} />
      <path d="M8 2v4M16 2v4M3 10h18" />
      <path d="M9.5 15.2l1.7 1.7 3.5-3.6" />
    </svg>
  );
}

/* ── Bileşen ── */

export function UstMenu() {
  const location = useLocation();
  const toggleRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  const toTop = () => {
    if (location.pathname === '/') window.scrollTo({ top: 0, behavior: prefersReducedMotion() ? 'auto' : 'smooth' });
  };

  // Menü hangi adreste açıldıysa yalnız orada açık sayılır: sayfa (ya da #bölüm) değişince kendiliğinden kapanır.
  const here = location.pathname + location.hash;
  const [openAt, setOpenAt] = useState<string | null>(null);
  const open = openAt === here;
  const setOpen = (v: boolean | ((prev: boolean) => boolean)) =>
    setOpenAt(((typeof v === 'function' ? v(open) : v) ? here : null));

  // Satış sayfasında menü hero fotoğrafının üstünde şeffaf durur; 40 px kaydırınca ya da menü açıkken dolu zemine geçer.
  const overlay = location.pathname === '/';
  const [solid, setSolid] = useState(false);
  useEffect(() => {
    if (!overlay) return;
    const onScroll = () => setSolid(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [overlay]);

  // Body kilidi + Escape + odak tuzağı
  useEffect(() => {
    if (!open) return;

    const scrollbarWidth = window.innerWidth - document.documentElement.clientWidth;
    if (scrollbarWidth > 0) {
      document.documentElement.style.setProperty('--scrollbar-comp', scrollbarWidth + 'px');
    }
    document.body.classList.add('um-kilit');

    const getVisibleLinks = (): HTMLElement[] => {
      if (!panelRef.current) return [];
      const nodes = panelRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      const visible: HTMLElement[] = [];
      for (const el of nodes) {
        if (el.getClientRects().length > 0) visible.push(el);
      }
      return visible;
    };

    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        setOpenAt(null);
        toggleRef.current?.focus();
        return;
      }
      if (e.key === 'Tab') {
        const links = getVisibleLinks();
        if (links.length === 0) return;
        const first = links[0];
        const last = links[links.length - 1];
        const active = document.activeElement;

        if (e.shiftKey) {
          if (active === toggleRef.current) {
            e.preventDefault();
            last.focus();
          } else if (active === first) {
            e.preventDefault();
            toggleRef.current?.focus();
          } else if (!links.includes(active as HTMLElement)) {
            e.preventDefault();
            last.focus();
          }
        } else {
          if (active === toggleRef.current) {
            e.preventDefault();
            first.focus();
          } else if (active === last) {
            e.preventDefault();
            toggleRef.current?.focus();
          } else if (!links.includes(active as HTMLElement)) {
            e.preventDefault();
            first.focus();
          }
        }
      }
    };

    document.addEventListener('keydown', onKey);

    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.classList.remove('um-kilit');
      document.documentElement.style.setProperty('--scrollbar-comp', '0px');
    };
  }, [open]);

  const closeMenu = () => setOpen(false);
  const isCurrent = (path: string) => location.pathname === path;

  return (
    <>
      <header className={`navbar um${overlay ? ' navbar-overlay' : ''}${overlay && (solid || open) ? ' is-solid' : ''}${open ? ' is-menu-open' : ''}`}>
        <div className="um-header-inner">
          <button
            ref={toggleRef}
            type="button"
            className="um-menu-toggle"
            aria-expanded={open}
            aria-controls="site-menu"
            aria-label={open ? 'Menüyü kapatın' : 'Menüyü açın'}
            onClick={() => setOpen((v) => !v)}
          >
            <span className="um-menu-icon" aria-hidden="true">
              <span />
              <span />
              <span />
            </span>
            <span className="um-menu-toggle-label">{open ? 'Kapat' : 'Menü'}</span>
          </button>

          <Link
            to="/"
            className="um-brand-link"
            aria-label="HadiBakıma ana sayfa"
            onClick={() => { closeMenu(); toTop(); }}
          >
            <img src="/brand-mark-dark.png?v=3" alt="" width={29} height={29} className="um-brand-badge" />
            <span className="um-brand-wordmark">
              <span className="um-brand-wordmark-accent">Hadi</span><span className="um-brand-wordmark-main">Bakıma</span>
            </span>
          </Link>

          <nav className="um-desktop-nav" aria-label="Ana gezinme">
            <Link to="/#nasil" className="um-desktop-link" onClick={closeMenu}>Nasıl çalışır</Link>
            <Link to="/#kendi-sayfaniz" className="um-desktop-link" onClick={closeMenu}>Kendi sayfanızı görün</Link>
            <Link to="/#fiyat" className="um-desktop-link" onClick={closeMenu}>Fiyatlar</Link>
            <Link to="/ara" className="um-desktop-link" onClick={closeMenu} aria-current={isCurrent('/ara') ? 'page' : undefined}>Randevu alın</Link>
          </nav>

          <div className="um-right-actions">
            <TemaDugmesi className="um-desktop-theme" />
            <a href={CTA_HREF} target="_blank" rel="noopener" className="um-header-cta" aria-label={CTA_TEXT}>
              <span className="um-header-cta-full">{CTA_TEXT}</span>
              <span className="um-header-cta-short"><span>Ücretsiz</span> <span>deneyin</span></span>
            </a>
          </div>
        </div>
      </header>

      <div
        className={`um-perde${open ? ' is-open' : ''}`}
        aria-hidden="true"
        onClick={closeMenu}
      />

      <div
        ref={panelRef}
        id="site-menu"
        className={`um-panel${open ? ' is-open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label="Site menüsü"
        aria-hidden={!open}
        inert={!open}
      >
        <nav className="um-menu-inner" aria-label="Ana gezinme">
          <div className="um-menu-layout">

            <section className="um-menu-pages-zone" aria-labelledby="um-menu-pages-heading">
              <div className="um-menu-group-header">
                <span className="um-menu-group-label" id="um-menu-pages-heading">
                  <span className="um-menu-group-dot um-menu-group-dot--page" aria-hidden="true" />
                  Sayfalar
                </span>
              </div>

              <Link
                to="/ara"
                className="um-booking-spotlight"
                onClick={closeMenu}
                aria-current={isCurrent('/ara') ? 'page' : undefined}
              >
                <span className="um-booking-spotlight-icon" aria-hidden="true">
                  <Takvim />
                </span>
                <span className="um-booking-spotlight-body">
                  <span className="um-booking-spotlight-title">Randevu alın</span>
                </span>
                <span className="um-booking-spotlight-arrow" aria-hidden="true">
                  <OkSag size={15} strokeWidth={2.2} />
                </span>
              </Link>

              <ul className="um-pages-list">
                {TURLER.map((t) => (
                  <li key={t.anahtar}>
                    <Link
                      to={t.yol}
                      className="um-page-tile"
                      onClick={closeMenu}
                      aria-current={isCurrent(t.yol) ? 'page' : undefined}
                    >
                      <span className="um-page-tile-text">{t.ad}</span>
                      <OkSag size={14} className="um-page-tile-arrow" />
                    </Link>
                  </li>
                ))}
                <li className="um-pages-list-about">
                  <Link
                    to="/hakkimizda"
                    className="um-page-tile um-page-tile--about"
                    onClick={closeMenu}
                    aria-current={isCurrent('/hakkimizda') ? 'page' : undefined}
                  >
                    <span className="um-page-tile-text">Hakkımızda</span>
                    <OkSag size={14} className="um-page-tile-arrow" />
                  </Link>
                </li>
              </ul>
            </section>

            <section className="um-menu-onpage-card" aria-labelledby="um-menu-onpage-heading">
              <div>
                <div className="um-menu-group-header">
                  <span className="um-menu-group-label" id="um-menu-onpage-heading">
                    <span className="um-menu-group-dot" aria-hidden="true" />
                    Ana sayfada
                  </span>
                </div>

                <ul className="um-onpage-list">
                  <li className="um-genis">
                    <Link to="/#kendi-sayfaniz" className="um-onpage-link" onClick={closeMenu}>
                      <span>Kendi sayfanız</span>
                      <OkAsagi size={14} />
                    </Link>
                  </li>
                  <li>
                    <Link to="/#nasil" className="um-onpage-link" onClick={closeMenu}>
                      <span>Nasıl çalışır</span>
                      <OkAsagi size={14} />
                    </Link>
                  </li>
                  <li>
                    <Link to="/#fiyat" className="um-onpage-link" onClick={closeMenu}>
                      <span>Fiyat</span>
                      <OkAsagi size={14} />
                    </Link>
                  </li>
                </ul>
              </div>

              <div className="um-menu-cta-block">
                <TemaDugmesi showLabel className="um-menu-theme-btn" />
                <a href={CTA_HREF} target="_blank" rel="noopener" className="um-cta-button">
                  {CTA_TEXT}
                </a>
              </div>
            </section>

          </div>
        </nav>
      </div>
    </>
  );
}
