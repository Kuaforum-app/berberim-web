import { useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';

import { Button } from './ui';

interface Props {
  open: boolean;
  title: string;
  message?: string;
  /** Onay düğmesi metni ("İptal et" gibi). */
  confirmLabel: string;
  cancelLabel?: string;
  /** Yıkıcı işlem: onay düğmesi kırmızı olur. */
  danger?: boolean;
  /** İşlem sürerken düğmeler kilitlenir. */
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

/**
 * Uygulama içi onay penceresi.
 *
 * Neden `window.confirm` değil:
 *  - Ana ekrana eklenmiş PWA'da tarayıcı diyaloğu markadan kopuk görünür,
 *  - Instagram/WhatsApp gibi webview'larda diyaloglar BASTIRILIR: `confirm` sessizce `false`
 *    döner ya da hiç gösterilmez — kullanıcı onay vermeden işlem yapılmış gibi görünür,
 *  - ekran okuyucu ve klavye ile yönetilemez.
 *
 * Erişilebilirlik: role="dialog" + aria-modal, başlık aria-labelledby ile bağlı, açılınca odak
 * panele taşınır, Tab panelin içinde döner (odak tuzağı), Escape kapatır, kapanınca odak
 * açan öğeye geri döner.
 */
export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel = 'Vazgeç',
  danger = false,
  busy = false,
  onConfirm,
  onCancel,
}: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    previousFocus.current = document.activeElement as HTMLElement | null;

    // İlk odak: yıkıcı işlemde GÜVENLİ seçenek ("Vazgeç"), değilse onay. Enter'a yanlışlıkla
    // basıldığında geri alınamaz işlem tetiklenmesin.
    const panel = panelRef.current;
    const focusables = () =>
      Array.from(
        panel?.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ) ?? [],
      ).filter((el) => el.offsetParent !== null);
    const first = focusables();
    const initial = danger ? first[0] : (first[first.length - 1] ?? first[0]);
    initial?.focus();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (!busy) onCancel();
        return;
      }
      if (e.key !== 'Tab') return;
      const items = focusables();
      if (items.length === 0) return;
      const ilk = items[0];
      const son = items[items.length - 1];
      const aktif = document.activeElement as HTMLElement | null;
      if (e.shiftKey && (aktif === ilk || !panel?.contains(aktif))) {
        e.preventDefault();
        son.focus();
      } else if (!e.shiftKey && (aktif === son || !panel?.contains(aktif))) {
        e.preventDefault();
        ilk.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    // Arka plan kaydırmasını kilitle
    const oncekiOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = oncekiOverflow;
      previousFocus.current?.focus?.();
    };
  }, [open, danger, busy, onCancel]);

  if (!open) return null;

  return createPortal(
    <div
      className="modal-overlay"
      onClick={() => {
        if (!busy) onCancel();
      }}
    >
      <div
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="onay-baslik"
        aria-describedby={message ? 'onay-metin' : undefined}
        ref={panelRef}
        onClick={(e) => e.stopPropagation()}
        style={{ maxWidth: 420 }}
      >
        <h2 id="onay-baslik" style={{ fontSize: 20, marginBottom: message ? 8 : 16 }}>
          {title}
        </h2>
        {message ? (
          <p id="onay-metin" className="muted" style={{ marginBottom: 20 }}>
            {message}
          </p>
        ) : null}
        <div className="row" style={{ gap: 10 }}>
          <Button variant="secondary" style={{ flex: 1 }} onClick={onCancel} disabled={busy}>
            {cancelLabel}
          </Button>
          <Button
            variant={danger ? 'danger' : 'primary'}
            style={{ flex: 1 }}
            onClick={onConfirm}
            loading={busy}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
