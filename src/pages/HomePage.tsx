import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { Button } from '../components/ui';
import { DEFAULT_DESCRIPTION, useSeo } from '../core/seo';
import { savedTokens } from '../core/storage';

/** Sık sorulan sorular: sayfada görünür, Google'a da FAQPage olarak verilir. */
const FAQ: { q: string; a: string }[] = [
  { q: 'Randevu almak için hesap açmam gerekiyor mu?', a: 'Hayır. Adını ve cep telefonunu yazman yeterli; şifre ya da üyelik yok.' },
  { q: 'Randevum hemen kesinleşiyor mu?', a: 'İsteğin işletmeye gider, berber onaylayınca kesinleşir. Onaylandığında ya da başka saat önerildiğinde sana SMS gelir ve randevu sayfandan da görürsün.' },
  { q: 'Randevumu nasıl iptal ederim?', a: 'İstek gönderince açılan randevu sayfasından (SMS’teki linkten de ulaşırsın) “İptal et” ile iptal edebilirsin. Randevuya çok az kala iptal kapanabilir; o durumda işletmeyi ara.' },
  { q: 'Berberimin sayfasını nasıl bulurum?', a: 'Dükkândaki QR kodu telefon kamerasıyla okut ya da işletmenin paylaştığı linke dokun. Kısa adını biliyorsan yukarıdaki kutuya yazabilirsin.' },
  { q: 'Telefon numaram ne için kullanılıyor?', a: 'Sadece randevunla ilgili bilgilendirme için (onay, değişiklik, hatırlatma). Reklam mesajı gönderilmez. Ayrıntılar Gizlilik ve KVKK sayfasında.' },
];

/**
 * Doğrudan ana adrese gelenler için: müşteriler normalde QR / link ile /b/{slug} sayfasına gelir.
 * Kısa adı bilen kişi buradan da açabilir.
 */
export function HomePage() {
  const navigate = useNavigate();
  const [slug, setSlug] = useState('');
  const hasRequests = savedTokens().length > 0;
  useSeo({
    title: 'Berberim · Online berber randevusu',
    description: DEFAULT_DESCRIPTION,
    path: '/',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQ.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })),
    },
  });

  function go(e: FormEvent) {
    e.preventDefault();
    const s = slug
      .trim()
      .toLocaleLowerCase('tr-TR')
      .replace(/^.*\/b\//, '')
      .replace(/[^a-z0-9-]/g, '');
    if (s) navigate(`/b/${s}`);
  }

  return (
    <div className="container narrow page">
      <div className="hero">
        <div className="hero-eyebrow">Online randevu</div>
        <h1 className="hero-title">Berberinin sayfasını aç, randevunu iste.</h1>
        <p className="hero-sub">
          İşletmenin QR kodunu telefonunun kamerasıyla okut ya da paylaştığı linke dokun. Hesap açmana gerek yok.
        </p>
      </div>

      <form className="card stack" onSubmit={go}>
        <label htmlFor="slug" style={{ fontWeight: 700 }}>
          İşletme kısa adı veya linki
        </label>
        <div className="row">
          <input id="slug" className="input" style={{ flex: 1 }} placeholder="örn. usta-berber" value={slug} onChange={(e) => setSlug(e.target.value)} />
          <Button type="submit" disabled={!slug.trim()}>
            Aç
          </Button>
        </div>
      </form>

      {hasRequests ? (
        <Link to="/randevularim" className="btn btn-secondary btn-block" style={{ marginTop: 16 }}>
          Randevularımı gör
        </Link>
      ) : null}

      <section className="faq" aria-labelledby="faq-title">
        <h2 id="faq-title">Sık sorulan sorular</h2>
        {FAQ.map((x) => (
          <details key={x.q}>
            <summary>{x.q}</summary>
            <p>{x.a}</p>
          </details>
        ))}
      </section>
    </div>
  );
}
