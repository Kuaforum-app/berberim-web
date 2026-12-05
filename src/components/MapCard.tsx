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

/**
 * Hafif harita kartı: etkileşimli harita kütüphanesi yerine 3x3 sabit harita karosu + konum iğnesi.
 * Karta dokununca telefonun harita uygulamasında yol tarifi açılır.
 */
export function MapCard({ lat, lng, href, label }: { lat: number; lng: number; href: string; label: string }) {
  const t = toTile(lat, lng);
  const cx = Math.floor(t.x);
  const cy = Math.floor(t.y);
  // İğnenin karolar içindeki yeri; ızgarayı kaydırıp iğneyi kartın ortasına getiririz
  const px = (t.x - cx + 1) * TILE;
  const py = (t.y - cy + 1) * TILE;
  const tiles = [];
  for (let dy = -1; dy <= 1; dy++) {
    for (let dx = -1; dx <= 1; dx++) {
      const sub = 'abc'[(((cx + dx + cy + dy) % 3) + 3) % 3];
      const src = TILE_URL.replace('{s}', sub).replace('{z}', String(ZOOM)).replace('{x}', String(cx + dx)).replace('{y}', String(cy + dy));
      tiles.push(<img key={`${dx},${dy}`} src={src} alt="" width={TILE} height={TILE} loading="lazy" decoding="async" draggable={false} />);
    }
  }
  return (
    <a className="map-card" href={href} target="_blank" rel="noreferrer" aria-label={`${label}: haritada yol tarifi alın`}>
      <div className="map-card-tiles" aria-hidden="true" style={{ marginLeft: -px, marginTop: -py }}>
        {tiles}
      </div>
      <span className="map-card-pin" aria-hidden="true">
        <Icon name="mapPin" size={30} />
      </span>
      <span className="map-card-bar">
        <Icon name="navigation" size={16} /> Yol tarifi alın
      </span>
      <small className="map-card-credit">© OpenStreetMap</small>
    </a>
  );
}
