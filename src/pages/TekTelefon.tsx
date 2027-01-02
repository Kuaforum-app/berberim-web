import { useEffect, useRef, useState, type ChangeEvent } from 'react';
import { basHarfler } from '../core/kurulum';
import { HIZMETLER, TUR_LABELS, TUR_LIST } from '../core/ornekSayfa';
import type { Tur } from '../core/ornekSayfa';

type Adim = 'preview' | 'istekler' | 'onay' | 'bugun';

const ADIM_LIST: readonly Adim[] = ['preview', 'istekler', 'onay', 'bugun'];

const COVER_ALT: Record<Tur, string> = {
  kuafor: 'Kuaför salonu kapak fotoğrafı',
  guzellik: 'Güzellik salonu kapak fotoğrafı',
  spa: 'Masaj ve spa kapak fotoğrafı',
};

const CAPTIONS: Record<Adim, string> = {
  preview: 'Örnek önizleme. Hizmet ve saatler temsilidir.',
  istekler: 'Müşteriden gelen istek ekranı.',
  onay: 'Süre belirleme ve onay ekranı.',
  bugun: 'Günlük randevu ve ekip akışı.',
};

export function TekTelefon() {
  const [ad, setAd] = useState('');
  const [tur, setTur] = useState<Tur>('kuafor');
  const [adim, setAdim] = useState<Adim>('preview');

  const adimRef = useRef<Adim>(adim);
  useEffect(() => {
    adimRef.current = adim;
  }, [adim]);

  const sahneRef = useRef<HTMLDivElement>(null);
  const phoneScreenRef = useRef<HTMLDivElement>(null);
  const previewAppRef = useRef<HTMLDivElement>(null);

  const gorunenAd = ad.trim().replace(/\s+/g, ' ') || 'İşletmenizin adı';
  const initials = basHarfler(gorunenAd);

  useEffect(() => {
    const screen = phoneScreenRef.current;
    const app = previewAppRef.current;
    if (!screen || !app) return;

    const syncPreviewScale = () => {
      const w = screen.clientWidth;
      if (w > 0) {
        app.style.setProperty('--preview-scale', (w / 270).toFixed(4));
      }
    };

    syncPreviewScale();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(syncPreviewScale);
      observer.observe(screen);
      return () => observer.disconnect();
    }

    const onResize = () => syncPreviewScale();
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    const stage = sahneRef.current;
    if (!stage) return;

    let rAFId: number | null = null;
    let ticking = false;

    const evaluateActiveStep = () => {
      rAFId = null;
      ticking = false;

      const stepElements = Array.from(stage.querySelectorAll<HTMLElement>('[data-phone-step]'));
      if (!stepElements.length) return;

      const isDesktop = window.innerWidth >= 1024;
      let focalY: number;

      const phoneFrame = stage.querySelector<HTMLElement>('.ak-phone-frame');
      if (isDesktop && phoneFrame) {
        const pRect = phoneFrame.getBoundingClientRect();
        focalY = pRect.top + pRect.height * 0.5;
      } else {
        focalY = isDesktop ? window.innerHeight * 0.48 : window.innerHeight * 0.64;
      }

      let bestStep: Adim = adimRef.current;
      let bestDist = Infinity;

      if (isDesktop) {
        const lastEl = stepElements[stepElements.length - 1];
        const lastCopy = lastEl.querySelector<HTMLElement>('.ak-moment-copy') || lastEl;
        const lastRect = lastCopy.getBoundingClientRect();
        // Son adım (Gününüz dolar) ekrana tam oturduğunda telefon yukarı kaçmadan aktifleşsin
        if (lastRect.bottom <= window.innerHeight - 36 && lastRect.top < window.innerHeight * 0.72) {
          bestStep = lastEl.dataset.phoneStep as Adim;
          bestDist = 0;
        }
      }

      if (bestDist > 0) stepElements.forEach((el) => {
        if (isDesktop) {
          const copyEl = el.querySelector<HTMLElement>('.ak-moment-copy, .ak-preview-col') || el;
          const cRect = copyEl.getBoundingClientRect();
          const center = cRect.top + cRect.height * 0.5;
          const dist = Math.abs(center - focalY);
          if (dist < bestDist) {
            bestDist = dist;
            bestStep = el.dataset.phoneStep as Adim;
          }
        } else {
          const rect = el.getBoundingClientRect();
          if (rect.top <= focalY && rect.bottom >= focalY) {
            bestStep = el.dataset.phoneStep as Adim;
            bestDist = 0;
          } else if (bestDist > 0) {
            const mCenter = rect.top + rect.height * 0.5;
            const mDist = Math.abs(mCenter - focalY);
            if (mDist < bestDist) {
              bestDist = mDist;
              bestStep = el.dataset.phoneStep as Adim;
            }
          }
        }
      });

      if (bestStep !== adimRef.current) {
        setAdim(bestStep);
      }
    };

    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        rAFId = window.requestAnimationFrame(evaluateActiveStep);
      }
    };

    rAFId = window.requestAnimationFrame(evaluateActiveStep);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rAFId !== null) {
        window.cancelAnimationFrame(rAFId);
      }
    };
  }, []);

  const onAdChange = (e: ChangeEvent<HTMLInputElement>) => {
    setAd(e.target.value);
    setAdim('preview');
  };

  const onTurSec = (t: Tur) => {
    setTur(t);
    setAdim('preview');
  };

  return (
    <div
      className={`ak-journey-stage ${adim !== 'preview' ? 'is-business-mode' : ''}`}
      id="journeyStage"
      ref={sahneRef}
    >
      <div className="ak-journey-phone-track">
        <div className="ak-journey-phone-sticky" id="stickyPhoneWrap">
          <div className="ak-dock-scene" aria-hidden="true">
            {TUR_LIST.map((t) => (
              <img
                key={t}
                className={`ak-dock-scene-img ${t === tur ? 'is-active' : ''}`}
                data-scene-img={t}
                src={`/media/tur-${t}.webp`}
                alt=""
              />
            ))}
          </div>

          <div className="ak-phone-frame" role="region" aria-label="HadiBakıma telefon ekranı">
            <div className="ak-phone-notch" aria-hidden="true"></div>
            <div className="ak-phone-screen" id="phoneScreen" ref={phoneScreenRef}>
              <div
                className={`ak-phone-layer ${adim === 'preview' ? 'is-active' : ''}`}
                data-layer="preview"
              >
                <div className="ak-preview-viewport">
                  <div className="ak-preview-app" id="previewApp" ref={previewAppRef}>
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
                      <div className="ak-preview-avatar" id="previewInitial" aria-hidden="true">
                        {initials}
                      </div>
                      <div className="ak-preview-biz-name" id="previewBizName">
                        {gorunenAd}
                      </div>
                      <div className="ak-preview-biz-type" id="previewBizType">
                        {TUR_LABELS[tur]}
                      </div>
                      <ul className="ak-preview-services" id="previewServices" aria-label="Temsili hizmet listesi">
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

              <div
                className={`ak-phone-layer ${adim === 'istekler' ? 'is-active' : ''}`}
                data-layer="istekler"
              >
                <img
                  className="ak-app-shot"
                  src="/media/app/istekler.webp"
                  alt="Gelen randevu istekleri ekranı"
                  width={432}
                  height={960}
                  loading="lazy"
                />
              </div>

              <div
                className={`ak-phone-layer ${adim === 'onay' ? 'is-active' : ''}`}
                data-layer="onay"
              >
                <img
                  className="ak-app-shot"
                  src="/media/app/onay.webp"
                  alt="Randevu süresi belirleme ve onay ekranı"
                  width={432}
                  height={960}
                  loading="lazy"
                />
              </div>

              <div
                className={`ak-phone-layer ${adim === 'bugun' ? 'is-active' : ''}`}
                data-layer="bugun"
              >
                <img
                  className="ak-app-shot"
                  src="/media/app/bugun.webp"
                  alt="Günlük randevu akışı ve ekip ekranı"
                  width={432}
                  height={960}
                  loading="lazy"
                />
              </div>
            </div>
          </div>

          <div className="ak-phone-meta">
            <div className="ak-phone-progress" aria-hidden="true">
              {ADIM_LIST.map((a) => (
                <span
                  key={a}
                  className={`ak-phone-progress-seg ${adim === a ? 'is-active' : ''}`}
                  data-seg={a}
                ></span>
              ))}
            </div>
            <p className="ak-phone-caption" id="phoneCaption">
              {CAPTIONS[adim]}
            </p>
          </div>
        </div>
      </div>

      <div className="ak-journey-sections">
        <section
          id="kendi-sayfaniz"
          className="ak-sec-preview"
          data-phone-step="preview"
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
              />
            ))}
          </div>
          <div className="ak-sec-preview-scrim" aria-hidden="true"></div>

          <div className="ak-container">
            <div className="ak-beat-grid">
              <div className="ak-preview-col" data-reveal>
                <h2 id="preview-heading" className="ak-section-heading">
                  Kendi sayfanızı görün
                </h2>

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
                          onClick={() => onTurSec(t)}
                        >
                          {TUR_LABELS[t]}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="nasil" className="ak-sec-journey" aria-labelledby="journey-heading">
          <div className="ak-container">
            <div className="ak-journey-intro" data-reveal>
              <div className="ak-journey-intro-inner">
                <h2 id="journey-heading" className="ak-section-heading">
                  Bir randevu böyle geçer
                </h2>
              </div>
            </div>

            <div className="ak-moment-list">
              <article
                className={`ak-moment-beat ${adim === 'istekler' ? 'is-active' : ''}`}
                data-phone-step="istekler"
                data-side="right"
              >
                <div
                  className="ak-moment-copy"
                  data-reveal
                  role="button"
                  tabIndex={0}
                  onClick={() => setAdim('istekler')}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setAdim('istekler'); } }}
                >
                  <span className="ak-moment-step">01 · İstek</span>
                  <h3 className="ak-moment-title">İstek gelir</h3>
                  <p className="ak-moment-text">
                    Müşteri hizmeti ve saati seçer, istek telefonunuza düşer.
                  </p>
                </div>
              </article>

              <article
                className={`ak-moment-beat ${adim === 'onay' ? 'is-active' : ''}`}
                data-phone-step="onay"
                data-side="left"
              >
                <div
                  className="ak-moment-copy"
                  data-reveal
                  role="button"
                  tabIndex={0}
                  onClick={() => setAdim('onay')}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setAdim('onay'); } }}
                >
                  <span className="ak-moment-step">02 · Onay</span>
                  <h3 className="ak-moment-title">Onaylarsınız</h3>
                  <p className="ak-moment-text">
                    Süreyi siz belirlersiniz, tek dokunuş yeter.
                  </p>
                </div>
              </article>

              <article
                className={`ak-moment-beat ${adim === 'bugun' ? 'is-active' : ''}`}
                data-phone-step="bugun"
                data-side="right"
              >
                <div
                  className="ak-moment-copy"
                  data-reveal
                  role="button"
                  tabIndex={0}
                  onClick={() => setAdim('bugun')}
                  onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); setAdim('bugun'); } }}
                >
                  <span className="ak-moment-step">03 · Akış</span>
                  <h3 className="ak-moment-title">Gününüz dolar</h3>
                  <p className="ak-moment-text">
                    Sıradaki müşteri, molalar ve ekip aynı ekranda.
                  </p>
                </div>
              </article>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
