import type { ReactNode } from 'react';
import { useEffect, useRef } from 'react';

import { Ikon } from './PanelIkon';

export function PanelModal({
  baslik,
  genis,
  yalnizDugme,
  onKapat,
  children,
}: {
  baslik: string;
  genis?: boolean;
  /** true: dışarı tıklama ve Escape kapatmaz (bir kez gösterilen bilgi kaybolmasın). */
  yalnizDugme?: boolean;
  onKapat: () => void;
  children: ReactNode;
}) {
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const first = dialogRef.current?.querySelector<HTMLElement>('input, select, textarea');
    (first ?? closeRef.current)?.focus();
  }, []);

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape' && !yalnizDugme) onKapat();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onKapat, yalnizDugme]);

  return (
    <div
      className="yp-modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget && !yalnizDugme) onKapat();
      }}
    >
      <div
        ref={dialogRef}
        className={`yp-modal${genis ? ' yp-modal-lg' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={baslik}
      >
        <div className="yp-modal-head">
          <h2 className="yp-modal-title">{baslik}</h2>
          <button ref={closeRef} type="button" className="yp-btn yp-btn-ghost yp-btn-icon-only" aria-label="Kapat" onClick={onKapat}>
            <Ikon ad="x" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
