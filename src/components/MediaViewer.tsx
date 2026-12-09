import { useEffect } from 'react';
import type { ReactNode } from 'react';
import { Icon } from './Icon';

export interface MediaItem {
  url: string;
  type: 'image' | 'video';
  /** Görme engelliler için açıklama (ekran okuyucu). */
  alt?: string;
  /** Hizmet etiketi (Çalışmalar). */
  serviceId?: number | null;
  caption?: string | null;
  /** Personelin portföyündense kimin işi olduğu. */
  staffId?: number | null;
}

/** Tam ekran fotoğraf / video görüntüleyici (ok tuşları ve kaydırma ile gezilir). */
export function MediaViewer({
  items,
  index,
  onClose,
  onIndex,
  footer,
}: {
  items: MediaItem[];
  index: number;
  onClose: () => void;
  onIndex: (i: number) => void;
  /** Görselin altındaki bilgi şeridi (ör. hizmet adı, fiyat, randevu düğmesi). */
  footer?: (item: MediaItem) => ReactNode;
}) {
  const item = items[index];

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onIndex((index + 1) % items.length);
      if (e.key === 'ArrowLeft') onIndex((index - 1 + items.length) % items.length);
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, items.length, onClose, onIndex]);

  if (!item) return null;

  return (
    <div className="viewer" onClick={onClose}>
      <button className="viewer-close" aria-label="Kapat" onClick={onClose}>
        <Icon name="x" size={22} />
      </button>
      <div className="viewer-body" onClick={(e) => e.stopPropagation()}>
        {item.type === 'video' ? (
          <video src={item.url} controls autoPlay playsInline />
        ) : (
          <img src={item.url} alt={item.alt ?? `Fotoğraf ${index + 1} / ${items.length}`} />
        )}
        {footer ? footer(item) : null}
      </div>
      {items.length > 1 ? (
        <>
          <button
            className="viewer-nav viewer-prev"
            aria-label="Önceki"
            onClick={(e) => {
              e.stopPropagation();
              onIndex((index - 1 + items.length) % items.length);
            }}
          >
            ‹
          </button>
          <button
            className="viewer-nav viewer-next"
            aria-label="Sonraki"
            onClick={(e) => {
              e.stopPropagation();
              onIndex((index + 1) % items.length);
            }}
          >
            ›
          </button>
          <div className="viewer-count">
            {index + 1} / {items.length}
          </div>
        </>
      ) : null}
    </div>
  );
}
