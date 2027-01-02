import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { basHarfler } from '../core/kurulum';
import { HIZMETLER, TUR_LABELS, TUR_LIST } from '../core/ornekSayfa';
import type { Tur } from '../core/ornekSayfa';
import './KendiSayfanizOnizleme.css';

const COVER_ALT: Record<Tur, string> = {
  kuafor: 'Kuaför salonu kapak fotoğrafı',
  guzellik: 'Güzellik salonu kapak fotoğrafı',
  spa: 'Masaj ve spa kapak fotoğrafı',
};

/**
 * Sahne 4 (masaüstü): Fiyatlardan hemen önce ziyaretçinin kendi işletme adını yazıp
 * müşterisinin göreceği online randevu sayfasını canlı önizlediği bölüm.
 */
export function KendiSayfanizOnizleme() {
  const [ad, setAd] = useState('');
  const [tur, setTur] = useState<Tur>('kuafor');
  const phoneScreenRef = useRef<HTMLDivElement>(null);
  const previewAppRef = useRef<HTMLDivElement>(null);

  const gorunenAd = ad.trim().replace(/\s+/g, ' ') || 'İşletmenizin adı';
  const initials = basHarfler(gorunenAd);

  useEffect(() => {
    const screen = phoneScreenRef.current;
    const app = previewAppRef.current;
    if (!screen || !app) return;

    const syncScale = () => {
      const w = screen.clientWidth;
      if (w > 0) app.style.setProperty('--preview-scale', (w / 270).toFixed(4));
    };

    syncScale();
    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(syncScale);
      observer.observe(screen);
      return () => observer.disconnect();
    }
    window.addEventListener('resize', syncScale, { passive: true });
    return () => window.removeEventListener('resize', syncScale);
  }, []);

  const onAdChange = (e: ChangeEvent<HTMLInputElement>) => setAd(e.target.value);

  return (
    <section
      id="kendi-sayfaniz"
      className="ak-sec-preview ks-onizleme-sec"
      aria-labelledby="preview-heading"
    >
      <div className="ak-sec-preview-bg" aria-hidden="true">
        {TUR_LIST.map((t) => (
          <img
            key={t}
            className={t === tur ? 'is-active' : ''}
            data-bg-img={t}
            src={`/media/tur-${t}.webp`}
            alt=""
            loading="lazy"
          />
        ))}
      </div>
      <div className="ak-sec-preview-scrim" aria-hidden="true" />

      <div className="ak-container">
        <div className="ks-onizleme-grid">
          <div className="ak-preview-col" data-reveal>
            <span className="ks-onizleme-eyebrow">Sıra sizde · Canlı önizleme</span>
            <h2 id="preview-heading" className="ak-section-heading">
              Kendi sayfanızı görün
            </h2>
            <p className="ks-onizleme-lead">
              İşletmenizin adını yazın, müşterinizin QR okuttuğunda göreceği online randevu sayfası anında oluşsun.
            </p>

            <div className="ak-preview-form">
              <div className="ak-field-group">
                <label className="ak-field-label" htmlFor="biz-name">
                  İşletme adınız
                </label>
                <input
                  id="biz-name"
                  className="ak-field-input"
                  type="text"
                  maxLength={40}
                  placeholder="İşletmenizin adı"
                  autoComplete="off"
                  spellCheck={false}
                  value={ad}
                  onChange={onAdChange}
                />
              </div>

              <div className="ak-field-group">
                <span className="ak-field-label" id="biz-type-label">
                  İşletme türünüz
                </span>
                <div className="ak-type-group" role="group" aria-labelledby="biz-type-label">
                  {TUR_LIST.map((t) => (
                    <button
                      key={t}
                      type="button"
                      className="ak-type-btn"
                      data-type={t}
                      aria-pressed={tur === t}
                      onClick={() => setTur(t)}
                    >
                      {TUR_LABELS[t]}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          <div className="ks-onizleme-phone-col" data-reveal>
            <div className="ak-phone-frame" role="region" aria-label="Canlı işletme sayfası önizlemesi">
              <div className="ak-phone-notch" aria-hidden="true" />
              <div className="ak-phone-screen" ref={phoneScreenRef}>
                <div className="ak-phone-layer is-active" data-layer="preview">
                  <div className="ak-preview-viewport">
                    <div className="ak-preview-app" ref={previewAppRef}>
                      <div className="ak-preview-cover">
                        {TUR_LIST.map((t) => (
                          <img
                            key={t}
                            className={t === tur ? 'is-active' : ''}
                            data-cover-img={t}
                            src={`/media/tur-${t}.webp`}
                            alt={COVER_ALT[t]}
                          />
                        ))}
                      </div>
                      <div className="ak-preview-body">
                        <div className="ak-preview-avatar" aria-hidden="true">
                          {initials}
                        </div>
                        <div className="ak-preview-biz-name">{gorunenAd}</div>
                        <div className="ak-preview-biz-type">{TUR_LABELS[tur]}</div>
                        <ul className="ak-preview-services" aria-label="Temsili hizmet listesi">
                          {HIZMETLER[tur].map((hizmet, idx) => (
                            <li key={idx} className="ak-preview-service-item">
                              <span className="ak-preview-service-title">{hizmet.title}</span>
                              <span className="ak-preview-service-meta">{hizmet.meta}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="ak-preview-cta-bar">
                        <div className="ak-preview-cta-pill">Randevu isteyin</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
            <p className="ak-phone-caption">Örnek önizleme. Hizmet ve saatler temsilidir.</p>
          </div>
        </div>
      </div>
    </section>
  );
}
