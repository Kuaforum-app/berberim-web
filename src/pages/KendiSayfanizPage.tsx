import './KendiSayfaniz.css';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { basHarfler, kurulumHref } from '../core/kurulum';
import { useSeo } from '../core/seo';
import { SIHIRBAZ_TUR_SIRASI, SIHIRBAZ_VERI, VARSAYILAN_HIZMET_SECIMI, slugOlustur, type SihirbazTur } from '../core/sihirbazVeri';

export default function KendiSayfanizPage() {
  useSeo({
    title: 'Kendi sayfanızı görün | HadiBakıma',
    description: 'İşletmenizin adını ve hizmetlerini seçin; müşterinizin göreceği online randevu sayfasını 4 kısa adımda canlı görün.',
    path: '/kendi-sayfaniz',
  });

  const [adim, setAdim] = useState<1 | 2 | 3 | 4>(1);
  const [tur, setTur] = useState<SihirbazTur>('kuafor');
  const [ad, setAd] = useState<string>('');
  const [seciliHizmetler, setSeciliHizmetler] = useState<number[]>([...VARSAYILAN_HIZMET_SECIMI]);
  const [ornekUyari, setOrnekUyari] = useState<boolean>(false);

  const veri = SIHIRBAZ_VERI[tur];
  const gorunenAd = ad.trim().replace(/\s+/g, ' ') || veri.samples[0];
  const harfler = basHarfler(gorunenAd);
  const slug = slugOlustur(gorunenAd);
  const whatsappHref = kurulumHref(gorunenAd, veri.label);

  function adimGit(yeni: 1 | 2 | 3 | 4) {
    setAdim(yeni);
    setOrnekUyari(false);
    window.scrollTo(0, 0);
  }

  function turSec(t: SihirbazTur) {
    setTur(t);
    setSeciliHizmetler([...VARSAYILAN_HIZMET_SECIMI]);
  }

  function hizmetDegistir(idx: number) {
    setSeciliHizmetler((prev) => {
      if (prev.includes(idx)) {
        if (prev.length > 1) {
          return prev.filter((i) => i !== idx);
        }
        return prev;
      }
      if (prev.length < 5) {
        return [...prev, idx].sort((a, b) => a - b);
      }
      return prev;
    });
  }

  return (
    <div className="ks-page">
      <div className="ks-shell">
        <div className="ks-wiz">
          <header className={`ks-live-header${adim === 4 ? ' is-expanded' : ''}`}>
            <img className="ks-live-header-bg" src={veri.img} alt="" />
            <div className="ks-live-header-scrim" aria-hidden="true" />
            <div className="ks-live-nav">
              {adim === 1 ? (
                <Link to="/" className="ks-pill-back">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M19 12H5" />
                    <path d="M11 18l-6-6 6-6" />
                  </svg>
                  <span>Ana sayfa</span>
                </Link>
              ) : (
                <button type="button" className="ks-pill-back" onClick={() => adimGit((adim - 1) as 1 | 2 | 3)}>
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M19 12H5" />
                    <path d="M11 18l-6-6 6-6" />
                  </svg>
                  <span>Geri</span>
                </button>
              )}
              <span className="ks-pill-step">{adim < 4 ? `Adım ${adim} / 4` : 'Canlı önizleme'}</span>
            </div>
            {adim < 4 && (
              <div className="ks-live-identity">
                <div className="ks-live-id-av" aria-hidden="true">{harfler}</div>
                <div className="ks-live-id-meta">
                  <strong>{gorunenAd}</strong>
                  <span>{veri.label} · {seciliHizmetler.length} hizmet</span>
                </div>
              </div>
            )}
          </header>
          <main className={`ks-drawer${adim === 4 ? ' is-vitrin' : ''}`}>
            {adim === 1 && (
              <div className="ks-drawer-panel">
                <h1 className="ks-drawer-title">Hangi alanda çalışıyorsunuz?</h1>
                <p className="ks-drawer-sub">Yukarıdaki sayfa kapağı seçiminize göre anında değişir.</p>
                <div className="ks-kind-pills">
                  {SIHIRBAZ_TUR_SIRASI.map((t) => {
                    const item = SIHIRBAZ_VERI[t];
                    return (
                      <button
                        key={t}
                        type="button"
                        className={'ks-kind-tile' + (tur === t ? ' is-selected' : '')}
                        aria-pressed={tur === t}
                        onClick={() => turSec(t)}
                      >
                        <div className="ks-kind-tile-top">
                          <img src={item.img} alt={item.label} />
                          <span className="ks-kind-dot">
                            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                              <path d="M20 6L9 17l-5-5" />
                            </svg>
                          </span>
                        </div>
                        <strong>{item.label}</strong>
                        <small>{item.hint}</small>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            {adim === 2 && (
              <div className="ks-drawer-panel">
                <h1 className="ks-drawer-title">İşletmenizin adı ne olsun?</h1>
                <p className="ks-drawer-sub">Yazdıkça yukarıdaki canlı önizlemede güncellenir.</p>
                <input
                  className="ks-editorial-input"
                  type="text"
                  maxLength={40}
                  placeholder={veri.samples[0]}
                  value={ad}
                  onChange={(e) => setAd(e.target.value)}
                  aria-label="İşletme adı"
                  autoComplete="off"
                />
                <div className="ks-quick-picks">
                  {veri.samples.map((s) => (
                    <button key={s} type="button" className="ks-quick-pick" onClick={() => setAd(s)}>
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {adim === 3 && (
              <div className="ks-drawer-panel">
                <h1 className="ks-drawer-title">Örnek hizmetlerinizi seçin</h1>
                <p className="ks-drawer-sub">En az 1, en çok 5 hizmet işaretleyin.</p>
                <div className="ks-svc-chips">
                  {veri.services.map((sv, idx) => {
                    const secili = seciliHizmetler.includes(idx);
                    return (
                      <button
                        key={sv.name}
                        type="button"
                        className={'ks-svc-row' + (secili ? ' is-selected' : '')}
                        aria-pressed={secili}
                        onClick={() => hizmetDegistir(idx)}
                      >
                        <span>
                          <strong>{sv.name}</strong>
                          <small>{sv.dur}</small>
                        </span>
                        <span className="ks-svc-pill-state">{secili ? 'Seçili' : 'Ekle'}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
            {adim === 4 && (
              <div className="ks-drawer-panel ks-drawer-panel--vitrin">
                <div className="ks-full-vitrin-head">
                  <div className="ks-fv-avatar" aria-hidden="true">{harfler}</div>
                  <span className="ks-fv-status">Açık · Randevu alıyor</span>
                </div>
                <h1 className="ks-fv-name">{gorunenAd}</h1>
                <p className="ks-fv-sub">{veri.label}</p>
                <div className="ks-fv-info-bar">
                  <span>hadibakima.com/b/{slug}</span>
                  <span>QR ile anında açılır</span>
                </div>
                <ul className="ks-fv-list">
                  {seciliHizmetler.map((idx) => {
                    const sv = veri.services[idx];
                    return (
                      <li key={sv.name}>
                        <span>{sv.name}</span>
                        <span>{sv.dur}</span>
                      </li>
                    );
                  })}
                </ul>
                <button type="button" className="ks-fv-book" onClick={() => setOrnekUyari(true)}>
                  Randevu isteyin
                </button>
                {ornekUyari && (
                  <div className="ks-fv-toast" role="status">
                    Örnek önizleme: gerçek sayfanızda müşteriniz buradan boş saat seçip randevu isteği gönderir.
                  </div>
                )}
                <div className="ks-owner-bar">
                  <p>Kendi fotoğraflarınız ve fiyatlarınızla 1 günde hazır.</p>
                  <a className="ks-btn-sand" href={whatsappHref} target="_blank" rel="noopener">
                    1 ay ücretsiz deneyin
                  </a>
                  <button type="button" className="ks-btn-sub-dark" onClick={() => adimGit(1)}>
                    Bilgileri değiştirin
                  </button>
                </div>
              </div>
            )}
            {adim < 4 && (
              <div className="ks-drawer-foot">
                <button type="button" className="ks-btn-sand" onClick={() => adimGit((adim + 1) as 2 | 3 | 4)}>
                  {adim === 1 ? 'Devam edin' : adim === 2 ? 'Hizmetleri seçin' : 'Sayfamı aç'}
                </button>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
}
