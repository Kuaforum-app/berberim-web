/**
 * Müşterinin hesabı yok: gönderdiği isteklerin anahtarları (manageToken) ve
 * ad/telefon bilgisi bu cihazda saklanır. Tarayıcı depolaması bazı durumlarda
 * kapalı olabildiği için tüm erişimler try/catch içinde.
 */

const TOKENS_KEY = 'berberim.requests';
const CONTACT_KEY = 'berberim.contact';

export interface SavedContact {
  name: string;
  phone: string;
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* depolama kapalı: sessizce geç */
  }
}

export function savedTokens(): string[] {
  const list = read<unknown>(TOKENS_KEY, []);
  return Array.isArray(list) ? list.filter((x): x is string => typeof x === 'string') : [];
}

export function rememberToken(token: string): void {
  const list = savedTokens().filter((t) => t !== token);
  write(TOKENS_KEY, [token, ...list].slice(0, 30));
}

export function forgetToken(token: string): void {
  write(TOKENS_KEY, savedTokens().filter((t) => t !== token));
}

export function savedContact(): SavedContact | null {
  const c = read<SavedContact | null>(CONTACT_KEY, null);
  return c && typeof c.name === 'string' && typeof c.phone === 'string' ? c : null;
}

export function rememberContact(contact: SavedContact): void {
  write(CONTACT_KEY, contact);
}
