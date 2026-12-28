import { useEffect } from 'react';

/**
 * Sayfa başına arama motoru / paylaşım bilgileri: başlık, açıklama, canonical adres, indekslenme
 * ve isteğe bağlı yapılandırılmış veri (JSON-LD). Google JavaScript'i çalıştırıp bunları okur;
 * WhatsApp gibi botlar için işletme sayfası önizlemesini ayrıca backend üretir (/paylas/b/{slug}).
 */
export interface SeoOptions {
  title: string;
  description?: string;
  /** Kök göreli yol, ör. "/b/usta-berber". Verilmezse sayfanın kendi yolu (sorgu parametresiz). */
  path?: string;
  /** Kişisel sayfalar (randevu linki, davet) arama motorlarına girmesin. */
  noindex?: boolean;
  /** schema.org nesnesi (HairSalon, FAQPage …). */
  jsonLd?: object | null;
}

export const SITE_NAME = 'HadiBakıma';
export const DEFAULT_DESCRIPTION =
  'HadiBakıma — kuaför, güzellik salonu, masaj, spa ve nail art için online randevu sistemi. Müşteriniz QR okur, siz onaylarsınız.';

function setMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

function setLink(rel: string, href: string) {
  let el = document.head.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement('link');
    el.setAttribute('rel', rel);
    document.head.appendChild(el);
  }
  el.setAttribute('href', href);
}

export function useSeo({ title, description = DEFAULT_DESCRIPTION, path, noindex = false, jsonLd = null }: SeoOptions) {
  const ld = jsonLd ? JSON.stringify(jsonLd) : '';
  useEffect(() => {
    const url = window.location.origin + (path ?? window.location.pathname);
    document.title = title;
    setMeta('name', 'description', description);
    setMeta('name', 'robots', noindex ? 'noindex, nofollow' : 'index, follow');
    setMeta('property', 'og:title', title);
    setMeta('property', 'og:description', description);
    setMeta('property', 'og:url', url);
    setMeta('name', 'twitter:title', title);
    setMeta('name', 'twitter:description', description);
    setLink('canonical', url);

    let script: HTMLScriptElement | null = null;
    if (ld) {
      script = document.createElement('script');
      script.type = 'application/ld+json';
      script.dataset.seo = '1';
      script.text = ld;
      document.head.appendChild(script);
    }
    return () => {
      script?.remove();
    };
  }, [title, description, path, noindex, ld]);
}
