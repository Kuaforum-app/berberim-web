import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

const TILE_URL = import.meta.env.VITE_MAP_TILE_URL || 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const ATTRIBUTION = import.meta.env.VITE_MAP_ATTRIBUTION || '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>';

export interface MapPoint {
  slug: string;
  name: string;
  lat: number;
  lng: number;
}

const pinIcon = (selected: boolean) =>
  L.divIcon({
    className: `biz-pin${selected ? ' is-selected' : ''}`,
    html: '<span></span>',
    iconSize: [28, 28],
    iconAnchor: [14, 28],
  });

const meIcon = L.divIcon({ className: 'me-pin', html: '<span></span>', iconSize: [18, 18], iconAnchor: [9, 9] });

/**
 * "Randevu al" haritası (Leaflet; bu dosya yalnız harita gerektiğinde ayrı parça olarak yüklenir).
 * İğneye dokununca `onSelect`; kullanıcının konumu yalnız tarayıcıda çizilir, sunucuya gitmez.
 */
export default function BusinessMap({
  points,
  me,
  selected,
  onSelect,
}: {
  points: MapPoint[];
  me: [number, number] | null;
  selected: string | null;
  onSelect: (slug: string) => void;
}) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const layer = useRef<L.LayerGroup | null>(null);
  const markers = useRef(new Map<string, L.Marker>());
  const selectRef = useRef(onSelect);
  useEffect(() => {
    selectRef.current = onSelect;
  }, [onSelect]);

  // Haritayı bir kez kur
  useEffect(() => {
    if (!box.current) return;
    const m = L.map(box.current, { scrollWheelZoom: false, zoomControl: true, attributionControl: true });
    L.tileLayer(TILE_URL, { attribution: ATTRIBUTION, maxZoom: 19 }).addTo(m);
    layer.current = L.layerGroup().addTo(m);
    map.current = m;
    return () => {
      m.remove();
      map.current = null;
    };
  }, []);

  // İğneler ve görünüm: işletmeler (ve varsa konumun) sığacak şekilde
  useEffect(() => {
    const m = map.current;
    const g = layer.current;
    if (!m || !g) return;
    g.clearLayers();
    markers.current.clear();
    for (const p of points) {
      const mk = L.marker([p.lat, p.lng], { icon: pinIcon(false), title: p.name, keyboard: true, alt: p.name })
        .on('click', () => selectRef.current(p.slug))
        .addTo(g);
      markers.current.set(p.slug, mk);
    }
    if (me) L.marker(me, { icon: meIcon, interactive: false, title: 'Konumunuz' }).addTo(g);
    const all: L.LatLngTuple[] = points.map((p) => [p.lat, p.lng]);
    if (me) all.push(me);
    if (all.length === 1) m.setView(all[0], 15);
    else if (all.length > 1) m.fitBounds(L.latLngBounds(all), { padding: [32, 32], maxZoom: 15 });
  }, [points, me]);

  // Seçili iğne vurgulu ve görünümde
  useEffect(() => {
    markers.current.forEach((mk, slug) => {
      mk.setIcon(pinIcon(slug === selected));
      mk.setZIndexOffset(slug === selected ? 1000 : 0);
    });
    const mk = selected ? markers.current.get(selected) : null;
    if (mk && map.current && !map.current.getBounds().contains(mk.getLatLng())) map.current.panTo(mk.getLatLng());
  }, [selected, points]);

  return <div ref={box} className="biz-map" role="region" aria-label="İşletmeler haritası" />;
}
