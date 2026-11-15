import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';

import { Button } from '../components/ui';
import { mediaUrl } from '../core/api';
import { startPageMotion } from '../core/motion';
import { DEFAULT_DESCRIPTION, useSeo } from '../core/seo';
import { savedTokens } from '../core/storage';
import type { BusinessBrief } from '../core/types';
import { getBusinesses } from '../services/publicService';

/** Sık sorulan sorular: sayfada görünür, Google'a da FAQPage olarak verilir. */
const FAQ: { q: string; a: string }[] = [
  { q: 'Randevu almak için hesap açmam gerekiyor mu?', a: 'Hayır. Adını ve cep telefonunu yazman yeterli; şifre ya da üyelik yok.' },
  { q: 'Randevum hemen kesinleşiyor mu?', a: 'İsteğin işletmeye gider, personel onaylayınca kesinleşir. Durumu istediğin an randevu sayfandan görebilirsin; sayfa kendiliğinden güncellenir. Sayfanın linkini kaydet, randevunu oradan takip edersin.' },
  { q: 'Randevumu nasıl iptal ederim?', a: 'İstek gönderince açılan randevu sayfasından (ya da “Randevularım” bölümünden) “İptal et” ile iptal edebilirsin. Randevuya çok az kala iptal kapanabilir; o durumda işletmeyi ara.' },
  { q: 'İşletmenin sayfasını nasıl bulurum?', a: 'İşletmedeki QR kodu telefon kamerasıyla okut ya da işletmenin paylaştığı linke dokun. Kısa adını biliyorsan yukarıdaki kutuya yazabilirsin.' },
  { q: 'Telefon numaram ne için kullanılıyor?', a: 'Sadece randevun için: işletme seni tanısın ve gerekirse arayabilsin. Reklam mesajı gönderilmez. Ayrıntılar Gizlilik ve KVKK sayfasında.' },
];

/**
 * Doğrudan ana adrese gelenler için: müşteriler normalde QR / link ile /b/{slug} sayfasına gelir.
 * Kısa adı bilen kişi buradan da açabilir.
 */
export function HomePage() {
  const navigate = useNavigate();
  const [slug, setSlug] = useState('');
  const [businesses, setBusinesses] = useState<BusinessBrief[]>([]);
  const pageRef = useRef<HTMLDivElement>(null);
  // Yumuşak kaydırma + kaydırdıkça beliren bölümler (yalnız bu sayfada; bkz. core/motion.ts)
  useLayoutEffect(() => (pageRef.current ? startPageMotion(pageRef.current) : undefined), []);
  const hasRequests = savedTokens().length > 0;
  useSeo({
    title: 'HadiBakıma · Online randevu',
    description: DEFAULT_DESCRIPTION,
    path: '/',
    jsonLd: {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      mainEntity: FAQ.map((x) => ({ '@type': 'Question', name: x.q, acceptedAnswer: { '@type': 'Answer', text: x.a } })),
    },
  });

  // Anlaşmalı işletmeler: hata ya da boş liste durumunda bölüm hiç çizilmez.
  useEffect(() => {
    let alive = true;
    getBusinesses()
      .then((list) => {
        if (alive) setBusinesses(list);
      })
      .catch(() => {
        if (alive) setBusinesses([]);
      });
    return () => {
      alive = false;
    };
  }, []);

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
    <div className="container narrow page" ref={pageRef}>
      <div className="hero">
        <div className="hero-eyebrow">Online randevu</div>
        <h1 className="hero-title">İşletmenin sayfasını aç, randevunu iste.</h1>
        <p className="hero-sub">
          İşletmenin QR kodunu telefonunun kamerasıyla okut ya da paylaştığı linke dokun. Hesap açmana gerek yok.
        </p>
      </div>

      <form className="card stack" onSubmit={go}>
        <label htmlFor="slug" style={{ fontWeight: 700 }}>
          İşletme kısa adı veya linki
        </label>
        <div className="row">
          <input id="slug" className="input" style={{ flex: 1 }} placeholder="örn. guzellik-merkezi" value={slug} onChange={(e) => setSlug(e.target.value)} />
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

      {businesses.length > 0 ? (
        <section className="stack" aria-labelledby="businesses-title" data-reveal>
          <h2 id="businesses-title">Anlaşmalı işletmeler</h2>
          {businesses.map((b) => (
            <Link key={b.slug} to={`/b/${b.slug}`} className="card row" style={{ alignItems: 'center', gap: 12 }}>
              {b.avatarUrl ? (
                <img
                  src={mediaUrl(b.avatarUrl)}
                  alt=""
                  style={{ width: 44, height: 44, borderRadius: '50%', objectFit: 'cover', flexShrink: 0 }}
                />
              ) : (
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 700,
                    flexShrink: 0,
                  }}
                >
                  {b.name.charAt(0)}
                </div>
              )}
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700 }}>{b.name}</div>
                {b.address ? <div className="small muted">{b.address}</div> : null}
              </div>
            </Link>
          ))}
        </section>
      ) : null}

      <section className="faq" aria-labelledby="faq-title" data-reveal>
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
