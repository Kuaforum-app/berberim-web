import { isValidPhoneValue } from './phone';

/**
 * Backend'in müşteri (public) uçlarının döndürdüğü JSON şekilleri.
 * Kaynak: backend API.md — "1. Müşteri PWA'sı".
 */

export type AppointmentStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'COMPLETED'
  | 'CANCELED'
  | 'REJECTED'
  | 'NO_SHOW';

export interface Service {
  id: number;
  name: string;
  description: string | null;
  price: number;
  /** Tahmini süre (dk); asıl süreyi berber onaylarken belirler. */
  durationMinutes: number | null;
  active: boolean;
  sortOrder: number;
  /** Kombo hizmetin içindeki hizmetler (ör. "Saç + Sakal" → [Saç, Sakal]); kombo değilse [] (eski sunucuda yok). */
  includesServiceIds?: number[];
  /** Uzmanlık fotoğrafı (işletmenin bu hizmet için yüklediği görsel); yoksa null. Sunucu eklenene kadar gelmez. */
  imageUrl?: string | null;
}

/** Fotoğraf/videoya bağlı hizmet etiketi. serviceId pasif hizmette null gelir. */
export interface MediaTag {
  url: string;
  serviceId: number | null;
  caption: string | null;
}

export interface Staff {
  id: number;
  fullName: string;
  title: string | null;
  bio: string | null;
  avatarUrl: string | null;
  experienceYears: number | null;
  certificates: string[];
  portfolioImages: string[];
  /** portfolioImages ile aynı sırada, hizmet etiketiyle (8 Ara). Eski sunucuda yok. */
  portfolioItems?: MediaTag[];
  serviceIds: number[];
}

/** İşletme türü ve kitlesi (backend ile aynı değerler). */
export type BusinessCategory = 'KUAFOR' | 'GUZELLIK' | 'MASAJ_SPA' | 'NAIL_ART';
export type BusinessAudience = 'KADIN' | 'ERKEK' | 'KARMA';

export interface Business {
  name: string;
  slug: string;
  phoneNumber: string | null;
  address: string | null;
  bio: string | null;
  avatarUrl: string | null;
  coverImageUrl: string | null;
  coverColor: string | null;
  instagramUrl: string | null;
  latitude: number | null;
  longitude: number | null;
  category: BusinessCategory | null;
  audience: BusinessAudience | null;
  galleryImages: string[];
  videos: string[];
  galleryItems?: MediaTag[];
  videoItems?: MediaTag[];
  workStartTime: string;
  workEndTime: string;
  closedDays: number[];
  bookingOpen: boolean;
  services: Service[];
  staff: Staff[];
  /** Müşteriye otomatik WhatsApp onay/hatırlatma gidiyor mu (hat açık ve paket Pro). Kapatma kutusu yok (22 Ara). */
  whatsappMessages?: boolean;
  /** Doğrulanmış müşteri değerlendirmelerinin ortalama puanı (yorum yoksa null). */
  averageRating?: number | null;
  /** Doğrulanmış değerlendirme sayısı. */
  reviewCount?: number;
  /** İşletmenin vitrinde yayınladığı aktif duyurular. */
  announcements?: PublicAnnouncement[];
}

/** Değerlendirme ve puan arayüzü şimdilik rafa kaldırıldı; açmak için true yapın. */
export const SHOW_REVIEWS = false;

export type AnnouncementKind = 'HOLIDAY' | 'HOURS' | 'CAMPAIGN' | 'GENERAL';

export interface PublicAnnouncement {
  id: number;
  title: string;
  message: string;
  kind: AnnouncementKind;
  expiresAt: string | null;
  createdAt: string;
}

const ANNOUNCEMENT_KIND_LABELS: Record<AnnouncementKind, string> = {
  HOLIDAY: 'Tatil / Bayram',
  HOURS: 'Çalışma saatleri',
  CAMPAIGN: 'Duyuru & Yenilik',
  GENERAL: 'Bilgilendirme',
};

export function announcementKindLabel(kind: AnnouncementKind): string {
  return ANNOUNCEMENT_KIND_LABELS[kind] ?? 'Duyuru';
}

export interface ReviewItem {
  id: number;
  appointmentId: number;
  rating: number;
  comment: string | null;
  customerDisplayName: string;
  staffName: string | null;
  serviceSummary: string | null;
  ownerReply: string | null;
  ownerRepliedAt: string | null;
  createdAt: string;
}

export interface BusinessReviews {
  averageRating: number | null;
  reviewCount: number;
  /** 1..5 yıldız dağılımı (indeks 0 = 1 yıldız, indeks 4 = 5 yıldız). */
  distribution: number[];
  reviews: ReviewItem[];
}

/** Ana sayfada listelenen yayındaki işletmeler için özet bilgi. */
export interface BusinessBrief {
  name: string;
  slug: string;
  avatarUrl: string | null;
  coverImageUrl: string | null;
  address: string | null;
  /** İşletmenin paylaştığı konum; girilmemişse null. */
  latitude: number | null;
  longitude: number | null;
  category: BusinessCategory | null;
  audience: BusinessAudience | null;
}

export interface Slot {
  /** "HH:mm:ss" veya "HH:mm" */
  time: string;
  staffIds: number[];
}

export interface DayAvailability {
  date: string;
  available: boolean;
  freeSlotCount: number;
  reason?: 'FULL' | 'CLOSED' | 'ENDED' | 'UNAVAILABLE' | null;
}

export interface BookingPayload {
  staffId: number | null;
  serviceIds: number[];
  startTime: string;
  customerName: string;
  customerPhone: string;
  note?: string;
}

export interface PublicAppointment {
  manageToken: string;
  businessName: string;
  businessSlug: string;
  businessAddress: string | null;
  businessPhone: string | null;
  /** "Fark etmez" seçildiyse işletme onaylayana kadar boş */
  staffName: string | null;
  staffAssigned: boolean;
  serviceNames: string[];
  serviceIds?: number[];
  staffId?: number | null;
  rebookPath?: string | null;
  startTime: string;
  endTime: string;
  totalPrice: number;
  status: AppointmentStatus;
  rejectReason: string | null;
  cancellable: boolean;
  /** İşletmenin konumu (girilmediyse null): harita kartı ve yol tarifi */
  businessLatitude?: number | null;
  businessLongitude?: number | null;
  /** İşletme tarafından önerilen yeni başlangıç zamanı (varsa). */
  proposedStartTime?: string | null;
  /** İşletme tarafından önerilen yeni bitiş zamanı (varsa). */
  proposedEndTime?: string | null;
  /** Önerilen personel adı (varsa). */
  proposedStaffName?: string | null;
  /** Önerinin geçerlilik sona erme zamanı (varsa). */
  proposalExpiresAt?: string | null;
  /** Tamamlanan randevu için müşteri değerlendirmesi (varsa). */
  review?: ReviewItem | null;
  /** Aktif randevuda işletmenin vitrindeki güncel duyurusu (varsa). */
  activeAnnouncement?: PublicAnnouncement | null;
}

/* ---------- Biçimlendirme yardımcıları ---------- */

const STATUS_LABELS: Record<AppointmentStatus, string> = {
  PENDING: 'Onay bekliyor',
  CONFIRMED: 'Onaylandı',
  COMPLETED: 'Tamamlandı',
  CANCELED: 'İptal edildi',
  REJECTED: 'Uygun değil',
  NO_SHOW: 'Gelinmedi',
};

export function statusLabel(status: string): string {
  return STATUS_LABELS[status as AppointmentStatus] ?? status;
}

export function statusClass(status: string): string {
  return `badge-${status.toLowerCase()}`;
}

const DAY_SHORT = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
const DAY_LONG = ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi'];
const MONTHS = ['Ocak', 'Şubat', 'Mart', 'Nisan', 'Mayıs', 'Haziran', 'Temmuz', 'Ağustos', 'Eylül', 'Ekim', 'Kasım', 'Aralık'];

/** "2026-11-05" -> Date (yerel saat, saat dilimi kayması olmadan) */
export function parseDate(iso: string): Date {
  const [y, m, d] = iso.slice(0, 10).split('-').map(Number);
  return new Date(y, m - 1, d);
}

/** "2026-11-05T14:30:00" -> Date (yerel) */
export function parseDateTime(iso: string): Date {
  const [datePart, timePart = '00:00'] = iso.split('T');
  const d = parseDate(datePart);
  const [hh, mm] = timePart.split(':').map(Number);
  d.setHours(hh, mm, 0, 0);
  return d;
}

/** "HH:mm:ss" -> "HH:mm" */
export function hm(time: string): string {
  const t = time.slice(0, 5);
  // Gece yarısına kadar açık: 23:59 olarak saklanır, 24:00 gösterilir
  return t === '23:59' ? '24:00' : t;
}

/** "2026-11-05T14:30:00" -> "5 Kasım Perşembe · 14:30" */
export function formatLong(iso: string): string {
  const d = parseDateTime(iso);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${DAY_LONG[d.getDay()]} · ${p(d.getHours())}:${p(d.getMinutes())}`;
}

/** "2026-11-05T14:30:00" -> "5 Kasım 2026" */
export function formatShortDate(iso: string): string {
  const d = parseDate(iso);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}

export function dayShort(d: Date): string {
  return DAY_SHORT[d.getDay()];
}

export function monthShort(d: Date): string {
  return MONTHS[d.getMonth()].slice(0, 3);
}

/** Fiyat girilmemiş (0) hizmette "0 ₺" yerine müşteriye "Fiyat sorunuz" gösterilir. */
export function formatPrice(n: number): string {
  if (!n || n <= 0) return 'Fiyat sorunuz';
  return `${new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 }).format(n)} ₺`;
}

export function formatDuration(minutes: number | null | undefined): string | null {
  if (!minutes || minutes <= 0) return null;
  if (minutes < 60) return `~${minutes} dk`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m === 0 ? `~${h} sa` : `~${h} sa ${m} dk`;
}

/** Türkiye cep telefonu: 05XX XXX XX XX biçiminde girilmiş mi (backend ayrıca doğrular) */
/** Cep telefonu geçerli mi (TR ya da ülke kodlu yabancı numara). */
export function isValidPhone(raw: string): boolean {
  return isValidPhoneValue(raw);
}

/**
 * Adresi düzgün gösterir: fazla boşluk silinir, küçük harfle başlayan her kelimenin ilk harfi büyür
 * ("tecde malatya" → "Tecde Malatya"). Mobil uygulama kaydederken aynısını yapar (core/format.ts);
 * burada eski kayıtlar için.
 */
export function tidyAddress(s: string): string {
  return s
    .replace(/[ \t]+/g, ' ')
    .trim()
    .replace(/(^|[\s/(,.-])([a-zçğıöşü])/g, (_, sep: string, ch: string) => sep + ch.toLocaleUpperCase('tr-TR'));
}
