import { useCallback, useEffect, useRef, useState } from 'react';
import '../styles/abonelik.css';
import { useSeo } from '../core/seo';
import { legal } from '../core/legal';
import { ApiError, errorMessage } from '../core/api';
import { bugunIso, tarih } from '../abonelik/abonelikOrtak';
import type { Abonelik } from '../abonelik/abonelikOrtak';
import { oturum, oturumuSil, cikisYap, abonelikGetir } from '../abonelik/abonelikApi';
import type { Oturum } from '../abonelik/abonelikApi';
import { AbonelikGiris } from '../abonelik/AbonelikGiris';
import { AbonelikForm } from '../abonelik/AbonelikForm';
import { AbonelikYonetim } from '../abonelik/AbonelikYonetim';
import { AbonelikSonuc, OdemeKapali } from '../abonelik/AbonelikSonuc';
import type { Sonuc } from '../abonelik/AbonelikSonuc';

/** Kart gerçekten kayıtlı ve ödemenin sonucu belli mi? Adresteki ?sonuc değerine güvenilmez. */
function kesinlesti(a: Abonelik): boolean {
  return a.status === 'SCHEDULED' || (a.status === 'ACTIVE' && a.nextChargeOn !== null);
}

export default function AbonelikPage() {
  useSeo({
    title: 'Abonelik · HadiBakıma',
    description: 'HadiBakıma işletme aboneliğini başlatın, kartınızı değiştirin ya da iptal edin.',
  });

  const [ot, setOt] = useState<Oturum | null>(() => oturum());
  const [abonelik, setAbonelik] = useState<Abonelik | null>(null);
  const [yukleniyor, setYukleniyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);
  const [sonuc, setSonuc] = useState<Sonuc | null>(null);
  const [iptalEdildi, setIptalEdildi] = useState(false);
  const istekRef = useRef(0);
  const sonucOkundu = useRef(false);

  useEffect(() => {
    if (sonucOkundu.current) return;
    sonucOkundu.current = true;
    const url = new URL(window.location.href);
    const deger = url.searchParams.get('sonuc');
    if (deger === 'tamam' || deger === 'hata' || deger === 'bekliyor') {
      setSonuc(deger);
    }
    if (deger !== null) {
      url.searchParams.delete('sonuc');
      window.history.replaceState({}, '', url.pathname + url.search + url.hash);
    }
  }, []);

  const yukle = useCallback(async (): Promise<Abonelik | null> => {
    const id = ++istekRef.current;
    setYukleniyor(true);
    setHata(null);
    try {
      const a = await abonelikGetir();
      if (id !== istekRef.current) return null;
      setAbonelik(a);
      return a;
    } catch (e) {
      if (id !== istekRef.current) return null;
      if (e instanceof ApiError && e.status === 401) {
        oturumuSil();
        setOt(null);
        setAbonelik(null);
      } else {
        setHata(errorMessage(e));
      }
      return null;
    } finally {
      if (id === istekRef.current) setYukleniyor(false);
    }
  }, []);

  useEffect(() => {
    if (!ot) {
      setAbonelik(null);
      setHata(null);
      return;
    }
    void yukle();
  }, [ot, yukle]);

  const hataYonet = useCallback((e: unknown) => {
    if (e instanceof ApiError && e.status === 401) {
      oturumuSil();
      setOt(null);
      setAbonelik(null);
      setHata(null);
      setIptalEdildi(false);
    }
  }, []);

  const cikis = () => {
    cikisYap();
    setOt(null);
    setAbonelik(null);
    setHata(null);
    setSonuc(null);
    setIptalEdildi(false);
  };

  const gosterilecekSonuc: Sonuc | null = sonuc
    ? sonuc === 'tamam' && !(abonelik && kesinlesti(abonelik))
      ? 'bekliyor'
      : sonuc
    : null;

  const iptalMesaji = (() => {
    if (!iptalEdildi || !abonelik) return null;
    const gecerli = abonelik.endsAt !== null && abonelik.endsAt >= bugunIso();
    return gecerli
      ? `Aboneliğiniz iptal edildi, yeni ücret çekilmeyecek. İşletmenizi ${tarih(abonelik.endsAt)} tarihine kadar kullanmaya devam edebilirsiniz; kayıtlarınız silinmez.`
      : 'Aboneliğiniz iptal edildi, yeni ücret çekilmeyecek. Kayıtlarınız silinmez.';
  })();

  return (
    <div className="ab">
      <header className="ab-site-header">
        <div className="ab-site-header-inner">
          <a href="/" className="brand" aria-label="HadiBakıma ana sayfa">
            <span className="brand-dot" aria-hidden="true">
              <img className="brand-img-dark" src="/brand-mark-dark.png?v=3" alt="" width={34} height={34} />
            </span>
            <span>
              <span className="brand-hadi">Hadi</span>Bakıma
            </span>
          </a>
          {ot && (
            <div className="ab-header-account">
              <span className="ab-header-biz-name">{ot.isletme}</span>
              <button type="button" className="ab-btn ab-btn-outline-dark ab-btn-sm" onClick={cikis}>
                Çıkış yap
              </button>
            </div>
          )}
        </div>
      </header>

      <main className="ab-page-main">
        {!ot ? (
          <AbonelikGiris onGirildi={(o) => setOt(o)} />
        ) : yukleniyor && !abonelik ? (
          <div className="ab-page-container ab-view-stage">
            <p role="status" className="ab-status-line">
              Yükleniyor…
            </p>
          </div>
        ) : hata && !abonelik ? (
          <div className="ab-page-container ab-view-stage">
            <p role="alert" className="ab-status-line ab-status-line-danger">
              {hata}
            </p>
            <button type="button" className="ab-btn ab-btn-sand" style={{ marginTop: 16 }} onClick={() => void yukle()}>
              Yeniden dene
            </button>
          </div>
        ) : abonelik ? (
          gosterilecekSonuc ? (
            <AbonelikSonuc
              sonuc={gosterilecekSonuc}
              a={abonelik}
              isletme={ot.isletme}
              onDevam={() => setSonuc(null)}
              onKontrol={async () => {
                const yeni = await yukle();
                if (yeni && kesinlesti(yeni)) setSonuc(null);
              }}
            />
          ) : (
            <>
              {iptalMesaji && (
                <div className="ab-page-container">
                  <p role="status" className="ab-status-line ab-status-line-amber">
                    {iptalMesaji}
                  </p>
                </div>
              )}
              {hata && (
                <div className="ab-page-container">
                  <p role="alert" className="ab-status-line ab-status-line-danger">
                    {hata}
                  </p>
                </div>
              )}
              {abonelik.status ? (
                <AbonelikYonetim
                  oturum={ot}
                  a={abonelik}
                  onIptalEdildi={() => {
                    setIptalEdildi(true);
                    void yukle();
                  }}
                  onHata={hataYonet}
                />
              ) : !abonelik.available ? (
                <OdemeKapali />
              ) : (
                <AbonelikForm oturum={ot} a={abonelik} onHata={hataYonet} />
              )}
            </>
          )
        ) : (
          <div className="ab-page-container ab-view-stage">
            <p role="status" className="ab-status-line">
              Yükleniyor…
            </p>
          </div>
        )}
      </main>

      <footer className="ab-site-footer">
        <div className="ab-footer-inner">
          <div className="ab-footer-top">
            <div className="ab-footer-meta">
              <span>HadiBakıma işletme abonelik ve ödeme sayfası</span>
              <div className="ab-footer-contact-links">
                <a href={`mailto:${legal.email}`}>{legal.email}</a>
                <a href={legal.phoneHref} className="ab-tnum">
                  {legal.phone}
                </a>
                <a href="/iptal-ve-iade">İptal ve iade</a>
                <a href="/mesafeli-satis-sozlesmesi">Mesafeli satış sözleşmesi</a>
                <a href="/gizlilik">Gizlilik</a>
              </div>
            </div>
            <div className="ab-iyzico-brand-band">
              <img
                src="/media/iyzico-ile-ode.svg"
                alt="iyzico ile öde, Mastercard, Visa, American Express, Troy"
                width={456}
                height={32}
                style={{ maxWidth: '100%', height: 'auto' }}
              />
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
