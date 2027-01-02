import { useEffect, useRef, useState } from 'react';

type Adim = 'istekler' | 'onay' | 'bugun';

const ADIM_LIST: readonly Adim[] = ['istekler', 'onay', 'bugun'];

const CAPTIONS: Record<Adim, string> = {
  istekler: 'Müşteriden gelen istek ekranı.',
  onay: 'Süre belirleme ve onay ekranı.',
  bugun: 'Günlük randevu ve ekip akışı.',
};

/**
 * Sahne 3 (masaüstü): 3 adımlı "Bir randevu böyle geçer" akışı.
 * Ortada yapışkan telefon, sağda ve solda sırayla açılan 3 kart.
 */
export function TekTelefon() {
  const [adim, setAdim] = useState<Adim>('istekler');
  const adimRef = useRef<Adim>(adim);
  useEffect(() => {
    adimRef.current = adim;
  }, [adim]);

  const sahneRef = useRef<HTMLDivElement>(null);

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
        if (lastRect.bottom <= window.innerHeight - 36 && lastRect.top < window.innerHeight * 0.72) {
          bestStep = lastEl.dataset.phoneStep as Adim;
          bestDist = 0;
        }
      }

      if (bestDist > 0) {
        stepElements.forEach((el) => {
          const copyEl = el.querySelector<HTMLElement>('.ak-moment-copy') || el;
          const rect = copyEl.getBoundingClientRect();
          const center = rect.top + rect.height * 0.5;
          const dist = Math.abs(center - focalY);
          if (dist < bestDist) {
            bestDist = dist;
            bestStep = el.dataset.phoneStep as Adim;
          }
        });
      }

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
      if (rAFId !== null) window.cancelAnimationFrame(rAFId);
    };
  }, []);

  return (
    <div className="ak-journey-stage is-business-mode" id="journeyStage" ref={sahneRef}>
      <div className="ak-journey-phone-track">
        <div className="ak-journey-phone-sticky" id="stickyPhoneWrap">
          <div className="ak-phone-frame" role="region" aria-label="HadiBakıma telefon ekranı">
            <div className="ak-phone-notch" aria-hidden="true" />
            <div className="ak-phone-screen" id="phoneScreen">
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
                />
              ))}
            </div>
            <p className="ak-phone-caption" id="phoneCaption">
              {CAPTIONS[adim]}
            </p>
          </div>
        </div>
      </div>

      <div className="ak-journey-sections">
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
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setAdim('istekler');
                    }
                  }}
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
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setAdim('onay');
                    }
                  }}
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
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setAdim('bugun');
                    }
                  }}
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
