import { useEffect, useMemo, useState } from 'react';

import { COUNTRIES, composePhone, formatNational, parsePhone } from '../core/phone';

/**
 * Telefon alanı: ülke kodu seçimi (varsayılan 🇹🇷 +90) + yazarken biçimlenen numara (5XX XXX XX XX).
 * value / onChange: "+90 5XX XXX XX XX" biçiminde tam numara (boşsa "").
 */
export function PhoneInput({ id, value, onChange }: { id?: string; value: string; onChange: (v: string) => void }) {
  const parsed = useMemo(() => parsePhone(value), [value]);
  const [iso, setIso] = useState(parsed.country.iso);
  const country = COUNTRIES.find((c) => c.iso === iso) ?? COUNTRIES[0];

  useEffect(() => {
    if (value && parsed.country.iso !== iso) setIso(parsed.country.iso);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);

  const digits = parsed.country.iso === iso ? parsed.digits : '';

  function change(text: string) {
    let d = text.replace(/\D/g, '');
    if (country.iso === 'TR') {
      if (d.startsWith('90') && d.length > 10) d = d.slice(2);
      if (d.startsWith('0')) d = d.slice(1);
    }
    onChange(composePhone(country, d.slice(0, country.max)));
  }

  return (
    <div className="phone-input">
      {/* Görünen kısım bayrak + kod; üstünde şeffaf yerel seçim kutusu (telefonda kendi listesini açar) */}
      <label className="phone-cc">
        <span aria-hidden>
          {country.flag} +{country.code} ▾
        </span>
        <select
          aria-label="Ülke kodu"
          value={iso}
          onChange={(e) => {
            const c = COUNTRIES.find((x) => x.iso === e.target.value) ?? COUNTRIES[0];
            setIso(c.iso);
            onChange(composePhone(c, digits));
          }}
        >
          {COUNTRIES.map((c) => (
            <option key={c.iso} value={c.iso}>
              {c.flag} {c.name} (+{c.code})
            </option>
          ))}
        </select>
      </label>
      <input
        id={id}
        className="phone-number"
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        value={formatNational(country, digits)}
        onChange={(e) => change(e.target.value)}
        placeholder={country.iso === 'TR' ? '5XX XXX XX XX' : formatNational(country, '1234567890')}
      />
    </div>
  );
}
