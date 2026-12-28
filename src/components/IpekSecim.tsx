import { useEffect, useRef, useState } from 'react';
import type { MouseEvent, PointerEvent } from 'react';
import { Link } from 'react-router-dom';
import { CATEGORIES } from '../core/businessKind';
import { ipekBaslat } from '../core/ipek';
import type { Ipek, IpekFoto } from '../core/ipek';
import '../styles/ipek.css';

const FOTOLAR: IpekFoto[] = [
  { src: '/media/tur-kuafor.webp', odakGenis: [0.66, 0.41], odakDar: [0.66, 0.39], bantGenis: [0.66, 0.39], bantDar: [0.66, 0.40] },
  { src: '/media/tur-guzellik.webp', odakGenis: [0.30, 0.36], odakDar: [0.34, 0.36], bantGenis: [0.34, 0.42], bantDar: [0.34, 0.36] },
  { src: '/media/tur-spa.webp', odakGenis: [0.44, 0.36], odakDar: [0.45, 0.38], bantGenis: [0.45, 0.38], bantDar: [0.45, 0.38] },
  { src: '/media/tur-tirnak.webp', odakGenis: [0.46, 0.42], odakDar: [0.46, 0.42], bantGenis: [0.46, 0.40], bantDar: [0.46, 0.42] },
];

function dataId(slug: string): string {
  return slug === 'masaj' ? 'spa' : slug;
}

export function IpekSecim({ onSec }: { onSec: (slug: string) => void }) {
  const [reducedMotion] = useState(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });
  const [entered, setEntered] = useState(reducedMotion);
  const [webglReady, setWebglReady] = useState(false);
  const [secildi, setSecildi] = useState(false);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const sahneRef = useRef<HTMLDivElement>(null);
  const motorRef = useRef<Ipek | null>(null);
  const activeRef = useRef(0);
  const pausedRef = useRef(false);
  const secildiRef = useRef(false);
  const secimTimerRef = useRef<number | null>(null);

  useEffect(() => {
    if (entered) return;
    const id = requestAnimationFrame(() => setEntered(true));
    return () => cancelAnimationFrame(id);
  }, [entered]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const sahne = sahneRef.current;
    if (!canvas || !sahne) return;
    const motor = ipekBaslat({
      tuval: canvas,
      sahne,
      fotolar: FOTOLAR,
      hazir: (acik) => setWebglReady(acik),
    });
    motorRef.current = motor;
    if (motor) motor.salin(!pausedRef.current);
    return () => {
      motor?.kapat();
      motorRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (reducedMotion || paused) return;
    const id = window.setInterval(() => {
      if (document.hidden || secildiRef.current) return;
      const next = (activeRef.current + 1) % CATEGORIES.length;
      activeRef.current = next;
      setActive(next);
      motorRef.current?.goster(next);
    }, 5000);
    return () => window.clearInterval(id);
  }, [reducedMotion, paused]);

  useEffect(() => {
    return () => {
      if (secimTimerRef.current !== null) {
        window.clearTimeout(secimTimerRef.current);
        secimTimerRef.current = null;
      }
    };
  }, []);

  const durdur = () => {
    if (pausedRef.current) return;
    pausedRef.current = true;
    setPaused(true);
    motorRef.current?.salin(false);
  };

  const surdur = () => {
    if (!pausedRef.current) return;
    pausedRef.current = false;
    setPaused(false);
    motorRef.current?.salin(true);
  };

  const togglePause = () => {
    if (pausedRef.current) surdur();
    else durdur();
  };

  const etkinlestir = (i: number) => {
    if (secildiRef.current) return;
    durdur();
    activeRef.current = i;
    setActive(i);
    motorRef.current?.goster(i);
  };

  const secimYap = (i: number, slug: string, e: MouseEvent<HTMLAnchorElement>) => {
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (secildiRef.current) return;
    secildiRef.current = true;
    setSecildi(true);
    motorRef.current?.topla(i);
    if (reducedMotion || !motorRef.current) {
      onSec(slug);
      return;
    }
    secimTimerRef.current = window.setTimeout(() => {
      onSec(slug);
    }, 780);
  };

  const cls = ['ipek'];
  if (!entered) cls.push('is-entering');
  if (entered) cls.push('is-entered');
  if (webglReady) cls.push('webgl-ready');
  if (secildi) cls.push('is-secildi');

  return (
    <section className={cls.join(' ')} id="ipek" aria-labelledby="heroTitle">
      <div className="ipek-sahne" ref={sahneRef} aria-hidden="true">
        <canvas className="ipek-tuval" ref={canvasRef} />
        <div className="ipek-yedek" aria-hidden="true">
          {CATEGORIES.map((c, i) => (
            <img
              key={c.slug}
              className={`ipek-foto${i === active ? ' is-active' : ''}`}
              data-id={dataId(c.slug)}
              src={c.image}
              alt=""
            />
          ))}
        </div>
        <div className="ipek-perde" />
      </div>

      <section className="ipek-panel" id="selectPanel" aria-labelledby="heroTitle">
        <div className="ipek-sutun">
          <div className="ipek-giris">
            <div className="ipek-maske">
              <h1 className="ipek-baslik ipek-satir-ic ipek-reveal-d1" id="heroTitle">Kendinize vakit ayırın</h1>
            </div>
            <div className="ipek-maske">
              <p className="ipek-aciklama ipek-satir-ic ipek-reveal-d2">Ne için randevu istediğinizi seçin, anlaşmalı işletmeleri gösterelim.</p>
            </div>
          </div>

          <ul className="ipek-liste" onTouchStart={() => durdur()}>
            {CATEGORIES.map((c, i) => (
              <li key={c.slug} className="ipek-oge">
                <div className="ipek-maske">
                  <div className={`ipek-satir-ic ipek-reveal-d${i + 3}`}>
                    <Link
                      className={`ipek-sec${i === active ? ' is-active' : ''}`}
                      to={`/ara?tur=${c.slug}`}
                      data-id={dataId(c.slug)}
                      data-index={i}
                      aria-current={i === active ? 'true' : undefined}
                      onPointerMove={(e: PointerEvent) => {
                        if (e.pointerType !== 'touch') etkinlestir(i);
                      }}
                      onFocus={() => etkinlestir(i)}
                      onClick={(e) => secimYap(i, c.slug, e)}
                    >
                      <span className="ipek-etiket-sar">
                        <span className="ipek-etiket">{c.label}</span>
                        <svg className="ipek-ok" viewBox="0 0 36 18" fill="none" aria-hidden="true">
                          <line x1="0" y1="9" x2="33" y2="9" stroke="currentColor" strokeWidth="1.25" />
                          <polyline points="26,2.5 33.5,9 26,15.5" stroke="currentColor" strokeWidth="1.25" fill="none" />
                        </svg>
                      </span>
                      <img
                        className="ipek-kucuk"
                        data-id={dataId(c.slug)}
                        src={c.image}
                        alt=""
                        width={72}
                        height={56}
                      />
                    </Link>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          {!reducedMotion && (
            <div className="ipek-alt">
              <div className="ipek-maske">
                <div className="ipek-satir-ic ipek-reveal-d7">
                  <button
                    type="button"
                    className="ipek-durdur"
                    aria-pressed={paused}
                    onClick={togglePause}
                  >
                    <span className="ipek-cizgi" aria-hidden="true"></span>
                    <span>{paused ? 'Sürdür' : 'Durdur'}</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </section>
  );
}
