/**
 * "Randevularım" listesinde görünecek kayıtların seçimi.
 *
 * Kural (backend isteği, 6 Ara):
 * 1) Önce yaklaşanlar: başlangıcı şimdiden sonra olan ve iptal/red edilmemiş
 *    randevular, en yakın başlangıç önce.
 * 2) Sonra diğerleri (geçmiş, iptal, red): en yeni başlangıç önce.
 * 3) Toplam en az `limit` (varsayılan 5) olacak şekilde tamamlanır; yaklaşan
 *    sayısı `limit`e ulaştıysa YALNIZ yaklaşanlar döner (hiçbiri dışarıda kalmaz).
 *
 * Saf fonksiyon: depolamaya/ağa dokunmaz, aynı girdiye aynı çıktıyı verir.
 * Web ve mobil uygulama aynı kuralı kullanır.
 */

/**
 * "2026-11-05T14:30:00" -> Date (yerel saat). core/types.ts'teki parseDateTime ile aynı
 * kuraldadır; burada ayrıca yazılmasının nedeni bu dosyanın Node testinde (node --test)
 * başka modüle bağlı kalmadan çalışabilmesi.
 */
function localTime(iso: string): number {
  const [datePart, timePart = '00:00'] = iso.split('T');
  const [y, m, d] = datePart.slice(0, 10).split('-').map(Number);
  const [hh, mm] = timePart.split(':').map(Number);
  return new Date(y, m - 1, d, hh || 0, mm || 0, 0, 0).getTime();
}

/** Yaklaşan sayılmayan durumlar: iptal edilen ve reddedilen randevular. */
const NOT_UPCOMING_STATUSES = new Set(['CANCELED', 'REJECTED']);

/**
 * Listede gösterilecek randevuları seçer ve sıralar.
 * Döndürülen dizi, `items` içindeki nesnelerin kendilerini (kopyasını değil) içerir.
 */
export function pickVisible<T extends { startTime: string; status: string }>(
  items: T[],
  now: Date,
  limit = 5,
): T[] {
  const at = now.getTime();

  const isUpcoming = (a: T): boolean => localTime(a.startTime) > at && !NOT_UPCOMING_STATUSES.has(a.status);

  const byStart = (a: T): number => localTime(a.startTime);

  const upcoming = items.filter(isUpcoming).sort((a, b) => byStart(a) - byStart(b));
  const others = items.filter((a) => !isUpcoming(a)).sort((a, b) => byStart(b) - byStart(a));

  // Yaklaşanlar limiti doldurduysa hepsi gösterilir, geçmişlerin yeri kalmaz.
  if (upcoming.length >= limit) return upcoming;

  // Aksi hâlde limit, en yeni diğerleriyle tamamlanır.
  return [...upcoming, ...others.slice(0, limit - upcoming.length)];
}
