import { API_BASE_URL, ApiError } from '../core/api';
import type { Business } from '../core/types';

/**
 * Yönetici paneli API'si. Token sadece bu sekmede (sessionStorage) tutulur; sekme kapanınca çıkış yapılmış olur.
 */
const KEY = 'berberim_admin_token';

export interface AdminBusiness {
  id: number;
  name: string;
  slug: string;
  publicUrl: string;
  ownerName: string | null;
  ownerEmail: string | null;
  ownerPhone: string | null;
  staffCount: number;
  active: boolean;
  subscriptionEndsAt: string | null;
  subscriptionActive: boolean;
  trial: boolean;
  createdAt: string;
  published: boolean;
  appointmentsLast30Days: number;
  /** Yöneticinin "tekrar ara" tarihi (yyyy-MM-dd), yoksa null. */
  followUpOn?: string | null;
  /** İşletmeden birinin son girişi / uygulamayı açması (ISO tarih-saat), hiç yoksa null. */
  lastSeenAt?: string | null;
}

export interface UpdateBusiness {
  extendYears?: number;
  endsAt?: string;
  active?: boolean;
  trial?: boolean;
  published?: boolean;
  /** Tekrar ara tarihi (yyyy-MM-dd). */
  followUpOn?: string;
  /** true: takip tarihini siler. */
  clearFollowUp?: boolean;
}

export interface AdminOverview {
  totalBusinesses: number;
  activeTrials: number;
  paying: number;
  trialsEndingIn7Days: number;
  expired: number;
  stopped: number;
  newLast7Days: number;
  usedLast30Days: number;
  /** TL */
  revenueThisMonth: number;
  revenueLastMonth: number;
  /** Takip tarihi bugün ya da geçmiş olanlar, tarihe göre sıralı. */
  followUpsDue: AdminBusiness[];
}

export type PaymentMethod = 'HAVALE' | 'NAKIT' | 'KART' | 'DIGER';
export const PAYMENT_METHODS: { value: PaymentMethod; label: string }[] = [
  { value: 'HAVALE', label: 'Havale / EFT' },
  { value: 'NAKIT', label: 'Nakit' },
  { value: 'KART', label: 'Kart' },
  { value: 'DIGER', label: 'Diğer' },
];

export interface Payment {
  id: number;
  businessId: number | null;
  businessName: string;
  amount: number;
  /** yyyy-MM-dd */
  paidOn: string;
  method: PaymentMethod;
  note: string | null;
  createdBy: string;
  createdAt: string;
}

export interface AddPayment {
  amount: number;
  paidOn: string;
  method: PaymentMethod;
  note?: string | null;
  /** Verilirse abonelik bu kadar yıl uzar (ayrı PATCH gerekmez). */
  extendYears?: number;
}

export interface Note {
  id: number;
  text: string;
  createdBy: string;
  createdAt: string;
}

export type AuditAction = 'ISLETME_ACILDI' | 'ABONELIK_GUNCELLENDI' | 'ODEME_EKLENDI' | 'ODEME_SILINDI' | 'NOT_EKLENDI' | 'NOT_SILINDI';
export const AUDIT_LABELS: Record<string, string> = {
  ISLETME_ACILDI: 'İşletme açıldı',
  ABONELIK_GUNCELLENDI: 'Abonelik güncellendi',
  ODEME_EKLENDI: 'Ödeme eklendi',
  ODEME_SILINDI: 'Ödeme silindi',
  NOT_EKLENDI: 'Not eklendi',
  NOT_SILINDI: 'Not silindi',
};

export interface AuditEntry {
  id: number;
  actor: string;
  businessId: number | null;
  businessName: string | null;
  action: AuditAction | string;
  detail: string | null;
  createdAt: string;
}

export interface CreateBusiness {
  businessName: string;
  slug: string | null;
  ownerFullName: string;
  ownerEmail: string;
  ownerPassword: string;
  ownerPhone: string | null;
  subscriptionYears: number;
}

export type ProfileUpdate = Partial<Pick<Business, 'name' | 'category' | 'audience' | 'phoneNumber' | 'address' | 'latitude' | 'longitude' | 'bio' | 'instagramUrl' | 'avatarUrl' | 'workStartTime' | 'workEndTime' | 'closedDays'>>;

export function adminToken(): string | null {
  try {
    return sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function setToken(t: string | null) {
  try {
    if (t) sessionStorage.setItem(KEY, t);
    else sessionStorage.removeItem(KEY);
  } catch {
    /* yoksay */
  }
}

async function call<T>(method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE', path: string, body?: unknown, auth = true): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const token = adminToken();
  if (auth && token) headers.Authorization = `Bearer ${token}`;
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  } catch {
    throw new ApiError('Sunucuya ulaşılamadı.', 0);
  }
  const raw = await res.text();
  const data = raw ? JSON.parse(raw) : null;
  if (!res.ok) {
    if (res.status === 401 && auth) setToken(null);
    throw new ApiError(data?.message ?? `İşlem tamamlanamadı (${res.status}).`, res.status);
  }
  return data as T;
}

async function callForm<T>(path: string, form: FormData): Promise<T> {
  const headers: Record<string, string> = {};
  const token = adminToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, { method: 'POST', headers, body: form });
  } catch {
    throw new ApiError('Sunucuya ulaşılamadı.', 0);
  }
  const raw = await res.text();
  const data = raw ? JSON.parse(raw) : null;
  if (!res.ok) {
    if (res.status === 401) setToken(null);
    throw new ApiError(data?.message ?? `İşlem tamamlanamadı (${res.status}).`, res.status);
  }
  return data as T;
}

export async function adminLogin(email: string, password: string): Promise<void> {
  const r = await call<{ accessToken: string; role: string }>('POST', '/api/auth/login', { email: email.trim(), password }, false);
  if (r.role !== 'ADMIN') throw new ApiError('Bu hesap yönetici değil.', 403);
  setToken(r.accessToken);
}

export function adminLogout() {
  setToken(null);
}

export const listBusinesses = () => call<AdminBusiness[]>('GET', '/api/admin/businesses');
export const updateBusiness = (id: number, p: UpdateBusiness) => call<AdminBusiness>('PATCH', `/api/admin/businesses/${id}`, p);
export const createBusiness = (p: CreateBusiness) => call<AdminBusiness>('POST', '/api/admin/businesses', p);
export const getOverview = () => call<AdminOverview>('GET', '/api/admin/overview');
export const listPayments = (businessId: number) => call<Payment[]>('GET', `/api/admin/businesses/${businessId}/payments`);
export const addPayment = (businessId: number, p: AddPayment) => call<Payment>('POST', `/api/admin/businesses/${businessId}/payments`, p);
export const allPayments = (from?: string, to?: string) => {
  const q = new URLSearchParams();
  if (from) q.set('from', from);
  if (to) q.set('to', to);
  const qs = q.toString();
  return call<Payment[]>('GET', `/api/admin/payments${qs ? `?${qs}` : ''}`);
};
export const deletePayment = (paymentId: number) => call<void>('DELETE', `/api/admin/payments/${paymentId}`);
export const listNotes = (businessId: number) => call<Note[]>('GET', `/api/admin/businesses/${businessId}/notes`);
export const addNote = (businessId: number, text: string) => call<Note>('POST', `/api/admin/businesses/${businessId}/notes`, { text });
export const deleteNote = (noteId: number) => call<void>('DELETE', `/api/admin/notes/${noteId}`);
export const listAudit = (limit = 100) => call<AuditEntry[]>('GET', `/api/admin/audit?limit=${limit}`);

export const getProfile = (id: number) => call<Business>('GET', `/api/admin/businesses/${id}/profile`);
export const updateProfile = (id: number, p: ProfileUpdate) => call<Business>('PUT', `/api/admin/businesses/${id}/profile`, p);
export const uploadMedia = (id: number, files: File[]) => {
  const f = new FormData();
  files.forEach((x) => f.append('files', x));
  return callForm<Business>(`/api/admin/businesses/${id}/media`, f);
};
export const deleteMedia = (id: number, url: string) => call<Business>('DELETE', `/api/admin/businesses/${id}/media?url=${encodeURIComponent(url)}`);
