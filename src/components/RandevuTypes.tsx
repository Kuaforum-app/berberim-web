import type { SyntheticEvent } from 'react';
import { Link } from 'react-router-dom';
import '../styles/randevu-types.css';

function hideBroken(e: SyntheticEvent<HTMLImageElement>) {
  const target = e.currentTarget;
  target.parentElement?.classList.add('lp-photo-empty');
  target.remove();
}

const TYPES = [
  { to: '/ara?tur=kuafor', img: '/media/tur-kuafor.webp', label: 'Kuaför' },
  { to: '/ara?tur=guzellik', img: '/media/tur-guzellik.webp', label: 'Güzellik salonu' },
  { to: '/ara?tur=masaj', img: '/media/tur-spa.webp', label: 'Masaj ve spa' },
];

/**
 * Müşterinin "Randevu al" bölümü: üç fotoğraflı tür kartı. Satış sayfasının sonundan FE-262'de kaldırıldı, yalnız /ara'nın ilk
 * adımında aynısı kullanılır; karta dokununca /ara o türle açılır (cinsiyet → işletmeler → /b → randevu).
 * Stiller kendi dosyasında: styles/randevu-types.css (satış sayfasından ayrıldı, /ara tek başına kullanıyor).
 */
export function RandevuTypes({ asPage = false }: { asPage?: boolean }) {
  const Title = asPage ? 'h1' : 'h2';
  return (
    <section id="randevu-al" className="lp-types lp-randevu">
      <div className="lp-randevu-deco" aria-hidden="true">
        <span className="lp-spark s1">✦</span>
        <span className="lp-spark s2">✦</span>
        <span className="lp-spark s3">✦</span>
        <span className="lp-spark s4">✦</span>
      </div>
      <div className="lp-in">
        <div data-reveal>
          <Title className="lp-h2">Randevu alın</Title>
          <p className="lp-lead">Anlaşmalı olduğumuz işletmelerden şimdi randevunuzu alabilirsiniz. Ne için randevu istediğinizi seçin.</p>
        </div>
        <div className="lp-type-grid" data-reveal>
          {TYPES.map((t) => (
            <Link key={t.to} className="lp-type" to={t.to} aria-label={`${t.label}: randevu alın`}>
              <img src={t.img} alt="" loading="lazy" onError={hideBroken} />
              <div className="lp-type-shade" />
              <h3>{t.label}</h3>
              <span className="lp-type-go">Randevu alın →</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
