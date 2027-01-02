import { useEffect, useRef } from 'react';
import './FeatureGrid.css';

export function FeatureGrid() {
  const rootRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const steps = Array.from<HTMLElement>(root.querySelectorAll<HTMLElement>('[data-ft-step]'));
    const triggers = Array.from<HTMLButtonElement>(root.querySelectorAll<HTMLButtonElement>('[data-ft-trigger]'));
    const slides = Array.from<HTMLElement>(root.querySelectorAll<HTMLElement>('[data-ft-slide]'));
    const dots = Array.from<HTMLButtonElement>(root.querySelectorAll<HTMLButtonElement>('[data-ft-dot]'));
    const stepsList = root.querySelector<HTMLElement>('.ft-steps');
    const nodes = steps.map((step) => step.querySelector<HTMLElement>('.ft-node'));
    const rail = root.querySelector<HTMLElement>('.ft-rail');
    const railFill = root.querySelector<HTMLElement>('[data-ft-rail-fill]');
    const timelineCol = root.querySelector<HTMLElement>('.ft-timeline-col');

    if (!steps.length || !slides.length || !rail || !railFill || !timelineCol) {
      return;
    }
    // İç fonksiyonlarda daraltma kaybolmasın diye kesin tipli kopyalar
    const railEl: HTMLElement = rail;
    const fillEl: HTMLElement = railFill;
    const colEl: HTMLElement = timelineCol;

    const desktopMQ = window.matchMedia('(min-width: 900px)');
    const mobileMQ = window.matchMedia('(max-width: 899px)');
    const reducedMotionMQ = window.matchMedia('(prefers-reduced-motion: reduce)');
    let activeIndex = 0;
    let ticking = false;
    let railTop = 0;
    let railHeight = 1;
    let mobileObserver: IntersectionObserver | null = null;
    let cardRatios = steps.map(() => 0);

    function measureRail() {
      if (mobileMQ.matches) {
        return;
      }
      const colRect = colEl.getBoundingClientRect();
      const firstNode = nodes[0];
      const lastNode = nodes[nodes.length - 1];
      if (!firstNode || !lastNode) {
        return;
      }
      const firstRect = firstNode.getBoundingClientRect();
      const lastRect = lastNode.getBoundingClientRect();
      const startY = (firstRect.top - colRect.top) + firstRect.height / 2;
      const endY = (lastRect.top - colRect.top) + lastRect.height / 2;
      railTop = startY;
      railHeight = Math.max(1, endY - startY);
      railEl.style.top = railTop + 'px';
      railEl.style.bottom = 'auto';
      railEl.style.height = railHeight + 'px';
      updateRailFill(activeIndex);
    }

    function updateRailFill(index: number) {
      if (!desktopMQ.matches) {
        fillEl.style.transform = 'scaleY(1)';
        return;
      }
      const colRect = colEl.getBoundingClientRect();
      const targetNode = nodes[index];
      if (!targetNode) {
        return;
      }
      const nodeRect = targetNode.getBoundingClientRect();
      const nodeCenter = (nodeRect.top - colRect.top) + nodeRect.height / 2;
      const ratio = Math.min(1, Math.max(0, (nodeCenter - railTop) / railHeight));
      fillEl.style.transform = 'scaleY(' + ratio.toFixed(4) + ')';
    }

    function setActive(index: number) {
      if (index < 0 || index >= steps.length) {
        return;
      }
      activeIndex = index;

      steps.forEach((step, i) => {
        step.classList.toggle('ft-is-active', i === index);
      });

      triggers.forEach((trigger, i) => {
        if (i === index) {
          trigger.setAttribute('aria-current', 'step');
        } else {
          trigger.removeAttribute('aria-current');
        }
      });

      slides.forEach((slide, i) => {
        const isCurrent = i === index;
        slide.classList.toggle('ft-is-active', isCurrent);
        slide.setAttribute('aria-hidden', isCurrent ? 'false' : 'true');
      });

      dots.forEach((dot, i) => {
        const isCurrent = i === index;
        dot.classList.toggle('ft-is-active', isCurrent);
        if (isCurrent) {
          dot.setAttribute('aria-current', 'step');
        } else {
          dot.removeAttribute('aria-current');
        }
      });

      updateRailFill(index);
    }

    function setupMobileObserver() {
      if (mobileObserver) {
        mobileObserver.disconnect();
        mobileObserver = null;
      }

      if (!mobileMQ.matches || !stepsList || typeof IntersectionObserver === 'undefined') {
        return;
      }

      cardRatios = steps.map(() => 0);

      const observer = new IntersectionObserver(
        (entries) => {
          if (!mobileMQ.matches) {
            return;
          }

          entries.forEach((entry) => {
            const idx = steps.indexOf(entry.target as HTMLElement);
            if (idx !== -1) {
              cardRatios[idx] = entry.isIntersecting ? entry.intersectionRatio : 0;
            }
          });

          let bestIndex = activeIndex;
          let bestRatio = 0;
          for (let i = 0; i < cardRatios.length; i++) {
            if (cardRatios[i] > bestRatio) {
              bestRatio = cardRatios[i];
              bestIndex = i;
            }
          }

          if (bestRatio >= 0.5 && bestIndex !== activeIndex) {
            setActive(bestIndex);
          }
        },
        {
          root: stepsList,
          threshold: [0, 0.25, 0.5, 0.6, 0.75, 0.9, 1],
        }
      );

      mobileObserver = observer;

      steps.forEach((step) => {
        observer.observe(step);
      });
    }

    function computeActiveFromScroll() {
      if (!desktopMQ.matches) {
        return;
      }

      const viewportH = window.innerHeight;
      const lastStep = steps[steps.length - 1];
      const lastRect = lastStep.getBoundingClientRect();
      // Son kart ekrana tam yerleştiğinde telefon henüz yukarı kaçmadan 4. adım aktif olsun
      if (lastRect.bottom <= viewportH - 28 && lastRect.top < viewportH * 0.78) {
        if (steps.length - 1 !== activeIndex) {
          setActive(steps.length - 1);
        }
        return;
      }

      const focusY = viewportH * 0.52;
      let closestIndex = 0;
      let closestDistance = Infinity;

      steps.forEach((step, i) => {
        const rect = step.getBoundingClientRect();
        const centerY = rect.top + rect.height / 2;
        const dist = Math.abs(centerY - focusY);
        if (dist < closestDistance) {
          closestDistance = dist;
          closestIndex = i;
        }
      });

      if (closestIndex !== activeIndex) {
        setActive(closestIndex);
      }
    }

    function onScroll() {
      if (ticking) {
        return;
      }
      ticking = true;
      window.requestAnimationFrame(() => {
        ticking = false;
        computeActiveFromScroll();
      });
    }

    const triggerHandlers = triggers.map((trigger, index) => {
      const handler = () => {
        if (!desktopMQ.matches) {
          return;
        }
        setActive(index);
      };
      trigger.addEventListener('click', handler);
      return { trigger, handler };
    });

    const dotHandlers = dots.map((dot, index) => {
      const handler = () => {
        if (!mobileMQ.matches || !stepsList || !steps[index]) {
          return;
        }
        const listRect = stepsList.getBoundingClientRect();
        const stepRect = steps[index].getBoundingClientRect();
        const padLeft = parseFloat(window.getComputedStyle(stepsList).paddingLeft) || 0;
        const targetLeft = stepsList.scrollLeft + (stepRect.left - listRect.left) - padLeft;
        stepsList.scrollTo({
          left: Math.max(0, targetLeft),
          behavior: reducedMotionMQ.matches ? 'auto' : 'smooth',
        });
        setActive(index);
      };
      dot.addEventListener('click', handler);
      return { dot, handler };
    });

    const onResize = () => {
      measureRail();
      computeActiveFromScroll();
    };

    const onDesktopChange = () => {
      measureRail();
      computeActiveFromScroll();
    };

    const onMobileChange = () => {
      setupMobileObserver();
      measureRail();
      computeActiveFromScroll();
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    desktopMQ.addEventListener('change', onDesktopChange);
    mobileMQ.addEventListener('change', onMobileChange);

    let iptal = false;

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (iptal) {
          return;
        }
        measureRail();
        computeActiveFromScroll();
      });
    }

    measureRail();
    setActive(0);
    computeActiveFromScroll();
    setupMobileObserver();

    return () => {
      iptal = true;
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      desktopMQ.removeEventListener('change', onDesktopChange);
      mobileMQ.removeEventListener('change', onMobileChange);
      triggerHandlers.forEach(({ trigger, handler }) => {
        trigger.removeEventListener('click', handler);
      });
      dotHandlers.forEach(({ dot, handler }) => {
        dot.removeEventListener('click', handler);
      });
      if (mobileObserver) {
        mobileObserver.disconnect();
        mobileObserver = null;
      }
    };
  }, []);

  return (
    <section id="ozellikler" className="lp-deep ft-section" aria-labelledby="ft-section-title" ref={rootRef}>
      <div className="ft-container">
        <header className="ft-header" data-reveal>
          <p className="ft-eyebrow">Özellikler</p>
          <h2 id="ft-section-title" className="ft-title">Açılıştan kapanışa yanınızda</h2>
        </header>

        <div className="ft-layout">
          <div className="ft-timeline-col">
            <div className="ft-rail" aria-hidden="true">
              <div className="ft-rail-fill" data-ft-rail-fill />
            </div>

            <ol className="ft-steps">
              <li className="ft-step ft-is-active" data-ft-step="0">
                <span className="ft-node" aria-hidden="true" />
                <div className="ft-step-body">
                  <div className="ft-step-meta">
                    <span className="ft-step-num">01</span>
                    <span className="ft-step-sep" aria-hidden="true" />
                    <span className="ft-step-time">09.00</span>
                  </div>
                  <h3 className="ft-step-head">
                    <button type="button" className="ft-step-trigger" data-ft-trigger="0" aria-current="step">Ekibiniz hazır</button>
                  </h3>
                  <p className="ft-step-desc">Personelinizi davet edin, herkes kendi randevusunu kendi telefonunda görür</p>
                  <div className="ft-mobile-phone">
                    <div className="ft-phone">
                      <div className="ft-phone-screen">
                        <img
                          className="ft-phone-img"
                          src="/media/app/ekip.webp"
                          width={432}
                          height={960}
                          alt="HadiBakıma ekip yönetimi ekranı"
                          loading="lazy"
                          decoding="async"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </li>

              <li className="ft-step" data-ft-step="1">
                <span className="ft-node" aria-hidden="true" />
                <div className="ft-step-body">
                  <div className="ft-step-meta">
                    <span className="ft-step-num">02</span>
                    <span className="ft-step-sep" aria-hidden="true" />
                    <span className="ft-step-time">11.30</span>
                  </div>
                  <h3 className="ft-step-head">
                    <button type="button" className="ft-step-trigger" data-ft-trigger="1">Randevu elinizin altında</button>
                  </h3>
                  <p className="ft-step-desc">Bir dokunuşla müşteriyi arayın, WhatsApp ile hatırlatın ya da saati değiştirin</p>
                  <div className="ft-mobile-phone">
                    <div className="ft-phone">
                      <div className="ft-phone-screen">
                        <img
                          className="ft-phone-img"
                          src="/media/app/detay.webp"
                          width={432}
                          height={960}
                          alt="HadiBakıma randevu detay ekranı"
                          loading="lazy"
                          decoding="async"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </li>

              <li className="ft-step" data-ft-step="2">
                <span className="ft-node" aria-hidden="true" />
                <div className="ft-step-body">
                  <div className="ft-step-meta">
                    <span className="ft-step-num">03</span>
                    <span className="ft-step-sep" aria-hidden="true" />
                    <span className="ft-step-time">13.00</span>
                  </div>
                  <h3 className="ft-step-head">
                    <button type="button" className="ft-step-trigger" data-ft-trigger="2">Mola verin</button>
                  </h3>
                  <p className="ft-step-desc">Öğle arası, izin günü, bayram. Kapattığınız saate randevu alınmaz</p>
                  <div className="ft-mobile-phone">
                    <div className="ft-phone">
                      <div className="ft-phone-screen">
                        <img
                          className="ft-phone-img"
                          src="/media/app/mola.webp"
                          width={432}
                          height={960}
                          alt="HadiBakıma mola ve kapalı saat ekranı"
                          loading="lazy"
                          decoding="async"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </li>

              <li className="ft-step" data-ft-step="3">
                <span className="ft-node" aria-hidden="true" />
                <div className="ft-step-body">
                  <div className="ft-step-meta">
                    <span className="ft-step-num">04</span>
                    <span className="ft-step-sep" aria-hidden="true" />
                    <span className="ft-step-time">20.00</span>
                  </div>
                  <h3 className="ft-step-head">
                    <button type="button" className="ft-step-trigger" data-ft-trigger="3">Günü rakamlarla kapatın</button>
                    <span className="ft-badge">Pro</span>
                  </h3>
                  <p className="ft-step-desc">Ciro, en yoğun gün ve gelmeyen müşteriler tek ekranda</p>
                  <div className="ft-mobile-phone">
                    <div className="ft-phone">
                      <div className="ft-phone-screen">
                        <img
                          className="ft-phone-img"
                          src="/media/app/istatistik.webp"
                          width={432}
                          height={960}
                          alt="HadiBakıma günlük istatistik ekranı"
                          loading="lazy"
                          decoding="async"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            </ol>

            <div className="ft-dots" role="group" aria-label="Özellik adımları">
              <button type="button" className="ft-dot ft-is-active" data-ft-dot="0" aria-label="1. adım: Ekibiniz hazır" aria-current="step">
                <span className="ft-dot-pill" aria-hidden="true" />
              </button>
              <button type="button" className="ft-dot" data-ft-dot="1" aria-label="2. adım: Randevu elinizin altında">
                <span className="ft-dot-pill" aria-hidden="true" />
              </button>
              <button type="button" className="ft-dot" data-ft-dot="2" aria-label="3. adım: Mola verin">
                <span className="ft-dot-pill" aria-hidden="true" />
              </button>
              <button type="button" className="ft-dot" data-ft-dot="3" aria-label="4. adım: Günü rakamlarla kapatın">
                <span className="ft-dot-pill" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="ft-stage" aria-live="polite">
            <div className="ft-sticky">
              <div className="ft-phone">
                <div className="ft-phone-screen">
                  <div className="ft-phone-slide ft-is-active" data-ft-slide="0" aria-hidden="false">
                    <img
                      className="ft-phone-img"
                      src="/media/app/ekip.webp"
                      width={432}
                      height={960}
                      alt="HadiBakıma ekip yönetimi ekranı"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className="ft-phone-slide" data-ft-slide="1" aria-hidden="true">
                    <img
                      className="ft-phone-img"
                      src="/media/app/detay.webp"
                      width={432}
                      height={960}
                      alt="HadiBakıma randevu detay ekranı"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className="ft-phone-slide" data-ft-slide="2" aria-hidden="true">
                    <img
                      className="ft-phone-img"
                      src="/media/app/mola.webp"
                      width={432}
                      height={960}
                      alt="HadiBakıma mola ve kapalı saat ekranı"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                  <div className="ft-phone-slide" data-ft-slide="3" aria-hidden="true">
                    <img
                      className="ft-phone-img"
                      src="/media/app/istatistik.webp"
                      width={432}
                      height={960}
                      alt="HadiBakıma günlük istatistik ekranı"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
