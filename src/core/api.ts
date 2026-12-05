/**
 * API istemcisi — tüm HTTP isteklerinin tek geçiş noktası.
 * Müşteri tarafı giriş yapmaz; sadece /api/public uçları kullanılır.
 */

/** Backend adresi (VITE_API_BASE_URL ile değiştirilebilir, bkz. .env.example). */
export const API_BASE_URL: string = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080';

export class ApiError extends Error {
  readonly status: number;
  /** Sunucunun kararlı hata kodu (örn. SLOT_TAKEN). Metin yerine bunu kontrol edin. */
  readonly errorCode?: string;

  constructor(message: string, status: number, errorCode?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errorCode = errorCode;
  }

  /** Kararlı kod eşleşiyor mu? Eski sunucular kodu göndermezse false döner. */
  is(code: string): boolean {
    return this.errorCode === code;
  }
}

type Method = 'GET' | 'POST';

/** İstek en geç bu sürede yanıtlanmazsa iptal edilir. Sunucu yanıt vermezse buton sonsuza kadar beklemesin. */
const TIMEOUT_MS = 15000;

export async function request<T>(method: Method, path: string, body?: unknown): Promise<T> {
  let response: Response;
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), TIMEOUT_MS);
  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body),
      signal: ctrl.signal,
    });
  } catch (e) {
    // İptal = zaman aşımı; diğer hatalar ağ/bağlantı hatası
    const timedOut = e instanceof DOMException && e.name === 'AbortError';
    throw new ApiError(
      timedOut
        ? 'Sunucu yanıt vermedi. Bağlantınızı kontrol edip tekrar deneyin.'
        : 'Sunucuya ulaşılamadı. İnternet bağlantınızı kontrol edin.',
      0,
      timedOut ? 'TIMEOUT' : 'NETWORK',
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
    const obj = data && typeof data === 'object' ? (data as { message?: unknown; errorCode?: unknown }) : null;
    const msg = typeof obj?.message === 'string' ? obj.message : `İşlem tamamlanamadı (${response.status}).`;
    const code = typeof obj?.errorCode === 'string' ? obj.errorCode : undefined;
    throw new ApiError(msg, response.status, code);
  }
  return data as T;
}

export function errorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return 'Beklenmeyen bir hata oluştu.';
}

/** Backend'e yüklenen dosyalar "/uploads/..." döner; tam adrese çevirir. Dış bağlantılar olduğu gibi kalır. */
export function mediaUrl(url: string | null | undefined): string | undefined {
  if (!url) return undefined;
  return url.startsWith('/') ? `${API_BASE_URL}${url}` : url;
}

/** Küçük kopyası üretilebilen genişlikler (backend ThumbnailService beyaz listesiyle aynı). */
const THUMB_WIDTHS = [160, 320, 480, 800] as const;

/**
 * `/uploads/3/uuid.jpg` → `/thumbs/3/uuid.jpg?w=480`.
 * Mutlak adres de kabul edilir (`http://host/uploads/...`): çağıran taraf genelde mediaUrl'den
 * geçmiş tam adres tutuyor. Yüklenen fotoğraf değilse (unsplash gibi dış URL) null döner.
 */
export function thumbUrl(url: string, width: number): string | null {
  const i = url.indexOf('/uploads/');
  if (i < 0) return null;
  const rest = url.slice(i + '/uploads/'.length);
  if (!/^\d+\/[A-Za-z0-9._-]+$/.test(rest)) return null;
  return `${API_BASE_URL}/thumbs/${rest}?w=${width}`;
}

/**
 * Küçük kopya gelmezse (sunucuda /thumbs yönlendirmesi yoksa) orijinal fotoğrafa düşer.
 * Kullanım: <img onError={fallbackToOriginal(url)} …>
 */
export function fallbackToOriginal(url: string | null | undefined) {
  return (e: { currentTarget: HTMLImageElement }) => {
    const img = e.currentTarget;
    const original = mediaUrl(url);
    if (!original || img.dataset.fallback) return;
    img.dataset.fallback = '1';
    img.removeAttribute('srcset');
    img.src = original;
  };
}

/**
 * `srcset` metni: ekranına uygun genişliği tarayıcı seçer, yalnız bir dosya indirilir.
 * Ölçüsü zaten küçük görsellerde ve dış URL'lerde null (düz `src` yeterli).
 */
export function imageSrcSet(url: string | null | undefined): string | undefined {
  if (!url) return undefined;
  const parts = THUMB_WIDTHS.map((w) => {
    const u = thumbUrl(url, w);
    return u ? `${u} ${w}w` : null;
  }).filter((x): x is string => x !== null);
  return parts.length > 0 ? parts.join(', ') : undefined;
}
