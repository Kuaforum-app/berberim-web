import { useState } from 'react';
import { basHarfler, kurulumHref } from '../core/kurulum';
import './KendiSayfaniz.css';

type TurAnahtar = 'kuafor' | 'guzellik' | 'spa';

type TurVerisi = {
  etiket: string;
  kapak: string;
  konum: string;
  hizmetler: { ad: string; sure: string }[];
};

const TURLER: Record<TurAnahtar, TurVerisi> = {
  kuafor: {
    etiket: 'Kuaför',
    kapak: '/media/tur-kuafor.webp',
    konum: '50% 24%',
    hizmetler: [
      { ad: 'Saç kesimi', sure: '45 dk' },
      { ad: 'Fön ve şekillendirme', sure: '30 dk' },
      { ad: 'Boya ve bakım', sure: '90 dk' },
    ],
  },
  guzellik: {
    etiket: 'Güzellik salonu',
    kapak: '/media/tur-guzellik.webp',
    konum: '50% 26%',
    hizmetler: [
      { ad: 'Cilt bakımı', sure: '60 dk' },
      { ad: 'Kaş ve kirpik bakımı', sure: '45 dk' },
      { ad: 'Manikür ve pedikür', sure: '60 dk' },
    ],
  },
  spa: {
    etiket: 'Masaj ve spa',
    kapak: '/media/tur-spa.webp',
    konum: '50% 30%',
    hizmetler: [
      { ad: 'Klasik masaj', sure: '60 dk' },
      { ad: 'Aromaterapi masajı', sure: '60 dk' },
      { ad: 'Sıcak taş bakımı', sure: '75 dk' },
    ],
  },
};

const VARSAYILAN_AD = 'İşletmenizin adı';

export function KendiSayfaniz() {
  const [ad, setAd] = useState('');
  const [tur, setTur] = useState<TurAnahtar>('kuafor');

  const temizAd = ad.trim().replace(/\s+/g, ' ');
  const gorunenAd = temizAd || VARSAYILAN_AD;
  const secili = TURLER[tur];

  const nameClass =
    'lp-onizle-p-name' +
    (temizAd.length === 0 ? ' lp-onizle-p-name--empty' : '') +
    (temizAd.length > 24 ? ' lp-onizle-p-name--long' : '');

  return (
    <section className="lp-onizle" id="onizleme" aria-labelledby="lp-onizle-baslik">
      <div className="lp-onizle-in" data-reveal>
        <div className="lp-onizle-grid">
          <div className="lp-onizle-head">
            <h2 className="lp-onizle-title" id="lp-onizle-baslik">Kendi sayfanızı görün</h2>
            <p className="lp-onizle-lead">İşletmenizin adını yazın, türünüzü seçin; müşterilerinizin göreceği sayfa anında şekillensin.</p>
          </div>

          <div className="lp-onizle-name">
            <label className="lp-onizle-label" htmlFor="lp-onizle-ad">İşletmenizin adı</label>
            <input
              className="lp-onizle-input"
              id="lp-onizle-ad"
              type="text"
              maxLength={64}
              autoComplete="off"
              spellCheck={false}
              placeholder="İşletmenizin adı"
              value={ad}
              onChange={(e) => setAd(e.target.value)}
            />
          </div>

          <fieldset className="lp-onizle-type">
            <legend className="lp-onizle-legend">İşletme türü</legend>
            <div className="lp-onizle-radios">
              {(Object.keys(TURLER) as TurAnahtar[]).map((anahtar) => (
                <div className="lp-onizle-radio-opt" key={anahtar}>
                  <input
                    className="lp-onizle-radio-input"
                    type="radio"
                    name="lp-onizle-tur"
                    id={'lp-onizle-tur-' + anahtar}
                    value={anahtar}
                    checked={tur === anahtar}
                    onChange={() => setTur(anahtar)}
                  />
                  <label className="lp-onizle-radio-label" htmlFor={'lp-onizle-tur-' + anahtar}>
                    <span className="lp-onizle-radio-dot" aria-hidden="true"></span>
                    <span>{TURLER[anahtar].etiket}</span>
                  </label>
                </div>
              ))}
            </div>
          </fieldset>

          <figure className="lp-onizle-stage">
            <div
              className="lp-onizle-phone"
              role="img"
              aria-label={`Örnek müşteri sayfası: ${gorunenAd}, ${secili.etiket}`}
            >
              <div className="lp-onizle-screen">
                <div className="lp-onizle-p-nav" aria-hidden="true">
                  <span className="lp-onizle-p-mark">HB</span>
                  <div className="lp-onizle-p-nav-links">
                    <span>Randevu alın</span>
                    <span>Randevularım</span>
                  </div>
                </div>

                <div className="lp-onizle-p-cover">
                  <img
                    className="lp-onizle-p-cover-img"
                    src={secili.kapak}
                    alt=""
                    loading="lazy"
                    decoding="async"
                    style={{ objectPosition: secili.konum }}
                  />
                  <svg className="lp-onizle-p-curve" viewBox="0 0 360 18" preserveAspectRatio="none" aria-hidden="true">
                    <path d="M0,10 Q95,18 200,9 T360,9 L360,18 L0,18 Z" fill="#f7ede6"></path>
                  </svg>
                </div>

                <div className="lp-onizle-p-head">
                  <div className="lp-onizle-p-avatar-row">
                    <div className="lp-onizle-p-avatar" aria-hidden="true">{basHarfler(temizAd)}</div>
                    <div className="lp-onizle-p-social" aria-hidden="true">
                      <span className="lp-onizle-p-circle">
                        <svg className="lp-onizle-p-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                          <rect x="3" y="3" width="18" height="18" rx="5"></rect>
                          <circle cx="12" cy="12" r="4"></circle>
                          <circle cx="17.5" cy="6.5" r="0.75" fill="currentColor" stroke="none"></circle>
                        </svg>
                      </span>
                      <span className="lp-onizle-p-circle">
                        <svg className="lp-onizle-p-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="18" cy="5" r="2.5"></circle>
                          <circle cx="6" cy="12" r="2.5"></circle>
                          <circle cx="18" cy="19" r="2.5"></circle>
                          <line x1="8.2" y1="10.8" x2="15.8" y2="6.2"></line>
                          <line x1="8.2" y1="13.2" x2="15.8" y2="17.8"></line>
                        </svg>
                      </span>
                    </div>
                  </div>

                  <p className={nameClass}>{gorunenAd}</p>
                  <p className="lp-onizle-p-cat">{secili.etiket}</p>

                  <div className="lp-onizle-p-actions" aria-hidden="true">
                    <span className="lp-onizle-p-act">
                      <svg className="lp-onizle-p-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                        <polygon points="3 11 22 2 13 21 11 13 3 11"></polygon>
                      </svg>
                      <span>Yol tarifi</span>
                    </span>
                    <span className="lp-onizle-p-act">
                      <svg className="lp-onizle-p-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                      </svg>
                      <span>Arayın</span>
                    </span>
                  </div>
                </div>

                <div className="lp-onizle-p-tabs" aria-hidden="true">
                  <span className="lp-onizle-p-tab">Hakkında</span>
                  <span className="lp-onizle-p-tab">Ekibimiz</span>
                  <span className="lp-onizle-p-tab lp-onizle-p-tab--active">Hizmetler</span>
                  <span className="lp-onizle-p-tab">Çalışmalar</span>
                </div>

                <div className="lp-onizle-p-body">
                  <div className="lp-onizle-p-card">
                    <div className="lp-onizle-p-card-head">
                      <span className="lp-onizle-p-card-title">Hizmetler</span>
                      <span className="lp-onizle-p-hours">09:00 – 20:00</span>
                    </div>
                    <ul className="lp-onizle-p-list">
                      {secili.hizmetler.map((hizmet, i) => (
                        <li className="lp-onizle-p-row" key={i}>
                          <span className="lp-onizle-p-srv">{hizmet.ad}</span>
                          <span className="lp-onizle-p-dur">{hizmet.sure}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="lp-onizle-p-bar" aria-hidden="true">
                    <div className="lp-onizle-p-bar-copy">
                      <span className="lp-onizle-p-bar-title">Randevu isteyin</span>
                      <span className="lp-onizle-p-bar-sub">En erken: Yarın 09:00</span>
                    </div>
                    <span className="lp-onizle-p-bar-arrow">
                      <svg className="lp-onizle-p-svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="5" y1="12" x2="19" y2="12"></line>
                        <polyline points="13 6 19 12 13 18"></polyline>
                      </svg>
                    </span>
                  </div>
                </div>
              </div>
            </div>
            <figcaption className="lp-onizle-caption">Örnek önizleme. Hizmet ve saatler temsilidir.</figcaption>
          </figure>

          <div className="lp-onizle-offer">
            <h3 className="lp-onizle-offer-title">Kurulumu biz yapalım</h3>
            <p className="lp-onizle-offer-text">Hizmetlerinizi ve fotoğraflarınızı WhatsApp'tan gönderin, sayfanızı biz hazırlayalım.</p>
            <a
              className="lp-onizle-cta"
              href={kurulumHref(ad, secili.etiket)}
              data-cta="onizleme"
              target="_blank"
              rel="noopener noreferrer"
            >
              <span>Ücretsiz kurulum isteyin</span>
              <svg className="lp-onizle-cta-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <line x1="5" y1="12" x2="19" y2="12"></line>
                <polyline points="13 6 19 12 13 18"></polyline>
              </svg>
            </a>
            <p className="lp-onizle-cta-note">İlk ay ücretsiz. Taahhüt yok.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
