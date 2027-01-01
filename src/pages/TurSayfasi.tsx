import { useEffect } from 'react';
import type { ComponentType } from 'react';
import { Link } from 'react-router-dom';

import { CTA_TEXT } from '../core/cta';
import { kurulumHref } from '../core/kurulum';
import { useSeo } from '../core/seo';
import { TURLER } from '../core/turVeri';
import type { TurAnahtar } from '../core/turVeri';
import { GuzellikEkrani, KuaforEkrani, NailEkrani, SpaEkrani } from './TurEkranlari';
import './TurSayfasi.css';

const EKRANLAR: Record<TurAnahtar, ComponentType> = {
  kuafor: KuaforEkrani,
  guzellik: GuzellikEkrani,
  spa: SpaEkrani,
  nail: NailEkrani,
};

export default function TurSayfasi({ tur }: { tur: TurAnahtar }) {
  const bilgi = TURLER.find((t) => t.anahtar === tur)!;
  const Ekran = EKRANLAR[tur];

  useSeo({ title: bilgi.baslik, description: bilgi.seo, path: bilgi.yol });

  useEffect(() => {
    const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', bilgi.temaRengi);
  }, [bilgi.temaRengi]);

  return (
    <div className="ts-sayfa" data-page={tur}>
      <header className="ts-topbar">
        <Link className="ts-brand" to="/" aria-label="HadiBakıma ana sayfa">
          <img className="ts-brand-logo" src="/brand-mark-dark.png?v=3" alt="" width={30} height={30} />
          <span className="ts-brand-wordmark">
            <em>Hadi</em>Bakıma
          </span>
        </Link>
        <span className="ts-trade-label">{bilgi.ad}</span>
      </header>

      <main className="ts-page-shell">
        <section className="ts-hero" aria-labelledby="heroTitle">
          <div className="ts-hero-copy">
            <h1 className="ts-hero-title" id="heroTitle">
              {bilgi.basVurgusuz}
              <span className="ts-hl-accent">{bilgi.basVurgulu}</span>
            </h1>
            <p className="ts-hero-lead">{bilgi.aciklama}</p>
            <a
              className="ts-cta-btn"
              href={kurulumHref('', bilgi.ad)}
              target="_blank"
              rel="noopener"
              data-cta={`tur-${tur}`}
            >
              <svg className="ts-cta-wa" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path
                  d="M12 2.5C6.75 2.5 2.5 6.75 2.5 12c0 1.75.47 3.39 1.3 4.8L2.5 21.5l4.85-1.27A9.45 9.45 0 0 0 12 21.5c5.25 0 9.5-4.25 9.5-9.5S17.25 2.5 12 2.5Z"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinejoin="round"
                />
                <path
                  d="M9.4 8.7c-.24-.52-.49-.53-.72-.54h-.61c-.22 0-.56.08-.85.4-.3.32-1.12 1.1-1.12 2.67s1.15 3.1 1.31 3.31c.16.22 2.22 3.55 5.47 4.83 2.71 1.07 3.26.86 3.85.8.59-.05 1.9-.77 2.17-1.52.27-.75.27-1.39.19-1.52-.08-.13-.29-.21-.61-.37-.32-.16-1.9-.94-2.19-1.04-.29-.11-.51-.16-.72.16-.21.32-.83 1.04-1.01 1.26-.19.21-.37.24-.69.08-.32-.16-1.35-.5-2.58-1.59-.95-.85-1.6-1.9-1.78-2.22-.19-.32-.02-.49.14-.65.14-.14.32-.37.48-.56.16-.19.21-.32.32-.53.11-.22.05-.4-.03-.56-.08-.16-.7-1.74-.98-2.37Z"
                  fill="currentColor"
                />
              </svg>
              <span>{CTA_TEXT}</span>
              <svg className="ts-cta-arrow" viewBox="0 0 16 16" fill="none" aria-hidden="true">
                <path
                  d="M3.5 8h9m0 0-3.5-3.5M12.5 8 9 11.5"
                  stroke="currentColor"
                  strokeWidth="1.7"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </a>
          </div>

          <div className="ts-hero-stage-wrap">
            <Ekran />
          </div>
        </section>
      </main>

      <footer className="ts-closing">
        <div className="ts-closing-inner">
          <ul className="ts-facts-list">
            <li>Müşteriniz uygulama indirmez</li>
            <li>Sayfanızı biz kurarız</li>
            <li>
              <Link className="ts-price-link" to="/#fiyat">
                İlk ay ücretsiz, sonra ayda 599 ₺'den başlar
              </Link>
            </li>
          </ul>

          <div className="ts-notes">
            <p>İşletme uygulaması şu an yalnız Android telefonlarda çalışır</p>
            <p>Ekranlar örnektir</p>
          </div>

          <div className="ts-closing-links">
            <nav className="ts-link-row" aria-label="Diğer işletme türleri">
              <span className="ts-link-row-label">Diğer işletme türleri:</span>
              <span className="ts-link-row">
                {TURLER.filter((t) => t.anahtar !== tur).map((t) => (
                  <Link key={t.anahtar} className="ts-text-link" to={t.yol}>
                    {t.ad}
                  </Link>
                ))}
              </span>
            </nav>

            <div className="ts-link-row">
              <span className="ts-link-row-label">Müşteri misiniz?</span>
              <Link className="ts-customer-link" to="/ara">
                İşletme arayın
              </Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
