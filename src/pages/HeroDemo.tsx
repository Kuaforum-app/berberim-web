import { useCallback, useEffect, useRef, useState } from 'react';
import './HeroDemo.css';
import { prefersReducedMotion } from '../core/motion';

type DemoStep = {
  img: string;
  w: number;
  h: number;
  alt: string;
  name: string;
  role: 'customer' | 'business';
};

const ADIMLAR: DemoStep[] = [
  {
    img: '/media/app/musteri-2-hizmet.webp',
    w: 432,
    h: 934,
    alt: 'Müşteri ekranı: hizmet seçimi',
    name: 'Hizmet seçilir',
    role: 'customer',
  },
  {
    img: '/media/app/musteri-4-saat.webp',
    w: 432,
    h: 934,
    alt: 'Müşteri ekranı: uygun saat seçimi',
    name: 'Saat seçilir',
    role: 'customer',
  },
  {
    img: '/media/app/istekler.webp',
    w: 432,
    h: 960,
    alt: 'İşletme ekranı: gelen randevu istekleri',
    name: 'İstek size düşer',
    role: 'business',
  },
  {
    img: '/media/app/onay.webp',
    w: 432,
    h: 960,
    alt: 'İşletme ekranı: tek dokunuşla randevu onayı',
    name: 'Tek dokunuşla onay',
    role: 'business',
  },
];

const ROL_ETIKETI: Record<DemoStep['role'], string> = {
  customer: 'Müşteri',
  business: 'İşletme',
};

const DEMO_SURE = 3000;

export function HeroDemo() {
  const [active, setActive] = useState(0);
  const timerRef = useRef<number | null>(null);

  const stopTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const startTimer = useCallback(() => {
    stopTimer();
    if (prefersReducedMotion()) return;
    timerRef.current = window.setInterval(() => {
      if (document.hidden) return;
      setActive((prev) => (prev + 1) % ADIMLAR.length);
    }, DEMO_SURE);
  }, [stopTimer]);

  useEffect(() => {
    startTimer();
    return stopTimer;
  }, [startTimer, stopTimer]);

  function selectStep(index: number) {
    setActive(index);
    startTimer();
  }

  const step = ADIMLAR[active];

  return (
    <div className="lp-stage-cluster">
      <div className="lp-qr-stand" aria-hidden="true">
        <div className="lp-qr-stand-card">
          <div className="lp-qr-stand-code" aria-hidden="true">
            <svg
              viewBox="0 0 29 29"
              fill="none"
              shapeRendering="crispEdges"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <rect width="29" height="29" fill="#ffffff" />
              {/* Sol üst bulucu */}
              <rect x="2" y="2" width="7" height="7" fill="#241915" />
              <rect x="3" y="3" width="5" height="5" fill="#ffffff" />
              <rect x="4" y="4" width="3" height="3" fill="#241915" />
              {/* Sağ üst bulucu */}
              <rect x="20" y="2" width="7" height="7" fill="#241915" />
              <rect x="21" y="3" width="5" height="5" fill="#ffffff" />
              <rect x="22" y="4" width="3" height="3" fill="#241915" />
              {/* Sol alt bulucu */}
              <rect x="2" y="20" width="7" height="7" fill="#241915" />
              <rect x="3" y="21" width="5" height="5" fill="#ffffff" />
              <rect x="4" y="22" width="3" height="3" fill="#241915" />
              {/* QR modülleri */}
              <rect x="11" y="2" width="2" height="2" fill="#241915" />
              <rect x="15" y="2" width="1" height="2" fill="#241915" />
              <rect x="17" y="2" width="1" height="1" fill="#241915" />
              <rect x="12" y="5" width="2" height="1" fill="#241915" />
              <rect x="15" y="5" width="3" height="1" fill="#241915" />
              <rect x="11" y="7" width="1" height="2" fill="#241915" />
              <rect x="14" y="7" width="2" height="2" fill="#241915" />
              <rect x="17" y="8" width="1" height="2" fill="#241915" />
              <rect x="2" y="11" width="2" height="2" fill="#241915" />
              <rect x="5" y="11" width="2" height="1" fill="#241915" />
              <rect x="8" y="11" width="2" height="2" fill="#241915" />
              <rect x="12" y="11" width="3" height="2" fill="#241915" />
              <rect x="16" y="11" width="2" height="1" fill="#241915" />
              <rect x="20" y="11" width="2" height="2" fill="#241915" />
              <rect x="24" y="11" width="3" height="1" fill="#241915" />
              <rect x="3" y="14" width="3" height="1" fill="#241915" />
              <rect x="7" y="14" width="2" height="2" fill="#241915" />
              <rect x="11" y="14" width="2" height="2" fill="#241915" />
              <rect x="14" y="14" width="2" height="2" fill="#9a5a44" />
              <rect x="17" y="14" width="2" height="2" fill="#241915" />
              <rect x="21" y="14" width="2" height="2" fill="#241915" />
              <rect x="25" y="14" width="2" height="2" fill="#241915" />
              <rect x="2" y="17" width="2" height="1" fill="#241915" />
              <rect x="5" y="17" width="2" height="1" fill="#241915" />
              <rect x="10" y="17" width="2" height="2" fill="#241915" />
              <rect x="13" y="17" width="3" height="1" fill="#241915" />
              <rect x="18" y="17" width="2" height="2" fill="#241915" />
              <rect x="22" y="17" width="2" height="1" fill="#241915" />
              <rect x="25" y="17" width="2" height="2" fill="#241915" />
              <rect x="11" y="20" width="2" height="2" fill="#241915" />
              <rect x="14" y="20" width="2" height="1" fill="#241915" />
              <rect x="17" y="20" width="3" height="2" fill="#241915" />
              <rect x="21" y="20" width="2" height="2" fill="#241915" />
              <rect x="25" y="20" width="2" height="3" fill="#241915" />
              <rect x="12" y="23" width="2" height="2" fill="#241915" />
              <rect x="15" y="23" width="2" height="2" fill="#241915" />
              <rect x="19" y="23" width="2" height="2" fill="#241915" />
              <rect x="23" y="23" width="1" height="2" fill="#241915" />
              <rect x="11" y="26" width="3" height="1" fill="#241915" />
              <rect x="16" y="26" width="2" height="1" fill="#241915" />
              <rect x="20" y="26" width="3" height="1" fill="#241915" />
              <rect x="25" y="25" width="2" height="2" fill="#241915" />
            </svg>
          </div>
          <p className="lp-qr-stand-label">Randevu için okutun</p>
        </div>
        <div className="lp-qr-stand-base" aria-hidden="true" />
      </div>

      <div className="lp-phone-unit" aria-label="Canlı randevu akışı demosu">
        <div className="lp-phone-frame">
          <div className="lp-phone-screen">
            <div className="lp-phone-track" style={{ transform: `translateX(-${active * 100}%)` }}>
              {ADIMLAR.map((item, i) => (
                <div className="lp-phone-slide" key={item.img}>
                  <img
                    src={item.img}
                    alt={item.alt}
                    width={item.w}
                    height={item.h}
                    loading={i === 0 ? 'eager' : 'lazy'}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="lp-demo-card">
          <div className="lp-demo-bars" role="group" aria-label="Demo adımları">
            {ADIMLAR.map((item, i) => (
              <button
                key={item.img}
                type="button"
                className={`lp-demo-bar-btn${i === active ? ' is-active' : ''}${i < active ? ' is-done' : ''}`}
                aria-label={`${i + 1}. adım: ${item.name}`}
                aria-current={i === active ? 'step' : undefined}
                onClick={() => selectStep(i)}
              >
                <span className="lp-demo-bar-track">
                  <span className="lp-demo-bar-fill" />
                </span>
              </button>
            ))}
          </div>

          <div className="lp-demo-meta">
            <span className="lp-demo-step-name">{step.name}</span>
            <span className="lp-demo-role" data-role={step.role}>
              <span className="lp-demo-role-dot" aria-hidden="true" />
              <span>{ROL_ETIKETI[step.role]}</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
