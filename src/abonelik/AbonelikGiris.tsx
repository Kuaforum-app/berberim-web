import { useEffect, useRef, useState } from 'react';
import type { FormEvent, Ref } from 'react';

import { ApiError, errorMessage } from '../core/api';
import { epostaGecerli, rakamlar } from './abonelikOrtak';
import { girisYap, kodDogrula, kodIste, sifreBelirle, type Oturum } from './abonelikApi';

type Ekran = 'giris' | 1 | 2 | 3 | 'bitti';

interface SifreAlaniProps {
  id: string;
  etiket: string;
  deger: string;
  onChange: (v: string) => void;
  autoComplete: string;
  placeholder: string;
  hata?: string;
  ipucu?: string;
  ref?: Ref<HTMLInputElement>;
}

function SifreAlani({ id, etiket, deger, onChange, autoComplete, placeholder, hata, ipucu, ref }: SifreAlaniProps) {
  const [goster, setGoster] = useState(false);
  const hataId = `err-${id}`;
  const ipucuId = ipucu ? `hint-${id}` : undefined;
  const describedBy = [ipucuId, hata ? hataId : undefined].filter(Boolean).join(' ') || undefined;
  return (
    <div className="ab-field-group">
      <label htmlFor={id} className="ab-field-label">{etiket}</label>
      <div className="ab-password-wrap">
        <input
          id={id}
          ref={ref}
          type={goster ? 'text' : 'password'}
          className="ab-field-input"
          autoComplete={autoComplete}
          placeholder={placeholder}
          value={deger}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={hata ? true : undefined}
          aria-describedby={describedBy}
        />
        <button
          type="button"
          className="ab-password-toggle"
          aria-label={goster ? 'Şifreyi gizle' : 'Şifreyi göster'}
          onClick={() => setGoster((g) => !g)}
        >
          {goster ? 'Gizle' : 'Göster'}
        </button>
      </div>
      {ipucu && <p id={ipucuId} className="ab-field-hint">{ipucu}</p>}
      <p id={hataId} className={hata ? 'ab-field-error ab-is-visible' : 'ab-field-error'}>{hata ?? ''}</p>
    </div>
  );
}

interface EpostaAlaniProps {
  id: string;
  deger: string;
  onChange: (v: string) => void;
  hata?: string;
  ref?: Ref<HTMLInputElement>;
}

function EpostaAlani({ id, deger, onChange, hata, ref }: EpostaAlaniProps) {
  const hataId = `err-${id}`;
  return (
    <div className="ab-field-group">
      <label htmlFor={id} className="ab-field-label">E-posta</label>
      <input
        id={id}
        ref={ref}
        type="email"
        className="ab-field-input"
        autoComplete="email"
        placeholder="ornek@isletme.com"
        value={deger}
        onChange={(e) => onChange(e.target.value)}
        aria-invalid={hata ? true : undefined}
        aria-describedby={hataId}
      />
      <p id={hataId} className={hata ? 'ab-field-error ab-is-visible' : 'ab-field-error'}>{hata ?? ''}</p>
    </div>
  );
}

export function AbonelikGiris({ onGirildi }: { onGirildi: (o: Oturum) => void }) {
  const [ekran, setEkran] = useState<Ekran>('giris');
  const [eposta, setEposta] = useState('');
  const [sifre, setSifre] = useState('');
  const [kod, setKod] = useState('');
  const [yeni, setYeni] = useState('');
  const [tekrar, setTekrar] = useState('');
  const [hata, setHata] = useState<string | null>(null);
  const [alanHatalari, setAlanHatalari] = useState<Record<string, string>>({});
  const [bekliyor, setBekliyor] = useState(false);
  const [sayac, setSayac] = useState(0);

  const baslikRef = useRef<HTMLHeadingElement>(null);
  const ilkAcilis = useRef(true);
  const epostaRef = useRef<HTMLInputElement>(null);
  const sifreRef = useRef<HTMLInputElement>(null);
  const kodRef = useRef<HTMLInputElement>(null);
  const yeniRef = useRef<HTMLInputElement>(null);
  const tekrarRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (ilkAcilis.current) {
      ilkAcilis.current = false;
      return;
    }
    baslikRef.current?.focus();
  }, [ekran]);

  useEffect(() => {
    if (sayac <= 0) return;
    const t = setInterval(() => setSayac((s) => (s > 0 ? s - 1 : 0)), 1000);
    return () => clearInterval(t);
  }, [sayac]);

  function alanHatasi(id: string, mesaj: string) {
    setAlanHatalari((h) => ({ ...h, [id]: mesaj }));
  }
  function alanHatasiSil(id: string) {
    setAlanHatalari((h) => {
      if (!(id in h)) return h;
      const k = { ...h };
      delete k[id];
      return k;
    });
  }

  function hataGoster(e: unknown) {
    setHata(errorMessage(e));
    if (e instanceof ApiError && e.status === 401) {
      setEkran('giris');
    }
  }

  async function gonderGiris(ev: FormEvent) {
    ev.preventDefault();
    if (bekliyor) return;
    setHata(null);
    const yeniHatalar: Record<string, string> = {};
    const ep = eposta.trim();
    if (!ep) yeniHatalar['login-email'] = 'E-posta adresinizi yazın.';
    else if (!epostaGecerli(ep)) yeniHatalar['login-email'] = 'Geçerli bir e-posta adresi yazın.';
    if (!sifre) yeniHatalar['login-password'] = 'Şifrenizi yazın.';
    setAlanHatalari(yeniHatalar);
    if (Object.keys(yeniHatalar).length > 0) {
      if (yeniHatalar['login-email']) epostaRef.current?.focus();
      else sifreRef.current?.focus();
      return;
    }
    setBekliyor(true);
    try {
      const o = await girisYap(ep, sifre);
      onGirildi(o);
    } catch (e) {
      hataGoster(e);
    } finally {
      setBekliyor(false);
    }
  }

  async function gonderKod(ev: FormEvent) {
    ev.preventDefault();
    if (bekliyor) return;
    setHata(null);
    const ep = eposta.trim();
    const yeniHatalar: Record<string, string> = {};
    if (!ep) yeniHatalar['reset-email'] = 'E-posta adresinizi yazın.';
    else if (!epostaGecerli(ep)) yeniHatalar['reset-email'] = 'Geçerli bir e-posta adresi yazın.';
    setAlanHatalari(yeniHatalar);
    if (Object.keys(yeniHatalar).length > 0) {
      epostaRef.current?.focus();
      return;
    }
    setBekliyor(true);
    try {
      await kodIste(ep);
      setEposta(ep);
      setKod('');
      setSayac(60);
      setEkran(2);
    } catch (e) {
      hataGoster(e);
    } finally {
      setBekliyor(false);
    }
  }

  async function gonderKodDogrula(ev: FormEvent) {
    ev.preventDefault();
    if (bekliyor) return;
    setHata(null);
    const temiz = rakamlar(kod);
    if (temiz.length !== 6) {
      alanHatasi('reset-code', 'E-postanıza gelen 6 haneli kodu eksiksiz yazın.');
      kodRef.current?.focus();
      return;
    }
    setBekliyor(true);
    try {
      await kodDogrula(eposta, temiz);
      setKod(temiz);
      setEkran(3);
    } catch (e) {
      alanHatasi('reset-code', errorMessage(e));
      kodRef.current?.focus();
    } finally {
      setBekliyor(false);
    }
  }

  async function gonderYeniSifre(ev: FormEvent) {
    ev.preventDefault();
    if (bekliyor) return;
    setHata(null);
    const yeniHatalar: Record<string, string> = {};
    if (!yeni) yeniHatalar['new-pass'] = 'Yeni şifrenizi yazın.';
    else if (yeni.length < 8) yeniHatalar['new-pass'] = 'Şifreniz en az 8 karakter olmalıdır.';
    if (!tekrar) yeniHatalar['new-pass-confirm'] = 'Şifrenizi yeniden yazın.';
    else if (yeni && yeni !== tekrar) yeniHatalar['new-pass-confirm'] = 'İki şifre aynı olmalıdır.';
    setAlanHatalari(yeniHatalar);
    if (Object.keys(yeniHatalar).length > 0) {
      if (yeniHatalar['new-pass']) yeniRef.current?.focus();
      else tekrarRef.current?.focus();
      return;
    }
    setBekliyor(true);
    try {
      await sifreBelirle(eposta, kod, yeni);
      setSifre('');
      setKod('');
      setYeni('');
      setTekrar('');
      setEkran('bitti');
    } catch (e) {
      alanHatasi('new-pass', errorMessage(e));
      yeniRef.current?.focus();
    } finally {
      setBekliyor(false);
    }
  }

  async function yenidenGonder() {
    if (bekliyor || sayac > 0) return;
    setHata(null);
    setBekliyor(true);
    try {
      await kodIste(eposta);
      setSayac(60);
    } catch (e) {
      hataGoster(e);
    } finally {
      setBekliyor(false);
    }
  }

  function girisEkraninaDon() {
    setHata(null);
    setAlanHatalari({});
    setSifre('');
    setKod('');
    setYeni('');
    setTekrar('');
    setEkran('giris');
  }

  function epostayiDegistir() {
    setHata(null);
    setAlanHatalari({});
    setKod('');
    setEkran(1);
  }

  const hataKutusu = hata ? (
    <div className="ab-paper-callout ab-paper-callout-amber" role="alert" style={{ marginTop: 18 }}>
      {hata}
    </div>
  ) : null;

  if (ekran === 'giris') {
    return (
      <div className="ab-page-container ab-view-stage">
        <section className="ab-paper-sheet ab-paper-sheet-narrow" aria-label="İşletme girişi">
          <h1 id="main-heading" ref={baslikRef} className="ab-sheet-title" tabIndex={-1}>İşletme girişi</h1>
          <p className="ab-sheet-lead">HadiBakıma uygulamasında kullandığınız e-posta ve şifreyle giriş yapın.</p>
          {hataKutusu}
          <form style={{ marginTop: 22 }} noValidate onSubmit={gonderGiris}>
            <div className="ab-form-grid" style={{ gridTemplateColumns: '1fr' }}>
              <EpostaAlani
                id="login-email"
                ref={epostaRef}
                deger={eposta}
                onChange={(v) => { setEposta(v); alanHatasiSil('login-email'); }}
                hata={alanHatalari['login-email']}
              />
              <SifreAlani
                id="login-password"
                ref={sifreRef}
                etiket="Şifre"
                deger={sifre}
                onChange={(v) => { setSifre(v); alanHatasiSil('login-password'); }}
                autoComplete="current-password"
                placeholder="Uygulama şifreniz"
                hata={alanHatalari['login-password']}
              />
            </div>
            <div style={{ marginTop: 20 }}>
              <button type="submit" className="ab-btn ab-btn-dark ab-btn-full" disabled={bekliyor}>
                {bekliyor && <span className="ab-spinner" aria-hidden="true" />}
                Giriş yap
              </button>
            </div>
          </form>
          <div className="ab-auth-footer-box">
            <p>
              <button type="button" className="ab-text-btn" onClick={() => { setHata(null); setAlanHatalari({}); setEkran(1); }}>
                Şifremi unuttum / Şifre belirle
              </button>
            </p>
            <p className="ab-field-hint">Uygulamaya Google ile kaydolduysanız şifreniz yoktur; yukarıdaki bağlantıdan yeni şifre belirleyip giriş yapabilirsiniz.</p>
          </div>
        </section>
      </div>
    );
  }

  if (ekran === 1) {
    return (
      <div className="ab-page-container ab-view-stage">
        <section className="ab-paper-sheet ab-paper-sheet-narrow" aria-label="Şifre belirleme">
          <span className="ab-step-indicator ab-tnum">Adım 1 / 3</span>
          <h1 id="main-heading" ref={baslikRef} className="ab-sheet-title" tabIndex={-1}>Şifre belirle</h1>
          <p className="ab-sheet-lead">Şifrenizi unuttuysanız ya da uygulamaya Google ile kaydolduysanız e-posta adresinize 6 haneli kod göndeririz.</p>
          {hataKutusu}
          <form style={{ marginTop: 22 }} noValidate onSubmit={gonderKod}>
            <EpostaAlani
              id="reset-email"
              ref={epostaRef}
              deger={eposta}
              onChange={(v) => { setEposta(v); alanHatasiSil('reset-email'); }}
              hata={alanHatalari['reset-email']}
            />
            <div style={{ marginTop: 20 }}>
              <button type="submit" className="ab-btn ab-btn-dark ab-btn-full" disabled={bekliyor}>
                {bekliyor && <span className="ab-spinner" aria-hidden="true" />}
                6 haneli kod gönder
              </button>
            </div>
          </form>
          <div className="ab-auth-footer-box">
            <p>
              <button type="button" className="ab-text-btn" onClick={girisEkraninaDon}>Giriş ekranına dön</button>
            </p>
          </div>
        </section>
      </div>
    );
  }

  if (ekran === 2) {
    return (
      <div className="ab-page-container ab-view-stage">
        <section className="ab-paper-sheet ab-paper-sheet-narrow" aria-label="Şifre belirleme">
          <span className="ab-step-indicator ab-tnum">Adım 2 / 3</span>
          <h1 id="main-heading" ref={baslikRef} className="ab-sheet-title" tabIndex={-1}>6 haneli kodu girin</h1>
          <p className="ab-sheet-lead"><strong>{eposta}</strong> adresine 6 haneli doğrulama kodu gönderdik.</p>
          {hataKutusu}
          <form style={{ marginTop: 22 }} noValidate onSubmit={gonderKodDogrula}>
            <div className="ab-field-group">
              <label htmlFor="reset-code" className="ab-field-label">Doğrulama kodu</label>
              <input
                id="reset-code"
                ref={kodRef}
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                className="ab-field-input ab-code-input ab-tnum"
                placeholder="000000"
                value={kod}
                onChange={(e) => { setKod(e.target.value); alanHatasiSil('reset-code'); }}
                aria-invalid={alanHatalari['reset-code'] ? true : undefined}
                aria-describedby="err-reset-code"
              />
              <p id="err-reset-code" className={alanHatalari['reset-code'] ? 'ab-field-error ab-is-visible' : 'ab-field-error'}>
                {alanHatalari['reset-code'] ?? ''}
              </p>
            </div>
            <div style={{ marginTop: 20 }}>
              <button type="submit" className="ab-btn ab-btn-dark ab-btn-full" disabled={bekliyor}>
                {bekliyor && <span className="ab-spinner" aria-hidden="true" />}
                Kodu doğrula
              </button>
            </div>
          </form>
          <div className="ab-auth-footer-box">
            <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap', alignItems: 'center' }}>
              <button type="button" className="ab-text-btn" disabled={sayac > 0 || bekliyor} onClick={yenidenGonder}>
                {sayac > 0 ? `Yeni kod iste (${sayac} sn)` : 'Kodu yeniden gönder'}
              </button>
              <button type="button" className="ab-text-btn" onClick={epostayiDegistir}>E-postayı değiştir</button>
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (ekran === 3) {
    return (
      <div className="ab-page-container ab-view-stage">
        <section className="ab-paper-sheet ab-paper-sheet-narrow" aria-label="Şifre belirleme">
          <span className="ab-step-indicator ab-tnum">Adım 3 / 3</span>
          <h1 id="main-heading" ref={baslikRef} className="ab-sheet-title" tabIndex={-1}>Yeni şifre belirleyin</h1>
          <p className="ab-sheet-lead">HadiBakıma uygulamasına ve abonelik sayfasına bu şifreyle giriş yapabilirsiniz.</p>
          {hataKutusu}
          <form style={{ marginTop: 22 }} noValidate onSubmit={gonderYeniSifre}>
            <div className="ab-form-grid" style={{ gridTemplateColumns: '1fr' }}>
              <SifreAlani
                id="new-pass"
                ref={yeniRef}
                etiket="Yeni şifre"
                deger={yeni}
                onChange={(v) => { setYeni(v); alanHatasiSil('new-pass'); }}
                autoComplete="new-password"
                placeholder="En az 8 karakter"
                ipucu="En az 8 karakter kullanın."
                hata={alanHatalari['new-pass']}
              />
              <SifreAlani
                id="new-pass-confirm"
                ref={tekrarRef}
                etiket="Yeni şifre (tekrar)"
                deger={tekrar}
                onChange={(v) => { setTekrar(v); alanHatasiSil('new-pass-confirm'); }}
                autoComplete="new-password"
                placeholder="Şifreyi yeniden yazın"
                hata={alanHatalari['new-pass-confirm']}
              />
            </div>
            <div style={{ marginTop: 20 }}>
              <button type="submit" className="ab-btn ab-btn-dark ab-btn-full" disabled={bekliyor}>
                {bekliyor && <span className="ab-spinner" aria-hidden="true" />}
                Şifreyi kaydet
              </button>
            </div>
          </form>
        </section>
      </div>
    );
  }

  return (
    <div className="ab-page-container ab-view-stage">
      <section className="ab-paper-sheet ab-paper-sheet-narrow" aria-label="Şifre belirleme">
        <div className="ab-result-icon ab-result-icon-sage" aria-hidden="true">
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"></polyline></svg>
        </div>
        <h1 id="main-heading" ref={baslikRef} className="ab-sheet-title" tabIndex={-1}>Şifreniz belirlendi</h1>
        <p className="ab-sheet-lead">Yeni şifrenizle hem abonelik sayfasına hem de telefon uygulamanıza giriş yapabilirsiniz.</p>
        <div className="ab-result-actions">
          <button type="button" className="ab-btn ab-btn-dark ab-btn-full" onClick={girisEkraninaDon}>Giriş ekranına git</button>
        </div>
      </section>
    </div>
  );
}
