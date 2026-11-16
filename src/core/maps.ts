/**
 * Yol tarifi bağlantısı: telefonda Google Haritalar / Apple Haritalar uygulamasını açar.
 * Konum varsa doğrudan tarif, yoksa adresle arama; ikisi de yoksa null.
 */
export function directionsUrl(lat: number | null | undefined, lng: number | null | undefined, address?: string | null): string | null {
  if (lat != null && lng != null) return `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
  if (address) return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;
  return null;
}
