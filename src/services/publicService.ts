import { request } from '../core/api';
import type { BookingPayload, Business, BusinessBrief, BusinessReviews, DayAvailability, PublicAppointment, ReviewItem, Slot } from '../core/types';
import { DAY_STEP, collectDays } from '../core/dayRange';

/** Ana sayfada listelenen yayındaki işletmeler. */
export function getBusinesses(): Promise<BusinessBrief[]> {
  return request('GET', '/api/public/businesses');
}

/** İşletme vitrini (profil, galeri, berberler, hizmetler). */
export function getBusiness(slug: string): Promise<Business> {
  return request('GET', `/api/public/businesses/${encodeURIComponent(slug)}`);
}

/** Önümüzdeki günlerden hangilerinde boş saat var. */
export function getDays(slug: string, serviceIds: number[], staffId: number | null, days = DAY_STEP): Promise<DayAvailability[]> {
  return collectDays((count, from) => {
    const q = new URLSearchParams({ serviceIds: serviceIds.join(','), days: String(count) });
    if (staffId != null) q.set('staffId', String(staffId));
    if (from) q.set('from', from);
    return request('GET', `/api/public/businesses/${encodeURIComponent(slug)}/availability/days?${q}`);
  }, days);
}

/** Seçilen gün için istek gönderilebilecek 30 dk'lık saatler. */
export function getSlots(slug: string, serviceIds: number[], staffId: number | null, date: string): Promise<Slot[]> {
  const q = new URLSearchParams({ serviceIds: serviceIds.join(','), date });
  if (staffId != null) q.set('staffId', String(staffId));
  return request('GET', `/api/public/businesses/${encodeURIComponent(slug)}/availability?${q}`);
}

/** Randevu isteği gönder (PENDING olarak oluşur, berber onaylar). */
export function sendRequest(slug: string, payload: BookingPayload): Promise<PublicAppointment> {
  return request('POST', `/api/public/businesses/${encodeURIComponent(slug)}/appointments`, payload);
}

export function getAppointment(token: string): Promise<PublicAppointment> {
  return request('GET', `/api/public/appointments/${encodeURIComponent(token)}`);
}

export function cancelAppointment(token: string): Promise<PublicAppointment> {
  return request('POST', `/api/public/appointments/${encodeURIComponent(token)}/cancel`);
}

/** İşletmenin önerdiği yeni saati kabul et. */
export function acceptProposal(token: string): Promise<PublicAppointment> {
  return request('POST', `/api/public/appointments/${encodeURIComponent(token)}/proposal/accept`);
}

/** Saat değişikliği istendiğinde müşteri istediği boş saati seçer (aynı personel ve süre; işletme yeniden onaylar). */
export function rescheduleAppointment(token: string, startTime: string): Promise<PublicAppointment> {
  return request('POST', `/api/public/appointments/${encodeURIComponent(token)}/reschedule`, { startTime });
}

/** İşletmenin doğrulanmış müşteri değerlendirmeleri. */
export function getBusinessReviews(slug: string, limit = 20): Promise<BusinessReviews> {
  return request('GET', `/api/public/businesses/${encodeURIComponent(slug)}/reviews?limit=${limit}`);
}

/** Tamamlanan randevuya 1–5 yıldız değerlendirme gönder. */
export function submitReview(token: string, rating: number, comment?: string): Promise<ReviewItem> {
  return request('POST', `/api/public/appointments/${encodeURIComponent(token)}/review`, {
    rating,
    comment: comment?.trim() ? comment.trim() : null,
  });
}
