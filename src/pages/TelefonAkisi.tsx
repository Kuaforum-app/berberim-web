import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { CTA_HREF, CTA_TEXT } from '../core/cta';
import { prefersReducedMotion } from '../core/motion';
import '../styles/telefon.css';

export function TelefonAkisi() {
  const [adim, setAdim] = useState<number>(0);
  const [sure, setSure] = useState<'30 dk' | '45 dk' | '1 saat'>('45 dk');
  const [isConfirming, setIsConfirming] = useState<boolean>(false);

  const trackRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([null, null, null]);
  const scrollRafRef = useRef<number | null>(null);
  const confirmTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const scrollToStep = (index: number) => {
    const card = cardRefs.current[index];
    const track = trackRef.current;
    if (!card || !track) return;

    const targetLeft = card.offsetLeft - (track.clientWidth - card.offsetWidth) / 2;
    const clampedLeft = targetLeft < 0 ? 0 : targetLeft;

    setAdim(index);
    track.scrollTo({
      left: clampedLeft,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    });
  };

  const syncStepFromScroll = () => {
    scrollRafRef.current = null;

    const track = trackRef.current;
    if (!track) return;

    const trackCenter = track.scrollLeft + track.clientWidth / 2;
    let closestIndex = 0;
    let closestDist = Infinity;

    for (let i = 0; i < cardRefs.current.length; i++) {
      const card = cardRefs.current[i];
      if (!card) continue;

      const cardCenter = card.offsetLeft + card.offsetWidth / 2;
      const dist = Math.abs(trackCenter - cardCenter);
      if (dist < closestDist) {
        closestDist = dist;
        closestIndex = i;
      }
    }

    setAdim(closestIndex);
  };

  const handleTrackScroll = () => {
    if (!scrollRafRef.current) {
      scrollRafRef.current = window.requestAnimationFrame(syncStepFromScroll);
    }
  };

  const handleDurationClick = (chosen: '30 dk' | '45 dk' | '1 saat') => {
    setSure(chosen);
  };

  const handleConfirmClick = () => {
    if (!prefersReducedMotion()) {
      setIsConfirming(true);
      confirmTimerRef.current = setTimeout(() => {
        setIsConfirming(false);
        scrollToStep(2);
      }, 140);
    } else {
      scrollToStep(2);
    }
  };

  useEffect(() => {
    return () => {
      if (scrollRafRef.current !== null) {
        window.cancelAnimationFrame(scrollRafRef.current);
        scrollRafRef.current = null;
      }
      if (confirmTimerRef.current !== null) {
        clearTimeout(confirmTimerRef.current);
        confirmTimerRef.current = null;
      }
    };
  }, []);

  const steps = [
    {
      title: 'İstek gelir',
      copy: 'Müşteri hizmeti ve saati seçer, istek telefonunuza düşer.',
      content: (
        <div className="tl-app-surface tl-app-surface-request">
          <div className="tl-appt-hero tl-appt-hero-request">
            <div className="tl-appt-req-top">
              <span className="tl-appt-time">10:30</span>
              <span className="tl-appt-price">400 ₺</span>
            </div>
            <div className="tl-appt-req-body">
              <div className="tl-appt-name">Emir Şahin</div>
              <div className="tl-appt-service">Saç + Sakal</div>
            </div>
          </div>
        </div>
      ),
    },
    {
      title: 'Onaylarsınız',
      copy: 'Süreyi siz belirlersiniz, tek dokunuş yeter.',
      content: (
        <div className="tl-app-surface">
          <div
            id="confirm-appt-hero"
            className={`tl-appt-hero is-confirming ${isConfirming ? 'is-confirmed-pulse' : ''}`}
          >
            <span className="tl-appt-time">10:30</span>
            <div className="tl-appt-name">Emir Şahin</div>
            <span className="tl-appt-price">400 ₺</span>
            <div className="tl-appt-service">Saç + Sakal</div>
          </div>

          <div className="tl-confirm-controls">
            <div
              className="tl-duration-group"
              role="group"
              aria-label="30 dk, 45 dk, 1 saat"
            >
              <button
                type="button"
                className="tl-duration-btn"
                data-duration="30 dk"
                aria-pressed={sure === '30 dk'}
                onClick={() => handleDurationClick('30 dk')}
              >
                30 dk
              </button>
              <button
                type="button"
                className="tl-duration-btn"
                data-duration="45 dk"
                aria-pressed={sure === '45 dk'}
                onClick={() => handleDurationClick('45 dk')}
              >
                45 dk
              </button>
              <button
                type="button"
                className="tl-duration-btn"
                data-duration="1 saat"
                aria-pressed={sure === '1 saat'}
                onClick={() => handleDurationClick('1 saat')}
              >
                1 saat
              </button>
            </div>

            <button
              type="button"
              id="confirm-btn"
              className="tl-confirm-btn"
              onClick={handleConfirmClick}
            >
              <svg
                width={18}
                height={18}
                viewBox="0 0 18 18"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M3.75 9.5L7.25 13L14.25 5.5"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <span>Onayla</span>
            </button>
          </div>
        </div>
      ),
    },
    {
      title: 'Gününüz dolar',
      copy: 'Sıradaki müşteri, molalar ve ekip aynı ekranda.',
      content: (
        <div className="tl-app-surface">
          <div className="tl-day-row">
            <span className="tl-day-row-time">09:30</span>
            <span className="tl-day-row-name">Oğuz Yıldız</span>
          </div>

          <div className="tl-appt-hero is-scheduled">
            <span className="tl-appt-time">10:30</span>
            <div className="tl-appt-name">Emir Şahin</div>
            <span className="tl-appt-price">400 ₺</span>
            <div id="day-emir-meta" className="tl-appt-service">
              Saç + Sakal · {sure}
            </div>
          </div>

          <div className="tl-day-row">
            <span className="tl-day-row-time">12:00</span>
            <span className="tl-day-row-name">Selin Aydın</span>
          </div>

          <p className="tl-voice-hint">
            Eliniz doluysa söyleyin: <span className="tl-voice-quote">“Yarın saat 3'te Ahmet Yılmaz, saç sakal.”</span><span className="tl-pro-tag">Pro</span>
          </p>
        </div>
      ),
    },
  ];

  const stepTitles = ['İstek gelir', 'Onaylarsınız', 'Gününüz dolar'];

  return (
    <section id="nasil" className="tl tl-flow-section" aria-labelledby="sec-flow-title">
      <div className="tl-flow-header">
        <h2 id="sec-flow-title" className="tl-section-heading">
          Bir randevu böyle geçer
        </h2>
      </div>

      <div
        id="flow-track"
        className="tl-flow-track"
        tabIndex={0}
        aria-label="Bir randevu böyle geçer"
        ref={trackRef}
        onScroll={handleTrackScroll}
      >
        {steps.map((step, i) => (
          <article
            key={i}
            className="tl-flow-card"
            data-step={String(i)}
            aria-labelledby={`step-title-${i}`}
            ref={(el) => {
              cardRefs.current[i] = el;
            }}
          >
            <div className="tl-flow-card-head">
              <h3 id={`step-title-${i}`} className="tl-flow-card-title">
                {step.title}
              </h3>
              <p className="tl-flow-card-copy">{step.copy}</p>
            </div>
            {step.content}
          </article>
        ))}
      </div>

      <div className="tl-flow-steps-wrap">
        <nav className="tl-flow-steps" aria-label="Bir randevu böyle geçer">
          {stepTitles.map((title, i) => (
            <button
              key={i}
              type="button"
              className="tl-step-btn"
              data-step-target={String(i)}
              aria-current={adim === i ? 'step' : undefined}
              onClick={() => scrollToStep(i)}
            >
              {title}
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}

export function TelefonKapanis() {
  return (
    <section
      id="kendi-sayfaniz"
      className="tl tl-closing-section"
      aria-labelledby="sec-closing-title"
    >
      <img
        className="tl-closing-bg"
        src="/media/tur-kuafor.webp"
        alt=""
        width={768}
        height={1024}
        loading="lazy"
      />
      <div className="tl-closing-scrim" aria-hidden="true"></div>
      <div className="tl-closing-content">
        <h2 id="sec-closing-title" className="tl-section-heading">
          Kendi sayfanızı görün
        </h2>
        <p className="tl-closing-copy">
          İşletmenizin adını yazın, müşterinizin göreceği sayfa hemen açılsın.
        </p>
        <div className="tl-closing-actions">
          <Link to="/deneyin" className="tl-closing-primary-btn">
            Sayfamı göster
          </Link>
          <a
            href={CTA_HREF}
            target="_blank"
            rel="noopener"
            data-cta="telefon-kapanis"
            className="tl-closing-secondary-btn"
          >
            {CTA_TEXT}
          </a>
        </div>
      </div>
    </section>
  );
}
