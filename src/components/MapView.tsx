import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

/**
 * Harita döşemeleri. Varsayılan OpenStreetMap'in ücretsiz sunucusu az trafik içindir; işletme sayısı artınca
 * VITE_MAP_TILE_URL ile bir sağlayıcı (MapTiler, Stadia, Thunderforest …) verilir. Kaynak yazısı (attribution) zorunludur.
 */
const TILE_URL = import.meta.env.VITE_MAP_TILE_URL || 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';
const TILE_ATTRIBUTION = import.meta.env.VITE_MAP_ATTRIBUTION || '&copy; OpenStreetMap katkıda bulunanlar';

export interface MapMarker {
  lat: number;
  lng: number;
  label: string;
}

interface MapViewProps {
  markers: MapMarker[];
  center?: [number, number];
  zoom?: number;
  height?: number;
}

/** Markör ikonu — görsel dosya gerektirmeyen CSS tabanlı pin. */
const pin = L.divIcon({
  className: 'map-pin',
  html: '<span class="map-pin-dot"></span>',
  iconSize: [22, 22],
  iconAnchor: [11, 11],
  popupAnchor: [0, -12],
});

/**
 * Harita görünümü — OpenStreetMap + Leaflet.
 * markers değiştikçe pinleri ve görünümü günceller.
 */
export function MapView({ markers, center, zoom = 12, height = 260 }: MapViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const groupRef = useRef<L.LayerGroup | null>(null);

  // Haritayı bir kez kur
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const valid = markers.filter((m) => m.lat != null && m.lng != null);
    const mapCenter: [number, number] =
      center ?? (valid.length > 0 ? [valid[0].lat, valid[0].lng] : [41.0082, 28.9784]);

    const map = L.map(containerRef.current).setView(mapCenter, zoom);
    L.tileLayer(TILE_URL, {
      attribution: TILE_ATTRIBUTION,
    }).addTo(map);
    const group = L.layerGroup().addTo(map);

    mapRef.current = map;
    groupRef.current = group;

    return () => {
      map.remove();
      mapRef.current = null;
      groupRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Markörler değişince güncelle + görünümü ayarla
  useEffect(() => {
    const group = groupRef.current;
    const map = mapRef.current;
    if (!group || !map) return;

    group.clearLayers();
    const valid = markers.filter((m) => m.lat != null && m.lng != null);
    valid.forEach((m) => {
      L.marker([m.lat, m.lng], { icon: pin }).addTo(group).bindPopup(m.label);
    });

    if (valid.length === 1) {
      map.setView([valid[0].lat, valid[0].lng], 14);
    } else if (valid.length > 1) {
      map.fitBounds(
        L.latLngBounds(valid.map((m) => [m.lat, m.lng] as [number, number])),
        { padding: [30, 30] },
      );
    }
  }, [markers]);

  // isolation: Leaflet kendi katmanlarına 400-1000 arası z-index verir; kendi yığın bağlamında kalsın ki
  // randevu penceresinin (modal) üstüne çıkmasın.
  return (
    <div
      ref={containerRef}
      style={{ height, width: '100%', borderRadius: 14, position: 'relative', zIndex: 0, isolation: 'isolate', overflow: 'hidden' }}
    />
  );
}
