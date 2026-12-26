import { API_BASE_URL, ApiError } from '../core/api';
import type { Business } from '../core/types';

/**
 * Yönetici paneli API'si. Jetonlar sadece bu sekmede (sessionStorage) tutulur; sekme kapanınca çıkış yapılmış olur.
 * Erişim jetonu kısa ömürlü: 401 gelince yenileme jetonuyla bir kez yenilenir (aynı anda tek yenileme),
 * sunucunun döndürdüğü YENİ yenileme jetonu her seferinde kaydedilir, istek tekrarlanır.
 * Oturum yalnız sunucu yenileme jetonunu reddederse (400/401/403) kapanır; ağ hatası, 429 ve 5xx kapatmaz.
 */
const KEY = 'berberim_admin_token';
const REFRESH_KEY = 'berberim_admin_refresh';

export interface AdminCard {
  status: 'SCHEDULED' | 'ACTIVE' | 'PAST_DUE' | 'CANCELED' | 'STOPPED';
  /** yyyy-MM-dd */
  nextChargeOn: string | null;
  /** yyyy-MM-dd */
  graceEndsOn: string | null;
}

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
  /** Abonelik paketi (9 Ara); eski sunucu göndermez. */
  plan?: Plan;
  /** Kart aboneliği; hiç kart bağlanmamışsa null, eski sunucu göndermez. */
  card?: AdminCard | null;
}

export type Plan = 'BASLANGIC' | 'PRO';
export const PLAN_LABELS: Record<Plan, string> = { BASLANGIC: 'Başlangıç', PRO: 'Pro' };

export interface UpdateBusiness {
  extendYears?: number;
  /** Verilirse abonelik bu kadar ay uzar (extendYears ile birlikte gönderilmez). */
  extendMonths?: number;
  endsAt?: string;
  active?: boolean;
  trial?: boolean;
  published?: boolean;
  /** Tekrar ara tarihi (yyyy-MM-dd). */
  followUpOn?: string;
  /** true: takip tarihini siler. */
  clearFollowUp?: boolean;
  plan?: Plan;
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
  /** Kapatılmamış KART_FAZLA kayıtları, eskiden yeniye; eski sunucu göndermez. */
  cardDuplicates?: AuditEntry[];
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
  /** Verilirse abonelik bu kadar ay uzar (extendYears ile birlikte gönderilmez). */
  extendMonths?: number;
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
  /** Yalnız KART_FAZLA'da; kapatılma zamanı (ISO), eski sunucu göndermez. */
  resolvedAt?: string | null;
  /** Yalnız KART_FAZLA'da; kapatan yönetici, eski sunucu göndermez. */
  resolvedBy?: string | null;
}

export interface CreateBusiness {
  businessName: string;
  slug: string | null;
  ownerFullName: string;
  ownerEmail: string;
  ownerPassword: string;
  ownerPhone: string | null;
  subscriptionYears?: number;
  /** true: ücretsiz denemeyle açılır, süre sunucudaki deneme günü kadar olur. */
  trial?: boolean;
  plan?: Plan;
}

export type ProfileUpdate = Partial<Pick<Business, 'name' | 'category' | 'audience' | 'phoneNumber' | 'address' | 'latitude' | 'longitude' | 'bio' | 'instagramUrl' | 'avatarUrl' | 'workStartTime' | 'workEndTime' | 'closedDays'>>;

export function adminToken(): string | null {
  try {
    return sessionStorage.getItem(KEY);
  } catch {
    return null;
  }
}

function store(key: string, v: string | null) {
  try {
    if (v) sessionStorage.setItem(key, v);
    else sessionStorage.removeItem(key);
  } catch {
    /* yoksay */
  }
}

function setTokens(access: string | null, refresh: string | null) {
  store(KEY, access);
  store(REFRESH_KEY, refresh);
}

function refreshTokenValue(): string | null {
  try {
    return sessionStorage.getItem(REFRESH_KEY);
  } catch {
    return null;
  }
}

function parse(raw: string): ({ message?: string } & Record<string, unknown>) | null {
  try {
    return raw ? JSON.parse(raw) : null;
  } catch {
    return { message: raw };
  }
}

/** Sunucu yenileme jetonunu reddetti: oturum gerçekten bitti. */
class SessionExpired extends Error {}

let refreshing: Promise<void> | null = null;

/** Tek uçuşlu yenileme: aynı anda gelen 401'ler aynı yenilemeyi bekler. */
function refreshOnce(): Promise<void> {
  refreshing ??= (async () => {
    const rt = refreshTokenValue();
    if (!rt) throw new SessionExpired();
    let res: Response;
    try {
      res = await fetch(`${API_BASE_URL}/api/auth/refresh`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refreshToken: rt }) });
    } catch {
      throw new ApiError('Sunucuya ulaşılamadı.', 0);
    }
    const data = parse(await res.text());
    if (!res.ok) {
      if (res.status === 400 || res.status === 401 || res.status === 403) throw new SessionExpired();
      throw new ApiError(data?.message ?? `İşlem tamamlanamadı (${res.status}).`, res.status);
    }
    const access = data?.accessToken as string | undefined;
    if (!access) throw new SessionExpired();
    setTokens(access, (data?.refreshToken as string | undefined) ?? rt);
  })().finally(() => {
    refreshing = null;
  });
  return refreshing;
}

/** Yetkili istek: 401'de bir kez yenileyip tekrar dener. Oturum biterse jetonlar silinir ve 401 fırlatılır. */
async function send(path: string, init: RequestInit, auth: boolean, retried = false): Promise<unknown> {
  const headers = new Headers(init.headers);
  const token = adminToken();
  if (auth && token) headers.set('Authorization', `Bearer ${token}`);
  let res: Response;
  try {
    res = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });
  } catch {
    throw new ApiError('Sunucuya ulaşılamadı.', 0);
  }
  const data = parse(await res.text());
  if (res.ok) return data;
  if (res.status === 401 && auth && !retried) {
    try {
      await refreshOnce();
    } catch (e) {
      if (!(e instanceof SessionExpired)) throw e; // ağ / 429 / 5xx: oturum açık kalır
      setTokens(null, null);
      throw new ApiError('Oturumunuz sona erdi, lütfen tekrar giriş yapın.', 401);
    }
    return send(path, init, auth, true);
  }
  if (res.status === 401 && auth) setTokens(null, null);
  const code = typeof data?.errorCode === 'string' ? data.errorCode : undefined;
  throw new ApiError(data?.message ?? `İşlem tamamlanamadı (${res.status}).`, res.status, code);
}

async function call<T>(method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE', path: string, body?: unknown, auth = true): Promise<T> {
  const headers: Record<string, string> = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  return (await send(path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) }, auth)) as T;
}

async function callForm<T>(path: string, form: FormData): Promise<T> {
  return (await send(path, { method: 'POST', body: form }, true)) as T;
}

/** totpCode: sunucu TOTP_REQUIRED dediyse doğrulama uygulamasındaki 6 haneli kod. */
export async function adminLogin(email: string, password: string, totpCode?: string): Promise<void> {
  const body = { email: email.trim(), password, ...(totpCode ? { totpCode } : {}) };
  const r = await call<{ accessToken: string; refreshToken?: string; role: string }>('POST', '/api/auth/login', body, false);
  if (r.role !== 'ADMIN') throw new ApiError('Bu hesap yönetici değil.', 403);
  setTokens(r.accessToken, r.refreshToken ?? null);
}

/** Çıkış: sunucuda yenileme jetonu iptal edilir (arka planda, hata yok sayılır); yerel jetonlar hemen silinir. */
export function adminLogout() {
  const rt = refreshTokenValue();
  setTokens(null, null);
  if (rt) {
    fetch(`${API_BASE_URL}/api/auth/logout`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refreshToken: rt }), keepalive: true }).catch(() => undefined);
  }
}

export const listBusinesses = () => call<AdminBusiness[]>('GET', '/api/admin/businesses');
export const deleteBusiness = (id: number, confirmSlug: string) => call<void>('DELETE', `/api/admin/businesses/${id}`, { confirmSlug });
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
/** Tek işletmenin işlem kaydı, yeniden eskiye. */
export const isletmeKayitlari = (businessId: number, limit = 50) => call<AuditEntry[]>('GET', `/api/admin/audit?limit=${limit}&businessId=${businessId}`);
export const resolveAudit = (id: number, resolved: boolean) => call<AuditEntry>('PATCH', `/api/admin/audit/${id}`, { resolved });

export const getProfile =(id: number) => call<Business>('GET', `/api/admin/businesses/${id}/profile`);
export const updateProfile = (id: number, p: ProfileUpdate) => call<Business>('PUT', `/api/admin/businesses/${id}/profile`, p);
export const uploadMedia = (id: number, files: File[]) => {
  const f = new FormData();
  files.forEach((x) => f.append('files', x));
  return callForm<Business>(`/api/admin/businesses/${id}/media`, f);
};
export const deleteMedia = (id: number, url: string) => call<Business>('DELETE', `/api/admin/businesses/${id}/media?url=${encodeURIComponent(url)}`);

export interface InvoiceProfile {
  type: 'SAHIS' | 'SIRKET';
  firstName: string;
  lastName: string;
  companyTitle: string | null;
  taxNumber: string | null;
  taxOffice: string | null;
  phone: string;
  address: string;
  city: string;
  updatedAt: string;
}

/** Fatura bilgisi; hiç girilmemişse null (sunucu 204 döner). */
export const getInvoiceProfile = (id: number) => call<InvoiceProfile | null>('GET', `/api/admin/businesses/${id}/invoice-profile`);
