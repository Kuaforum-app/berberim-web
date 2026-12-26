import { useRef, useState } from 'react';
import type { FormEvent, Ref } from 'react';

import type { Fatura, FaturaHatalari, FaturaTuru } from './abonelikOrtak';
import { FATURA_ALANLARI, ILLER, faturaHatalari } from './abonelikOrtak';

interface Props {
  fatura: Fatura;
  onDegis: (f: Fatura) => void;
  onGeri: () => void;
  onIleri: () => void;
  baslikRef: Ref<HTMLHeadingElement>;
}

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

export function Hata({ id, metin }: { id: string; metin?: string }) {
  return (
    <p id={id} className={`ab-field-error${metin ? ' ab-is-visible' : ''}`}>
      {metin}
    </p>
  );
}

const alanId = (k: keyof Fatura) => `bill-${k}`;

export function FaturaAdimi({ fatura, onDegis, onGeri, onIleri, baslikRef }: Props) {
  const [gosterilen, setGosterilen] = useState<Set<string>>(new Set());
  const [denendi, setDenendi] = useState(false);

  const formRef = useRef<HTMLFormElement>(null);

  const sirket = fatura.tur === 'SIRKET';
  const hatalar = faturaHatalari(fatura, true);
  const goster = (k: keyof FaturaHatalari) => (gosterilen.has(k) ? hatalar[k] : undefined);

  function alanDegis(k: keyof Fatura, v: string) {
    onDegis({ ...fatura, [k]: v });
  }

  function alanCik(k: keyof Fatura) {
    if (fatura[k].trim() === '') return;
    setGosterilen((s) => new Set(s).add(k));
  }

  function turDegis(tur: FaturaTuru) {
    setGosterilen(new Set());
    setDenendi(false);
    onDegis({ ...fatura, tur });
  }

  function gonder(e: FormEvent) {
    e.preventDefault();
    const alanlar = FATURA_ALANLARI[fatura.tur];
    setGosterilen(new Set(alanlar));
    const ilk = alanlar.find((k) => hatalar[k]);
    if (ilk) {
      setDenendi(true);
      const el = formRef.current?.querySelector<HTMLElement>(`#${alanId(ilk)}`);
      el?.focus();
      return;
    }
    onIleri();
  }

  return (
    <form ref={formRef} noValidate onSubmit={gonder}>
      <div className="ab-section-head">
        <h2 ref={baslikRef} tabIndex={-1} className="ab-section-title ab-wizard-step-heading">
          Fatura bilgileri
        </h2>
        <span className="ab-section-step-note">
          {fatura.tur === 'SIRKET' ? 'Tüm alanlar zorunludur' : 'Vergi dairesi isteğe bağlıdır'}
        </span>
      </div>

      <fieldset className="ab-period-group ab-billing-type-group">
        <legend className="ab-field-label ab-billing-type-legend">Fatura türü</legend>
        <div className="ab-period-track">
          <label className="ab-period-option">
            <input
              type="radio"
              name="billingType"
              className="sr-only"
              checked={fatura.tur === 'SAHIS'}
              onChange={() => turDegis('SAHIS')}
            />
            <span>Şahıs</span>
            <span className="ab-period-sub">Şahıs işletmeleri dahil</span>
          </label>
          <label className="ab-period-option">
            <input
              type="radio"
              name="billingType"
              className="sr-only"
              checked={fatura.tur === 'SIRKET'}
              onChange={() => turDegis('SIRKET')}
            />
            <span>Şirket</span>
            <span className="ab-period-sub">Limited, anonim</span>
          </label>
        </div>
      </fieldset>

      <div className="ab-form-grid">
        {FATURA_ALANLARI[fatura.tur].map((k) => {
          if (k === 'adres') {
            return (
              <div key={k} className="ab-field-group ab-field-full">
                <label htmlFor={alanId(k)} className="ab-field-label">
                  Adres
                </label>
                <textarea
                  id={alanId(k)}
                  aria-invalid={goster(k) ? true : undefined}
                  className="ab-field-textarea"
                  autoComplete="street-address"
                  placeholder="Mahalle, cadde veya sokak, bina ve kapı numarası, ilçe"
                  value={fatura.adres}
                  onChange={(e) => alanDegis('adres', e.target.value)}
                  onBlur={() => alanCik('adres')}
                  aria-describedby={`err-${alanId(k)}`}
                />
                <Hata id={`err-${alanId(k)}`} metin={goster(k)} />
              </div>
            );
          }
          if (k === 'il') {
            return (
              <div key={k} className="ab-field-group">
                <label htmlFor={alanId(k)} className="ab-field-label">
                  İl
                </label>
                <select
                  id={alanId(k)}
                  aria-invalid={goster(k) ? true : undefined}
                  className="ab-field-select"
                  autoComplete="address-level1"
                  value={fatura.il}
                  onChange={(e) => alanDegis('il', e.target.value)}
                  onBlur={() => alanCik('il')}
                  aria-describedby={`err-${alanId(k)}`}
                >
                  <option value="">İl seçin</option>
                  {ILLER.map((prov) => (
                    <option key={prov} value={prov}>
                      {prov}
                    </option>
                  ))}
                </select>
                <Hata id={`err-${alanId(k)}`} metin={goster(k)} />
              </div>
            );
          }
          if (k === 'ad') {
            return (
              <Alan
                key={k}
                id={alanId(k)}
                etiket={sirket ? 'Yetkili adı' : 'Ad'}
                tip="text"
                deger={fatura.ad}
                hata={goster(k)}
                placeholder={sirket ? undefined : 'Adınız'}
                autoComplete="given-name"
                onDegis={(v) => alanDegis('ad', v)}
                onCik={() => alanCik('ad')}
              />
            );
          }
          if (k === 'soyad') {
            return (
              <Alan
                key={k}
                id={alanId(k)}
                etiket={sirket ? 'Yetkili soyadı' : 'Soyad'}
                tip="text"
                deger={fatura.soyad}
                hata={goster(k)}
                placeholder={sirket ? undefined : 'Soyadınız'}
                autoComplete="family-name"
                onDegis={(v) => alanDegis('soyad', v)}
                onCik={() => alanCik('soyad')}
              />
            );
          }
          if (k === 'telefon') {
            return (
              <Alan
                key={k}
                id={alanId(k)}
                etiket="Telefon"
                tip="tel"
                inputMode="tel"
                deger={fatura.telefon}
                hata={goster(k)}
                placeholder="05XX XXX XX XX"
                autoComplete="tel"
                onDegis={(v) => alanDegis('telefon', v)}
                onCik={() => alanCik('telefon')}
              />
            );
          }
          if (k === 'tckn') {
            return (
              <Alan
                key={k}
                id={alanId(k)}
                etiket={sirket ? 'Yetkilinin TC kimlik no' : 'TC kimlik no'}
                tip="text"
                inputMode="numeric"
                deger={fatura.tckn}
                hata={goster(k)}
                placeholder="11 haneli numara"
                autoComplete="off"
                ipucu={
                  sirket
                    ? 'iyzico zorunlu tutuyor. HadiBakıma saklamaz, faturada görünmez.'
                    : "Yalnız ödeme kuruluşu iyzico'ya iletilir, HadiBakıma saklamaz."
                }
                ipucuId="hint-tckn"
                onDegis={(v) => alanDegis('tckn', v)}
                onCik={() => alanCik('tckn')}
              />
            );
          }
          if (k === 'vergiDairesi') {
            return (
              <Alan
                key={k}
                id={alanId(k)}
                etiket={fatura.tur === 'SAHIS' ? 'Vergi dairesi (isteğe bağlı)' : 'Vergi dairesi'}
                tip="text"
                deger={fatura.vergiDairesi}
                hata={goster(k)}
                ipucu={fatura.tur === 'SAHIS' ? 'Ücreti gider gösterecekseniz yazın.' : undefined}
                ipucuId={fatura.tur === 'SAHIS' ? 'hint-vergi-dairesi' : undefined}
                onDegis={(v) => alanDegis('vergiDairesi', v)}
                onCik={() => alanCik('vergiDairesi')}
              />
            );
          }
          if (k === 'unvan') {
            return (
              <div key={k} className="ab-field-group ab-field-full">
                <label htmlFor={alanId(k)} className="ab-field-label">
                  Şirket unvanı
                </label>
                <input
                  id={alanId(k)}
                  type="text"
                  className="ab-field-input"
                  autoComplete="organization"
                  value={fatura.unvan}
                  onChange={(e) => alanDegis('unvan', e.target.value)}
                  onBlur={() => alanCik('unvan')}
                  aria-invalid={goster(k) ? true : undefined}
                  aria-describedby={`err-${alanId(k)}`}
                />
                <Hata id={`err-${alanId(k)}`} metin={goster(k)} />
              </div>
            );
          }
          if (k === 'vergiNo') {
            return (
              <Alan
                key={k}
                id={alanId(k)}
                etiket="Vergi no"
                tip="text"
                inputMode="numeric"
                deger={fatura.vergiNo}
                hata={goster(k)}
                placeholder="10 haneli numara"
                ipucu="Faturada görünür."
                ipucuId="hint-vergi-no"
                onDegis={(v) => alanDegis('vergiNo', v)}
                onCik={() => alanCik('vergiNo')}
              />
            );
          }
          return null;
        })}
      </div>

      {denendi && Object.keys(hatalar).length > 0 && (
        <div className="ab-paper-callout ab-paper-callout-danger" role="alert">
          İşaretli alanlarda eksik ya da hatalı bilgi var. Kontrol edip yeniden deneyin.
        </div>
      )}

      <div className="ab-wizard-actions">
        <button type="button" className="ab-btn ab-btn-outline-paper" onClick={onGeri}>
          Paket seçimine dön
        </button>
        <button type="submit" className="ab-btn ab-btn-dark ab-wizard-next-btn">
          Onay adımına geç
        </button>
      </div>
    </form>
  );
}
