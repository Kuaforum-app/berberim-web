import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';

import { ApiError, errorMessage } from '../core/api';
import { legal } from '../core/legal';
import type { Abonelik, Donem, Fatura, Paket } from './abonelikOrtak';
import {
  BOS_FATURA,
  ORTAK_OZELLIKLER,
  PAKETLER,
  baslangicKilitli,
  bugunIso,
  donemAdi,
  donemBirimi,
  faturaHatalari,
  faturaSahibi,
  tarih,
  tl,
  tutar,
  yenileme,
  yillikKazanc,
} from './abonelikOrtak';
import type { KartFormuYaniti, Oturum } from './abonelikApi';
import { kartFormuAc } from './abonelikApi';
import { KartFormu } from './KartFormu';
import { AdimCubugu, type AdimNo } from './AdimCubugu';
import { FaturaAdimi, Hata } from './FaturaAdimi';

interface Props {
  oturum: Oturum;
  a: Abonelik;
  onHata: (e: unknown) => void;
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

function gunFarki(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  const hedef = new Date(y, (m ?? 1) - 1, d ?? 1);
  const [by, bm, bd] = bugunIso().split('-').map(Number);
  const bugun = new Date(by, (bm ?? 1) - 1, bd ?? 1);
  return Math.round((hedef.getTime() - bugun.getTime()) / 86400000);
}

export function AbonelikForm({ oturum, a, onHata }: Props) {
  const [adim, setAdim] = useState<AdimNo>(1);
  const [paketTamam, setPaketTamam] = useState(false);
  const [paket, setPaket] = useState<Paket>(!a.trial && a.currentPlan ? a.currentPlan : 'PRO');
  const [donem, setDonem] = useState<Donem>('AYLIK');
  const [fatura, setFatura] = useState<Fatura>(BOS_FATURA);
  const [onay, setOnay] = useState(false);
  const [onayHata, setOnayHata] = useState<string | null>(null);
  const [gonderiliyor, setGonderiliyor] = useState(false);
  const [gonderimHatasi, setGonderimHatasi] = useState<string | null>(null);
  const [ciftKayit, setCiftKayit] = useState(false);
  const [kartYaniti, setKartYaniti] = useState<KartFormuYaniti | null>(null);
  const [yenileniyor, setYenileniyor] = useState(false);

  const baslikRef = useRef<HTMLHeadingElement>(null);
  const onayRef = useRef<HTMLInputElement>(null);
  const adimRef = useRef<AdimNo>(1);
  const enFazlaRef = useRef<AdimNo>(1);
  const ilkYuklemeRef = useRef(true);

  const faturaTamam = Object.keys(faturaHatalari(fatura, true)).length === 0;
  const enFazla: AdimNo = kartYaniti ? 4 : faturaTamam && paketTamam ? 3 : paketTamam ? 2 : 1;

  useEffect(() => {
    adimRef.current = adim;
    enFazlaRef.current = enFazla;
  });

  const fiyat = tutar(paket, donem);
  const chargeToday = kartYaniti ? kartYaniti.chargesNow : a.chargesNow;
  const todayPrice = chargeToday ? tl(fiyat) : '0 ₺';
  const firstChargeDate = chargeToday ? 'Bugün' : tarih(a.nextChargeOn);
  const yenilemeMetni = yenileme(donem);
  const yenilemeKisa = donem === 'YILLIK' ? 'her yıl' : 'her ay';
  const paketAdi = PAKETLER[paket].ad;
  const donemKucuk = donemAdi(donem).toLowerCase();
  const vergiYazisi = donem === 'YILLIK' ? 'KDV dahil, tek çekim' : 'KDV dahil';
  const kazanc = `Aylık ödemeye göre yılda ${tl(yillikKazanc(paket))} daha az ödersiniz`;

  const haberVer =
    a.trial && !chargeToday && a.nextChargeOn !== null && gunFarki(a.nextChargeOn) >= 8;

  const endsAtGecti = a.endsAt !== null && a.endsAt < bugunIso();

  let bannerClass = 'ab-status-line';
  let bannerText = '';
  if (a.chargesNow) {
    bannerClass = 'ab-status-line ab-status-line-danger';
    bannerText = endsAtGecti
      ? `Süreniz ${tarih(a.endsAt)} tarihinde bitti. Devam etmek için paketinizi seçip kartınızı kaydedin; ilk ücret bugün hemen çekilir.`
      : 'Devam etmek için paketinizi seçip kartınızı kaydedin; ilk ücret bugün hemen çekilir.';
  } else if (a.trial) {
    bannerText = `Şu an deneme sürümündesiniz. Ücretsiz süreniz ${tarih(a.endsAt)} tarihinde bitiyor. Kartınızı şimdi kaydederseniz bugün abonelik ücreti alınmaz; ilk ücret ${tarih(a.nextChargeOn)} tarihinde çekilir.`;
  } else {
    bannerClass = 'ab-status-line ab-status-line-sage';
    const mevcutOnEk = a.currentPlan ? `Şu an ${PAKETLER[a.currentPlan].ad} paketini kullanıyorsunuz. ` : '';
    bannerText = `${mevcutOnEk}Mevcut süreniz ${tarih(a.endsAt)} tarihinde bitiyor. Yeni paketiniz bu süre bitince başlar; bugün abonelik ücreti alınmaz.`;
  }

  function git(n: AdimNo) {
    history.pushState({ ...history.state, abAdim: n }, '');
    if (n !== 4) setKartYaniti(null); // karttan çıkınca eski form (30 dakikalık) yeniden açılmasın
    setAdim(n);
  }

  useEffect(() => {
    function onPop(event: PopStateEvent) {
      const s = event.state as { abAdim?: number } | null;
      const n = s?.abAdim ?? 1;
      const hedef = Math.min(n, enFazlaRef.current) as AdimNo;
      if (hedef !== 4) setKartYaniti(null);
      setAdim(hedef);
    }
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  useEffect(() => {
    if (ilkYuklemeRef.current) {
      ilkYuklemeRef.current = false;
      return;
    }
    baslikRef.current?.focus({ preventScroll: true });
    const azaltma =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document
      .getElementById('wizard-top')
      ?.scrollIntoView({ block: 'start', behavior: azaltma ? 'auto' : 'smooth' });
  }, [adim]);

  function paketDegis(p: Paket) {
    setPaket(p);
    setKartYaniti(null);
    setOnay(false);
  }

  function donemDegis(d: Donem) {
    setDonem(d);
    setKartYaniti(null);
    setOnay(false);
  }

  function faturaDegis(f: Fatura) {
    setFatura(f);
    setKartYaniti(null);
    setOnay(false);
  }

  function onayDegis(v: boolean) {
    setOnay(v);
    if (v) setOnayHata(null);
  }

  function paketIleri(e: FormEvent) {
    e.preventDefault();
    setPaketTamam(true);
    git(2);
  }

  async function gonder(e: FormEvent) {
    e.preventDefault();
    if (gonderiliyor) return;
    setGonderimHatasi(null);
    setCiftKayit(false);
    if (!onay) {
      setOnayHata('Devam etmek için sözleşme onay kutusunu işaretleyin.');
      onayRef.current?.focus();
      return;
    }
    setOnayHata(null);
    setGonderiliyor(true);
    try {
      const yanit = await kartFormuAc(paket, donem, fatura);
      if (adimRef.current === 3) {
        setKartYaniti(yanit);
        git(4);
      }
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
      if (adimRef.current === 4) setKartYaniti(yanit);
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
        <div className={bannerClass}>
          {bannerText}
          {haberVer && (
            <>
              {' '}
              <span className="ab-status-line-sub">
                İlk ücret çekilmeden 7 gün ve 1 gün önce uygulamadan haber veririz.
              </span>
            </>
          )}
        </div>
      </div>

      <div className="ab-checkout-grid">
        <div
          className="ab-mobile-summary-bar"
          role="region"
          aria-label="Seçilen abonelik özeti"
        >
          <div className="ab-mobile-summary-row">
            <span className="ab-mobile-summary-plan">
              {paketAdi}, {donemKucuk}
            </span>
            <span className="ab-mobile-summary-price ab-tnum">
              {tl(fiyat)}
              <span className="ab-mobile-summary-unit">{donemBirimi(donem)}</span>
            </span>
          </div>
          <div className="ab-mobile-summary-row">
            <span className="ab-mobile-summary-meta">
              Bugün çekilecek: <strong className="ab-tnum">{todayPrice}</strong>
            </span>
            <span className="ab-mobile-summary-meta">{vergiYazisi}</span>
          </div>
        </div>

        <section
          id="wizard-top"
          className="ab-paper-sheet ab-wizard-sheet"
          aria-label="Abonelik ve ödeme formu"
        >
          <AdimCubugu adim={adim} enFazla={enFazla} kilitli={gonderiliyor} onGit={git} />

          <div key={adim} className="ab-wizard-step-panel">
            {adim === 1 && (
              <form onSubmit={paketIleri} noValidate>
                <div className="ab-sheet-section">
                  <div className="ab-section-head">
                    <h2
                      ref={baslikRef}
                      className="ab-section-title ab-wizard-step-heading"
                      tabIndex={-1}
                    >
                      Paket ve dönem seçin
                    </h2>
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
                          onChange={() => donemDegis('AYLIK')}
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
                          onChange={() => donemDegis('YILLIK')}
                        />
                        <span>Yıllık</span>
                        <span className="ab-period-sub">Tek çekim, 2 ay bedava</span>
                      </label>
                    </div>
                    <p className="ab-period-hint">
                      {donem === 'YILLIK'
                        ? 'Yıllık ücret karttan bir kerede çekilir, 12 ay kullanırsınız.'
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
                        const kilitli = p === 'BASLANGIC' && baslangicKilitli(a);
                        const mevcut = p === a.currentPlan && !a.chargesNow;
                        return (
                          <label key={p} className={`ab-plan-option${kilitli ? ' ab-plan-option-locked' : ''}`}>
                            <input
                              type="radio"
                              name="plan"
                              className="sr-only"
                              checked={checked}
                              disabled={kilitli}
                              onChange={() => paketDegis(p)}
                            />
                            <span className="ab-plan-top">
                              <span className="ab-plan-name-wrap">
                                <span className="ab-plan-name">{info.ad}</span>
                                {mevcut && (
                                  <span className="ab-plan-current-pill">
                                    {a.trial ? 'Şu an deniyorsunuz' : 'Mevcut paketiniz'}
                                  </span>
                                )}
                              </span>
                              {!kilitli && <span className="ab-radio-indicator" aria-hidden="true" />}
                            </span>
                            <span className="ab-plan-audience">{info.kime}</span>
                            <span className="ab-plan-price-row">
                              <span className="ab-plan-price ab-tnum">{tl(pAmount)}</span>
                              <span className="ab-plan-unit">{donemBirimi(donem)}</span>
                            </span>
                            <span className="ab-plan-tax">
                              {donem === 'YILLIK'
                                ? 'KDV dahil. Yılda bir kez, tek çekim'
                                : 'KDV dahil'}
                            </span>
                            {donem === 'YILLIK' && (
                              <span className="ab-plan-yearly-note ab-tnum">
                                {`Aylık ödemeye göre yılda ${tl(yillikKazanc(p))} daha az ödersiniz`}
                              </span>
                            )}
                            {kilitli && (
                              <span className="ab-plan-lock-note">
                                {`Pro paketiniz ${tarih(a.endsAt)} tarihine kadar geçerli. Başlangıç paketini bu tarihten sonra seçebilirsiniz.`}
                              </span>
                            )}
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

                <div className="ab-wizard-actions ab-wizard-actions-single">
                  <button type="submit" className="ab-btn ab-btn-dark ab-wizard-next-btn">
                    Fatura bilgilerine geç
                  </button>
                </div>
              </form>
            )}

            {adim === 2 && (
              <FaturaAdimi
                fatura={fatura}
                onDegis={faturaDegis}
                onGeri={() => git(1)}
                onIleri={() => git(3)}
                baslikRef={baslikRef}
              />
            )}

            {adim === 3 && (
              <form onSubmit={gonder} noValidate>
                <div className="ab-sheet-section">
                  <div className="ab-section-head">
                    <h2
                      ref={baslikRef}
                      className="ab-section-title ab-wizard-step-heading"
                      tabIndex={-1}
                    >
                      Onay
                    </h2>
                    <span className="ab-section-step-note">Son kontrol ve sözleşme onayı</span>
                  </div>

                  <div className="ab-confirm-box" aria-label="Onay öncesi ödeme özeti">
                    <p className="ab-confirm-box-title">Onaylamadan önce kontrol edin</p>
                    <dl className="ab-ledger-dl">
                      <Satir dt="Paket ve dönem" dd={`${paketAdi}, ${donemKucuk}`} />
                      <Satir dt="Tutar" dd={`${tl(fiyat)} (${vergiYazisi})`} tnum />
                      <Satir dt="Bugün çekilecek" dd={todayPrice} tnum />
                      <Satir dt="İlk ücret çekim günü" dd={firstChargeDate} tnum />
                      <Satir dt="Yenileme" dd={yenilemeMetni} />
                      <Satir
                        dt="Fatura sahibi"
                        dd={`${faturaSahibi(fatura)}, ${fatura.il}`}
                      />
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
                      {donem === 'YILLIK' && (
                        <p>Yıllık ücret karttan bir kerede, tek çekim olarak alınır.</p>
                      )}
                      {haberVer && (
                        <p>İlk ücret çekilmeden 7 gün ve 1 gün önce uygulamadan haber veririz.</p>
                      )}
                      <p>Ödenmiş dönemin ücreti iade edilmez.</p>
                    </div>
                  </div>

                  <div className="ab-consent-block">
                    <label className={`ab-consent-label${onayHata ? ' ab-has-error' : ''}`}>
                      <input
                        ref={onayRef}
                        id="consent-checkbox"
                        type="checkbox"
                        className="ab-consent-checkbox"
                        checked={onay}
                        onChange={(e) => onayDegis(e.target.checked)}
                        aria-invalid={onayHata ? true : undefined}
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
                    <Hata id="err-consent" metin={onayHata ?? undefined} />
                  </div>

                  {hataKutusu}

                  <div className="ab-wizard-actions">
                    <button
                      type="button"
                      className="ab-btn ab-btn-outline-paper"
                      disabled={gonderiliyor}
                      onClick={() => git(2)}
                    >
                      Fatura bilgilerine dön
                    </button>
                    <button
                      type="submit"
                      className="ab-btn ab-btn-dark ab-wizard-next-btn"
                      disabled={gonderiliyor}
                    >
                      {gonderiliyor ? <span className="ab-spinner" aria-hidden="true" /> : null}
                      {gonderiliyor ? 'iyzico kart formu hazırlanıyor...' : 'Kart bilgilerini girmeye geç'}
                    </button>
                  </div>
                  <div className="ab-step-reassurance">
                    <p className="ab-cancel-reassurance">
                      İstediğiniz zaman iptal edin. Ödenmiş dönemin ücreti iade edilmez.
                    </p>
                    <p className="ab-field-hint">
                      Sonraki adımda iyzico kart formu açılır. Kart bilginiz HadiBakıma'ya hiç gelmez.
                    </p>
                  </div>
                </div>
              </form>
            )}

            {adim === 4 && (
              <div className="ab-sheet-section">
                <div className="ab-iyzico-head">
                  <h2
                    ref={baslikRef}
                    className="ab-section-title ab-wizard-step-heading"
                    tabIndex={-1}
                  >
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
                    <Satir dt="Tutar" dd={`${tl(fiyat)} (${vergiYazisi})`} tnum />
                    <Satir dt="Bugün çekilecek" dd={todayPrice} tnum />
                    <Satir dt="İlk ücret çekim günü" dd={firstChargeDate} tnum />
                    <Satir
                      dt="Fatura sahibi"
                      dd={`${faturaSahibi(fatura)}, ${fatura.il}`}
                    />
                  </dl>
                </div>

                {/* iyzico'nun formu, para bugün çekilmese de "abonelik bedeli bu karttan çekilecektir" yazar; metin değiştirilemiyor */}
                {!chargeToday && (
                  <p className="ab-iyzico-note">
                    <strong>Bugün abonelik ücreti çekilmez.</strong> Aşağıdaki iyzico formunda yazan {tl(fiyat)},
                    aboneliğinizin tutarıdır; ilk kez {firstChargeDate} tarihinde çekilir.
                  </p>
                )}
                {hataKutusu}
                {kartYaniti && (
                  <KartFormu
                    key={kartYaniti.token}
                    icerik={kartYaniti.content}
                    onYenile={() => void yenile()}
                    yenileniyor={yenileniyor}
                  />
                )}

                <div className="ab-iyzico-footer-actions">
                  <button
                    type="button"
                    className="ab-btn ab-btn-outline-paper ab-btn-sm"
                    onClick={() => git(3)}
                  >
                    Onay adımına dön
                  </button>
                  <button
                    type="button"
                    className="ab-btn ab-btn-outline-paper ab-btn-sm"
                    onClick={() => git(2)}
                  >
                    Fatura bilgilerini düzenle
                  </button>
                </div>
              </div>
            )}
          </div>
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
              {donem === 'YILLIK' ? 'KDV dahil. Yılda bir kez, tek çekim' : 'KDV dahil'}
            </p>
            {donem === 'YILLIK' && (
              <p className="ab-rail-yearly-note ab-tnum">{kazanc}</p>
            )}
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
            {haberVer && (
              <p>İlk ücret çekilmeden 7 gün ve 1 gün önce uygulamadan haber veririz.</p>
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
