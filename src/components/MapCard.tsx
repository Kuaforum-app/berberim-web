import { Icon } from './Icon';

const TILE_URL = import.meta.env.VITE_MAP_TILE_URL || 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const ZOOM = 16;
const TILE = 256;

/** Enlem/boylam → bu yakınlaştırmada karo koordinatı (kesirli) */
function toTile(lat: number, lng: number) {
  const n = 2 ** ZOOM;
  const rad = (lat * Math.PI) / 180;
  return {
    x: ((lng + 180) / 360) * n,
    y: ((1 - Math.log(Math.tan(rad) + 1 / Math.cos(rad)) / Math.PI) / 2) * n,
  };
}

interface MapCardProps {
  lat: number;
  lng: number;
  href: string;
  label: string;
  /** Satır içi mini harita önizlemesi (Randevu sayfası); alt çubuk gösterilmez, karta dokununca yol tarifi açılır. */
  compact?: boolean;
}

/**
 * Hafif harita kartı: etkileşimli harita kütüphanesi yerine sabit harita karoları + konum iğnesi.
 * Geniş kartlarda sağ/sol boşluk kalmasın diye yatayda 5 karo (5×3), mini önizlemede 3×3 kullanılır.
 */
export function MapCard({ lat, lng, href, label, compact = false }: MapCardProps) {
  const t = toTile(lat, lng);
  const cx = Math.floor(t.x);
  const cy = Math.floor(t.y);
  const rx = compact ? 1 : 2;
  const cols = rx * 2 + 1;
  // İğnenin karolar içindeki yeri; ızgarayı kaydırıp iğneyi kartın tam ortasına getiririz
  const px = (t.x - cx + rx) * TILE;
  const py = (t.y - cy + 1) * TILE;
  const tiles = [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -rx; dx <= rx; dx++) {
      const sub = 'abc'[(((cx + dx + cy + dy) % 3) + 3) % 3];
      const src = TILE_URL.replace('{s}', sub).replace('{z}', String(ZOOM)).replace('{x}', String(cx + dx)).replace('{y}', String(cy + dy));
      tiles.push(<img key={`${dx},${dy}`} src={src} alt="" width={TILE} height={TILE} loading="lazy" decoding="async" draggable={false} />);
    }
  }
  return (
    <a
      className={compact ? 'map-card map-card-compact' : 'map-card'}
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={`${label}: haritada yol tarifi alın`}
    >
      <div
        className="map-card-tiles"
        aria-hidden="true"
        style={{
          gridTemplateColumns: `repeat(${cols}, ${TILE}px)`,
          width: cols * TILE,
          marginLeft: -px,
          marginTop: -py,
        }}
      >
        {tiles}
      </div>
      <span className="map-card-pin" aria-hidden="true">
        <Icon name="mapPin" size={compact ? 22 : 30} />
      </span>
      {compact ? null : (
        <span className="map-card-bar">
          <Icon name="navigation" size={16} /> Yol tarifi alın
        </span>
      )}
      <small className="map-card-credit">{compact ? '© OSM' : '© OpenStreetMap'}</small>
    </a>
  );
}
