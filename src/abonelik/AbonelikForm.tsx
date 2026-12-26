import { useEffect, useRef, useState } from 'react';
import type { FormEvent, Ref } from 'react';

import { ApiError, errorMessage } from '../core/api';
import { legal } from '../core/legal';
import type { Abonelik, Donem, Fatura, FaturaHatalari, Paket } from './abonelikOrtak';
import {
  BOS_FATURA,
  ILLER,
  ORTAK_OZELLIKLER,
  PAKETLER,
  bugunIso,
  donemAdi,
  donemBirimi,
  faturaHatalari,
  tarih,
  tl,
  tutar,
  yenileme,
} from './abonelikOrtak';
import type { KartFormuYaniti, Oturum } from './abonelikApi';
import { kartFormuAc } from './abonelikApi';
import { KartFormu } from './KartFormu';

interface Props {
  oturum: Oturum;
  a: Abonelik;
  onHata: (e: unknown) => void;
}

type Adim = 'form' | 'kart';

function Alan({
  id,
  etiket,
  tip,
  deger,
  hata,
  placeholder,
  autoComplete,
  inputMode,
  ipucu,
  ipucuId,
  ref,
  onDegis,
  onCik,
}: {
  id: string;
  etiket: string;
  tip: 'text' | 'tel';
  deger: string;
  hata?: string;
  placeholder?: string;
  autoComplete?: string;
  inputMode?: 'tel' | 'numeric';
  ipucu?: string;
  ipucuId?: string;
  ref: Ref<HTMLInputElement>;
  onDegis: (v: string) => void;
  onCik: () => void;
}) {
  const describedBy = [ipucuId, `err-${id}`].filter(Boolean).join(' ');
  return (
    <div className="ab-field-group">
      <label htmlFor={id} className="ab-field-label">
        {etiket}
      </label>
      <input
        id={id}
        ref={ref}
        type={tip}
        inputMode={inputMode}
        className={`ab-field-input${tip === 'tel' || inputMode === 'numeric' ? ' ab-tnum' : ''}`}
        autoComplete={autoComplete}
        placeholder={placeholder}
        value={deger}
        onChange={(e) => onDegis(e.target.value)}
        onBlur={onCik}
        aria-invalid={hata ? true : undefined}
        aria-describedby={describedBy}
      />
      {ipucu && (
        <p id={ipucuId} className="ab-field-hint">
          {ipucu}
        </p>
      )}
      <Hata id={`err-${id}`} metin={hata} />
    </div>
  );
}

function Hata({ id, metin }: { id: string; metin?: string }) {
  return (
    <p id={id} className={`ab-field-error${metin ? ' ab-is-visible' : ''}`}>
      {metin}
    </p>
  );
}

function Satir({ dt, dd, tnum }: { dt: string; dd: string; tnum?: boolean }) {
  return (
    <div className="ab-ledger-row">
      <dt>{dt}</dt>
      <dd className={tnum ? 'ab-tnum' : undefined}>{dd}</dd>
    </div>
  );
}

function RailSatir({ dt, dd, tnum }: { dt: string; dd: string; tnum?: boolean }) {
  return (
    <div className="ab-rail-row">
      <dt>{dt}</dt>
      <dd className={tnum ? 'ab-tnum' : undefined}>{dd}</dd>
    </div>
  );
}

export function AbonelikForm({ oturum, a, onHata }: Props) {
  const [adim, setAdim] = useState<Adim>('form');
  const [paket, setPaket] = useState<Paket>('PRO');
  const [donem, setDonem] = useState<Donem>('AYLIK');
  const [fatura, setFatura] = useState<Fatura>(BOS_FATURA);
  const [onay, setOnay] = useState(false);
  const [hatalar, setHatalar] = useState<FaturaHatalari>({});
  const [gosterilen, setGosterilen] = useState<Set<string>>(new Set());
  const [gonderiliyor, setGonderiliyor] = useState(false);
  const [gonderimHatasi, setGonderimHatasi] = useState<string | null>(null);
  const [ciftKayit, setCiftKayit] = useState(false);
  const [kartYaniti, setKartYaniti] = useState<KartFormuYaniti | null>(null);
  const [yenileniyor, setYenileniyor] = useState(false);

  const baslikRef = useRef<HTMLHeadingElement>(null);
  const adRef = useRef<HTMLInputElement>(null);
  const soyadRef = useRef<HTMLInputElement>(null);
  const telRef = useRef<HTMLInputElement>(null);
  const tcknRef = useRef<HTMLInputElement>(null);
  const adresRef = useRef<HTMLTextAreaElement>(null);
  const ilRef = useRef<HTMLSelectElement>(null);
  const onayRef = useRef<HTMLInputElement>(null);

  const fiyat = tutar(paket, donem);
  const chargeToday = kartYaniti ? kartYaniti.chargesNow : a.chargesNow;
  const todayPrice = chargeToday ? tl(fiyat) : '0 ₺';
  const firstChargeDate = chargeToday ? 'Bugün' : tarih(a.nextChargeOn);
  const yenilemeMetni = yenileme(donem);
  const yenilemeKisa = donem === 'YILLIK' ? 'her yıl' : 'her ay';
  const paketAdi = PAKETLER[paket].ad;
  const donemKucuk = donemAdi(donem).toLowerCase();

  const endsAtGecti = a.endsAt !== null && a.endsAt < bugunIso();

  let bannerClass = 'ab-status-line';
  let bannerText = '';
  if (a.chargesNow) {
    bannerClass = 'ab-status-line ab-status-line-danger';
    bannerText = endsAtGecti
      ? `Süreniz ${tarih(a.endsAt)} tarihinde bitti. Devam etmek için paketinizi seçip kartınızı kaydedin; ilk ücret bugün hemen çekilir.`
      : 'Devam etmek için paketinizi seçip kartınızı kaydedin; ilk ücret bugün hemen çekilir.';
  } else if (a.trial) {
    bannerText = `Ücretsiz süreniz ${tarih(a.endsAt)} tarihinde bitiyor. Kartınızı şimdi kaydederseniz bugün abonelik ücreti alınmaz; ilk ücret ${tarih(a.nextChargeOn)} tarihinde çekilir.`;
  } else {
    bannerClass = 'ab-status-line ab-status-line-sage';
    bannerText = `Mevcut süreniz ${tarih(a.endsAt)} tarihinde bitiyor. Yeni paketiniz bu süre bitince başlar; bugün abonelik ücreti alınmaz.`;
  }

  useEffect(() => {
    if (adim === 'kart') baslikRef.current?.focus();
  }, [adim]);

  const goster = (k: keyof FaturaHatalari) => (gosterilen.has(k) ? hatalar[k] : undefined);

  function alanDegis(k: keyof Fatura, v: string) {
    setFatura((f) => ({ ...f, [k]: v }));
    if (gosterilen.has(k)) {
      setHatalar(faturaHatalari({ ...fatura, [k]: v }, onay));
    }
  }

  function alanCik(k: keyof Fatura) {
    if (fatura[k].trim() === '') return;
    setGosterilen((s) => new Set(s).add(k));
    setHatalar(faturaHatalari(fatura, onay));
  }

  function onayDegis(v: boolean) {
    setOnay(v);
    if (gosterilen.has('onay')) {
      setHatalar(faturaHatalari(fatura, v));
    }
  }

  function odakla(k: keyof Fatura | 'onay') {
    if (k === 'ad') adRef.current?.focus();
    else if (k === 'soyad') soyadRef.current?.focus();
    else if (k === 'telefon') telRef.current?.focus();
    else if (k === 'tckn') tcknRef.current?.focus();
    else if (k === 'adres') adresRef.current?.focus();
    else if (k === 'il') ilRef.current?.focus();
    else onayRef.current?.focus();
  }

  async function gonder(e: FormEvent) {
    e.preventDefault();
    if (gonderiliyor) return;
    setGonderimHatasi(null);
    setCiftKayit(false);
    const h = faturaHatalari(fatura, onay);
    setHatalar(h);
    setGosterilen(new Set(['ad', 'soyad', 'telefon', 'tckn', 'adres', 'il', 'onay']));
    const ilk = (['ad', 'soyad', 'telefon', 'tckn', 'adres', 'il', 'onay'] as const).find((k) => h[k]);
    if (ilk) {
      setGonderimHatasi('İşaretli alanlarda eksik ya da hatalı bilgi var. Kontrol edip yeniden deneyin.');
      odakla(ilk);
      return;
    }
    setGonderiliyor(true);
    try {
      const yanit = await kartFormuAc(paket, donem, fatura);
      setKartYaniti(yanit);
      setAdim('kart');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onHata(err);
        return;
      }
      setGonderimHatasi(errorMessage(err));
      setCiftKayit(err instanceof ApiError && err.status === 409);
    } finally {
      setGonderiliyor(false);
    }
  }

  async function yenile() {
    if (yenileniyor) return;
    setYenileniyor(true);
    setGonderimHatasi(null);
    try {
      const yanit = await kartFormuAc(paket, donem, fatura);
      setKartYaniti(yanit);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onHata(err);
        return;
      }
      setGonderimHatasi(errorMessage(err));
      setCiftKayit(err instanceof ApiError && err.status === 409);
    } finally {
      setYenileniyor(false);
    }
  }

  const hataKutusu = gonderimHatasi ? (
    <div
      style={{ marginBottom: 14 }}
      className="ab-paper-callout ab-paper-callout-danger"
      role="alert"
    >
      {gonderimHatasi}
      {ciftKayit && (
        <button
          type="button"
          className="ab-btn ab-btn-outline-paper ab-btn-sm"
          onClick={() => window.location.reload()}
        >
          Sayfayı yenile
        </button>
      )}
    </div>
  ) : null;

  return (
    <div className="ab-page-container ab-view-stage">
      <div className="ab-account-intro">
        <h1 id="main-heading" className="ab-page-title" tabIndex={-1}>
          {oturum.isletme}
        </h1>
        <p className="ab-account-owner">İşletme sahibi: {oturum.sahip}</p>
        <div className={bannerClass}>{bannerText}</div>
      </div>

      <div className="ab-checkout-grid">
        <section className="ab-paper-sheet" aria-label="Abonelik ve ödeme formu">
          {adim === 'form' ? (
            <form onSubmit={gonder} noValidate>
              <div className="ab-sheet-section">
                <div className="ab-section-head">
                  <h2 className="ab-section-title">1. Paket ve dönem seçin</h2>
                  <span className="ab-section-step-note">Fiyatlara KDV dahildir</span>
                </div>

                <fieldset className="ab-period-group">
                  <legend className="sr-only">Ödeme dönemi</legend>
                  <div className="ab-period-track">
                    <label className="ab-period-option">
                      <input
                        type="radio"
                        name="period"
                        className="sr-only"
                        checked={donem === 'AYLIK'}
                        onChange={() => setDonem('AYLIK')}
                      />
                      <span>Aylık</span>
                      <span className="ab-period-sub">Taahhüt yok</span>
                    </label>
                    <label className="ab-period-option">
                      <input
                        type="radio"
                        name="period"
                        className="sr-only"
                        checked={donem === 'YILLIK'}
                        onChange={() => setDonem('YILLIK')}
                      />
                      <span>Yıllık</span>
                      <span className="ab-period-sub">10 ay öde, 12 ay kullan</span>
                    </label>
                  </div>
                  <p className="ab-period-hint">
                    {donem === 'YILLIK'
                      ? 'Yıllık ödemede 10 ay öder, 12 ay kullanırsınız.'
                      : 'Aylık ödemede taahhüt yoktur.'}
                  </p>
                </fieldset>

                <fieldset className="ab-plan-group">
                  <legend className="sr-only">Abonelik paketi</legend>
                  <div className="ab-plan-grid">
                    {(['BASLANGIC', 'PRO'] as const).map((p) => {
                      const info = PAKETLER[p];
                      const pAmount = tutar(p, donem);
                      const checked = paket === p;
                      return (
                        <label key={p} className="ab-plan-option">
                          <input
                            type="radio"
                            name="plan"
                            className="sr-only"
                            checked={checked}
                            onChange={() => setPaket(p)}
                          />
                          <span className="ab-plan-top">
                            <span className="ab-plan-name-wrap">
                              <span className="ab-plan-name">{info.ad}</span>
                            </span>
                            <span className="ab-radio-indicator" aria-hidden="true" />
                          </span>
                          <span className="ab-plan-price-row">
                            <span className="ab-plan-price ab-tnum">{tl(pAmount)}</span>
                            <span className="ab-plan-unit">{donemBirimi(donem)}</span>
                          </span>
                          <span className="ab-plan-tax">KDV dahil</span>
                          <ul className="ab-plan-features">
                            {info.ozellikler.map((f, i) => (
                              <li key={i} className={f.var ? undefined : 'ab-feat-muted'}>
                                <span className="ab-feat-mark" aria-hidden="true">
                                  {f.var ? '✓' : '–'}
                                </span>
                                <span>{f.metin}</span>
                              </li>
                            ))}
                          </ul>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>

                <div className="ab-included-strip">
                  <p className="ab-included-title">İki pakette de dahil</p>
                  <ul className="ab-included-list">
                    {ORTAK_OZELLIKLER.map((f, i) => (
                      <li key={i}>
                        <span className="ab-feat-mark" aria-hidden="true">
                          ✓
                        </span>
                        <span>{f}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="ab-sheet-section">
                <div className="ab-section-head">
                  <h2 className="ab-section-title">2. Fatura bilgileri</h2>
                </div>
                <div className="ab-form-grid">
                  <Alan
                    id="bill-first-name"
                    ref={adRef}
                    etiket="Ad"
                    tip="text"
                    deger={fatura.ad}
                    hata={goster('ad')}
                    placeholder="Adınız"
                    autoComplete="given-name"
                    onDegis={(v) => alanDegis('ad', v)}
                    onCik={() => alanCik('ad')}
                  />
                  <Alan
                    id="bill-last-name"
                    ref={soyadRef}
                    etiket="Soyad"
                    tip="text"
                    deger={fatura.soyad}
                    hata={goster('soyad')}
                    placeholder="Soyadınız"
                    autoComplete="family-name"
                    onDegis={(v) => alanDegis('soyad', v)}
                    onCik={() => alanCik('soyad')}
                  />
                  <Alan
                    id="bill-phone"
                    ref={telRef}
                    etiket="Telefon"
                    tip="tel"
                    inputMode="tel"
                    deger={fatura.telefon}
                    hata={goster('telefon')}
                    placeholder="05XX XXX XX XX"
                    autoComplete="tel"
                    onDegis={(v) => alanDegis('telefon', v)}
                    onCik={() => alanCik('telefon')}
                  />
                  <Alan
                    id="bill-tckn"
                    ref={tcknRef}
                    etiket="TC kimlik no"
                    tip="text"
                    inputMode="numeric"
                    deger={fatura.tckn}
                    hata={goster('tckn')}
                    placeholder="11 haneli numara"
                    ipucu="Yalnız ödeme kuruluşu iyzico'ya iletilir, HadiBakıma saklamaz."
                    ipucuId="hint-tckn"
                    onDegis={(v) => alanDegis('tckn', v)}
                    onCik={() => alanCik('tckn')}
                  />
                  <div className="ab-field-group ab-field-full">
                    <label htmlFor="bill-address" className="ab-field-label">
                      Adres
                    </label>
                    <textarea
                      id="bill-address"
                      ref={adresRef}
                      aria-invalid={goster('adres') ? true : undefined}
                      className="ab-field-textarea"
                      autoComplete="street-address"
                      placeholder="Mahalle, cadde veya sokak, bina ve kapı numarası, ilçe"
                      value={fatura.adres}
                      onChange={(e) => alanDegis('adres', e.target.value)}
                      onBlur={() => alanCik('adres')}
                      aria-describedby="err-address"
                    />
                    <Hata id="err-address" metin={goster('adres')} />
                  </div>
                  <div className="ab-field-group">
                    <label htmlFor="bill-city" className="ab-field-label">
                      İl
                    </label>
                    <select
                      id="bill-city"
                      ref={ilRef}
                      aria-invalid={goster('il') ? true : undefined}
                      className="ab-field-select"
                      autoComplete="address-level1"
                      value={fatura.il}
                      onChange={(e) => alanDegis('il', e.target.value)}
                      onBlur={() => alanCik('il')}
                      aria-describedby="err-city"
                    >
                      <option value="">İl seçin</option>
                      {ILLER.map((prov) => (
                        <option key={prov} value={prov}>
                          {prov}
                        </option>
                      ))}
                    </select>
                    <Hata id="err-city" metin={goster('il')} />
                  </div>
                </div>
              </div>

              <div className="ab-sheet-section">
                <div className="ab-section-head">
                  <h2 className="ab-section-title">3. Onay ve kart bilgileri</h2>
                </div>

                <div className="ab-confirm-box" aria-label="Onay öncesi ödeme özeti">
                  <p className="ab-confirm-box-title">Onaylamadan önce kontrol edin</p>
                  <dl className="ab-ledger-dl">
                    <Satir dt="Paket ve dönem" dd={`${paketAdi}, ${donemKucuk}`} />
                    <Satir dt="Tutar" dd={`${tl(fiyat)} (KDV dahil)`} tnum />
                    <Satir dt="Bugün çekilecek" dd={todayPrice} tnum />
                    <Satir dt="İlk ücret çekim günü" dd={firstChargeDate} tnum />
                    <Satir dt="Yenileme" dd={yenilemeMetni} />
                  </dl>
                  <div className="ab-confirm-rules">
                    {chargeToday ? (
                      <p>
                        İlk ücret bugün hemen çekilir. Sonrasında aboneliğiniz iptal etmediğiniz sürece{' '}
                        {yenilemeKisa} kendiliğinden yenilenir.
                      </p>
                    ) : (
                      <p>
                        Bugün abonelik ücreti alınmaz; ilk ücret {firstChargeDate} tarihinde çekilir. Bankanız
                        kartı doğrulamak için küçük bir tutarı çekip iade edebilir. Sonrasında aboneliğiniz{' '}
                        {yenilemeKisa} kendiliğinden yenilenir.
                      </p>
                    )}
                    <p>Ödenmiş dönemin ücreti iade edilmez.</p>
                  </div>
                </div>

                <div className="ab-consent-block">
                  <label className={`ab-consent-label${goster('onay') ? ' ab-has-error' : ''}`}>
                    <input
                      ref={onayRef}
                      id="consent-checkbox"
                      type="checkbox"
                      className="ab-consent-checkbox"
                      checked={onay}
                      onChange={(e) => onayDegis(e.target.checked)}
                      aria-invalid={goster('onay') ? true : undefined}
                      aria-describedby="err-consent"
                    />
                    <span>
                      <a
                        href="/mesafeli-satis-sozlesmesi"
                        target="_blank"
                        rel="noopener"
                        className="ab-text-btn"
                      >
                        Ön bilgilendirmeyi
                      </a>{' '}
                      ve{' '}
                      <a
                        href="/mesafeli-satis-sozlesmesi"
                        target="_blank"
                        rel="noopener"
                        className="ab-text-btn"
                      >
                        mesafeli satış sözleşmesini
                      </a>{' '}
                      okudum, kabul ediyorum.
                    </span>
                  </label>
                  <Hata id="err-consent" metin={goster('onay')} />
                </div>

                {hataKutusu}

                <button
                  type="submit"
                 
                  className="ab-btn ab-btn-dark ab-btn-full"
                  disabled={gonderiliyor}
                >
                  {gonderiliyor ? <span className="ab-spinner" aria-hidden="true" /> : null}
                  {gonderiliyor ? 'iyzico kart formu hazırlanıyor...' : 'Kart bilgilerini girmeye geç'}
                </button>
                <p className="ab-field-hint" style={{ marginTop: 10 }}>
                  Sonraki adımda iyzico kart formu açılır. Kart bilginiz HadiBakıma'ya hiç gelmez.
                </p>
              </div>
            </form>
          ) : (
            <div className="ab-sheet-section">
              <div className="ab-iyzico-head">
                <h2 ref={baslikRef} className="ab-section-title" tabIndex={-1}>
                  Kart bilgileri
                </h2>
              </div>
              <p className="ab-iyzico-note">
                Kart bilginiz HadiBakıma'ya hiç gelmez; doğrudan iyzico üzerinden işlenir. Bu form 30 dakika
                geçerlidir.
              </p>

              <div className="ab-confirm-box" style={{ marginBottom: 18 }}>
                <dl className="ab-ledger-dl">
                  <Satir dt="Seçilen paket" dd={`${paketAdi}, ${donemKucuk}`} />
                  <Satir dt="Tutar" dd={`${tl(fiyat)} (KDV dahil)`} tnum />
                  <Satir dt="Bugün çekilecek" dd={todayPrice} tnum />
                  <Satir dt="İlk ücret çekim günü" dd={firstChargeDate} tnum />
                  <Satir
                    dt="Fatura sahibi"
                    dd={`${fatura.ad} ${fatura.soyad}, ${fatura.il}`}
                  />
                </dl>
              </div>

              {hataKutusu}
              {kartYaniti && <KartFormu icerik={kartYaniti.content} onYenile={() => void yenile()} yenileniyor={yenileniyor} />}

              <div className="ab-iyzico-footer-actions">
                <button
                  type="button"
                 
                  className="ab-btn ab-btn-outline-paper ab-btn-sm"
                  onClick={() => setAdim('form')}
                >
                  Bilgileri düzenle
                </button>
              </div>
            </div>
          )}
        </section>

        <aside className="ab-ledger-rail" aria-label="Abonelik özeti">
          <h2 className="ab-rail-heading">Seçiminiz</h2>
          <div className="ab-rail-price-block">
            <p className="ab-rail-plan-line">
              {paketAdi}, {donemKucuk}
            </p>
            <div>
              <span className="ab-rail-price ab-tnum">
                {tl(fiyat)}
              </span>
              <span className="ab-rail-price-sub">
                {donemBirimi(donem)}
              </span>
            </div>
            <p className="ab-rail-plan-line" style={{ marginTop: 4, fontSize: '0.82rem' }}>
              KDV dahil
            </p>
          </div>
          <dl className="ab-rail-dl">
            <RailSatir dt="Bugün çekilecek" dd={todayPrice} tnum />
            <RailSatir dt="İlk ücret çekim günü" dd={firstChargeDate} tnum />
            <RailSatir dt="Yenileme" dd={yenilemeMetni} />
          </dl>
          <div className="ab-rail-notes">
            {chargeToday ? (
              <p>İlk ücret bugün hemen çekilir.</p>
            ) : (
              <p>Bugün abonelik ücreti alınmaz. Bankanız kartı doğrulamak için küçük bir tutarı çekip iade edebilir.</p>
            )}
            <p>Ödenmiş dönemin ücreti iade edilmez.</p>
            <p>Kart bilginiz HadiBakıma'ya hiç gelmez.</p>
          </div>
          <div className="ab-rail-support">
            Yardıma mı ihtiyacınız var?
            <br />
            <a href={`mailto:${legal.email}`}>{legal.email}</a>
            <br />
            <a href={legal.phoneHref} className="ab-tnum">
              {legal.phone}
            </a>
          </div>
        </aside>
      </div>
    </div>
  );
}
