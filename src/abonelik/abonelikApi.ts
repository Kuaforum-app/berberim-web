import { ApiError, API_BASE_URL } from '../core/api';
import { rakamlar, telefonRakamlari } from './abonelikOrtak';
import type { Abonelik, Donem, Fatura, Paket } from './abonelikOrtak';

export interface Oturum {
  jeton: string;
  yenileme: string | null;
  isletme: string;
  sahip: string;
  eposta: string;
}

export interface KartFormuYaniti {
  token: string;
  content: string;
  chargesNow: boolean;
}

interface LoginYaniti {
  accessToken: string;
  refreshToken: string | null;
  role: string;
  businessName: string;
  fullName: string;
}

const KEY = 'hb.abonelik.oturum';
const TIMEOUT_MS = 30000;

type Yontem = 'GET' | 'POST' | 'DELETE';

export function oturum(): Oturum | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const o = JSON.parse(raw) as Partial<Oturum> | null;
    if (!o || typeof o.jeton !== 'string') return null;
    return {
      jeton: o.jeton,
      yenileme: typeof o.yenileme === 'string' ? o.yenileme : null,
      isletme: typeof o.isletme === 'string' ? o.isletme : '',
      sahip: typeof o.sahip === 'string' ? o.sahip : '',
      eposta: typeof o.eposta === 'string' ? o.eposta : '',
    };
  } catch {
    return null;
  }
}

export function oturumuSil(): void {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // yoksay
  }
}

async function cagir<T>(yontem: Yontem, yol: string, govde?: unknown, yetkili = true): Promise<T> {
  const basliklar: Record<string, string> = {};
  if (govde !== undefined) basliklar['Content-Type'] = 'application/json';
  if (yetkili) {
    const o = oturum();
    if (!o) throw new ApiError('Oturumunuz sona erdi, lütfen tekrar giriş yapın.', 401);
    basliklar.Authorization = `Bearer ${o.jeton}`;
  }

  let response: Response;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    response = await fetch(`${API_BASE_URL}${yol}`, {
      method: yontem,
      headers: basliklar,
      body: govde === undefined ? undefined : JSON.stringify(govde),
      signal: ctrl.signal,
    });
  } catch (e) {
    const zamanAsimi = e instanceof DOMException && e.name === 'AbortError';
    throw new ApiError(
      zamanAsimi
        ? 'Sunucu yanıt vermedi. Bağlantınızı kontrol edip tekrar deneyin.'
        : 'Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edin.',
      0,
    );
  } finally {
    clearTimeout(timer);
  }

  const raw = await response.text();
  let data: unknown = null;
  if (raw) {
    try {
      data = JSON.parse(raw);
    } catch {
      data = raw;
    }
  }

  if (!response.ok) {
    if (response.status === 401 && yetkili) {
      oturumuSil();
      throw new ApiError('Oturumunuz sona erdi, lütfen tekrar giriş yapın.', 401);
    }
    const obj = data && typeof data === 'object' ? (data as { message?: unknown; errorCode?: unknown }) : null;
    const msg = typeof obj?.message === 'string' ? obj.message : `İşlem tamamlanamadı (${response.status}).`;
    const code = typeof obj?.errorCode === 'string' ? obj.errorCode : undefined;
    throw new ApiError(msg, response.status, code);
  }
  return data as T;
}

export async function girisYap(eposta: string, sifre: string): Promise<Oturum> {
  const y = await cagir<LoginYaniti>('POST', '/api/auth/login', { email: eposta, password: sifre }, false);
  if (y.role !== 'OWNER') {
    if (y.refreshToken) {
      try {
        await cagir<void>('POST', '/api/auth/logout', { refreshToken: y.refreshToken }, false);
      } catch {
        // kapatma hatası yutulur
      }
    }
    throw new ApiError('Bu hesap personel hesabıdır. Abonelik ve ödeme sayfası yalnız işletme sahibi içindir.', 403);
  }
  const o: Oturum = {
    jeton: y.accessToken,
    yenileme: y.refreshToken ?? null,
    isletme: y.businessName,
    sahip: y.fullName,
    eposta,
  };
  try {
    sessionStorage.setItem(KEY, JSON.stringify(o));
  } catch {
    // depolama kapalıysa oturum yalnız bellekte kalır
  }
  return o;
}

export function cikisYap(): void {
  const o = oturum();
  oturumuSil();
  if (!o?.yenileme) return;
  void fetch(`${API_BASE_URL}/api/auth/logout`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ refreshToken: o.yenileme }),
    keepalive: true,
  }).catch(() => {});
}

export function kodIste(eposta: string): Promise<void> {
  return cagir<void>('POST', '/api/auth/forgot-password', { email: eposta }, false);
}

export function kodDogrula(eposta: string, kod: string): Promise<void> {
  return cagir<void>('POST', '/api/auth/verify-reset-code', { email: eposta, code: kod }, false);
}

export function sifreBelirle(eposta: string, kod: string, yeni: string): Promise<void> {
  return cagir<void>('POST', '/api/auth/reset-password', { email: eposta, code: kod, newPassword: yeni }, false);
}

export function abonelikGetir(): Promise<Abonelik> {
  return cagir<Abonelik>('GET', '/api/owner/card-subscription');
}

export function kartFormuAc(paket: Paket, donem: Donem, f: Fatura): Promise<KartFormuYaniti> {
  return cagir<KartFormuYaniti>('POST', '/api/owner/card-subscription/checkout', {
    plan: paket,
    period: donem,
    firstName: f.ad.trim(),
    lastName: f.soyad.trim(),
    phone: telefonRakamlari(f.telefon),
    identityNumber: rakamlar(f.tckn),
    address: f.adres.trim(),
    city: f.il,
    termsAccepted: true,
    invoiceType: f.tur,
    companyTitle: f.tur === 'SIRKET' ? (f.unvan.trim() || null) : null,
    taxNumber: f.tur === 'SIRKET' ? (rakamlar(f.vergiNo) || null) : null,
    taxOffice: f.vergiDairesi.trim() || null,
  });
}

export function kartDegistir(): Promise<KartFormuYaniti> {
  return cagir<KartFormuYaniti>('POST', '/api/owner/card-subscription/card');
}

export function abonelikIptal(): Promise<void> {
  return cagir<void>('DELETE', '/api/owner/card-subscription');
}
