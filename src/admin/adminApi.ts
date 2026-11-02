import { API_BASE_URL, ApiError } from '../core/api';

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
  smsEnabled: boolean;
  appointmentsLast30Days: number;
}

export interface UpdateBusiness {
  extendYears?: number;
  endsAt?: string;
  active?: boolean;
  trial?: boolean;
  published?: boolean;
  smsEnabled?: boolean;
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

async function call<T>(method: 'GET' | 'POST' | 'PATCH', path: string, body?: unknown, auth = true): Promise<T> {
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
