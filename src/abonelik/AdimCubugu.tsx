export type AdimNo = 1 | 2 | 3 | 4;

const ADIMLAR: { tam: string; kisa: string }[] = [
  { tam: 'Paket', kisa: 'Paket' },
  { tam: 'Fatura bilgileri', kisa: 'Fatura' },
  { tam: 'Onay', kisa: 'Onay' },
  { tam: 'Kart', kisa: 'Kart' },
];

export function AdimCubugu({
  adim,
  enFazla,
  kilitli,
  onGit,
}: {
  adim: AdimNo;
  enFazla: AdimNo;
  kilitli: boolean;
  onGit: (n: AdimNo) => void;
}) {
  const kalan = 4 - adim;
  return (
    <nav className="ab-wizard-nav" aria-label="Abonelik adımları">
      <div className="ab-wizard-progress-head">
        <span className="ab-wizard-progress-count ab-tnum">Adım {adim} / 4</span>
        <span className="ab-wizard-progress-remain ab-tnum">
          {kalan === 0 ? 'Son adım' : `${kalan} adım kaldı`}
        </span>
      </div>
      <div className="ab-wizard-progress-track" aria-hidden="true">
        <div className="ab-wizard-progress-fill" style={{ width: `${adim * 25}%` }} />
      </div>
      <ol className="ab-wizard-steps">
        {ADIMLAR.map((a, i) => {
          const n = (i + 1) as AdimNo;
          const etiket = (
            <span className="ab-wizard-step-text">
              <span className="ab-step-label-full">{a.tam}</span>
              <span className="ab-step-label-short" aria-hidden="true">
                {a.kisa}
              </span>
            </span>
          );
          if (n === adim) {
            return (
              <li key={n} className="ab-wizard-step">
                <div className="ab-wizard-step-control ab-is-current" aria-current="step">
                  <span className="ab-wizard-step-badge ab-tnum" aria-hidden="true">
                    {n}
                  </span>
                  {etiket}
                  <span className="sr-only">(şu anki adım)</span>
                </div>
              </li>
            );
          }
          if (n < adim || (n > adim && n <= enFazla && n < 4)) {
            return (
              <li key={n} className="ab-wizard-step">
                <button
                  type="button"
                  className="ab-wizard-step-control ab-is-done"
                  disabled={kilitli}
                  onClick={() => onGit(n)}
                >
                  <span className="ab-wizard-step-badge ab-tnum" aria-hidden="true">
                    ✓
                  </span>
                  {etiket}
                  <span className="sr-only">(tamamlandı, bu adıma dön)</span>
                </button>
              </li>
            );
          }
          return (
            <li key={n} className="ab-wizard-step">
              <div className="ab-wizard-step-control ab-is-locked" aria-disabled="true">
                <span className="ab-wizard-step-badge ab-tnum" aria-hidden="true">
                  {n}
                </span>
                {etiket}
                <span className="sr-only">(kalan adım)</span>
              </div>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
