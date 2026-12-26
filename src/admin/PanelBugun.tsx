import type { AdminBusiness, AdminOverview } from './adminApi';
import { PLAN_LABELS } from './adminApi';
import { Ikon } from './PanelIkon';
import type { FazlaKart, Filtre } from './panelOrtak';
import { ayMetni, bugunIso, bugunUzun, fazlaKartlar, ilgilenilecekler, telAdresi, telefonMetni, tl, waAdresi } from './panelOrtak';

function ayEksi(ay: string): string {
  const [y, m] = ay.split('-').map(Number);
  const d = new Date(y, m - 2, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

export function PanelBugun({
  liste,
  ozet,
  onIlgilendim,
  onFazlaKapat,
  onFiltre,
  onAy,
}: {
  liste: AdminBusiness[];
  ozet: AdminOverview | null;
  onIlgilendim: (b: AdminBusiness) => void;
  onFazlaKapat: (f: FazlaKart) => void;
  onFiltre: (f: Filtre) => void;
  onAy: (ay: string) => void;
}) {
  const items = ilgilenilecekler(liste);
  const fazla = fazlaKartlar(ozet?.cardDuplicates, liste);
  const bugun = bugunIso();
  const buAy = bugun.slice(0, 7);
  const gecenAy = ayEksi(buAy);
  const buAyAd = ayMetni(buAy).split(' ')[0];
  const gecenAyAd = ayMetni(gecenAy).split(' ')[0];
  const saat = new Date().getHours();
  const selam = saat < 12 ? 'Günaydın' : saat < 18 ? 'İyi günler' : 'İyi akşamlar';
  const subtitle =
    fazla.length > 0
      ? `Bugün ilgilenmen gereken ${items.length + fazla.length} iş var.`
      : items.length > 0 ? `Bugün ilgilenmen gereken ${items.length} işletme var.` : 'Bugün ilgilenmen gereken kimse yok.';

  return (
    <div className="yp-container">
      <div className="yp-page-head">
        <div>
          <div className="yp-date-stamp">{bugunUzun()}</div>
          <h1 className="yp-page-title">{selam}</h1>
          <p className="yp-page-sub">{subtitle}</p>
        </div>
      </div>

      <div className="yp-today-grid">
        <section aria-label="İlgilenmen gereken işletmeler">
          <h2 className="yp-section-label">İlgilenmen gerekenler</h2>
          {items.length === 0 && fazla.length === 0 ? (
            <div className="yp-empty-today">
              <div className="yp-empty-icon" aria-hidden="true">
                <Ikon ad="check" />
              </div>
              <h2>Bugün ilgilenmen gereken kimse yok</h2>
              <p>Araman gereken ya da süresi bitmek üzere olan bir işletme yok.</p>
              <div className="yp-empty-actions">
                <a href="#isletmeler" className="yp-btn yp-btn-secondary">
                  İşletmelere bak
                </a>
              </div>
            </div>
          ) : (
            <div className="yp-attention-stack">
              {fazla.map((f) => {
                const k = f.kayit;
                const isletme = f.isletme;
                return (
                  <article key={`fazla-${k.id}`} className="yp-attention-card yp-sev-danger">
                    <div className="yp-attention-top">
                      <div>
                        {isletme ? (
                          <a href={`#isletme-${isletme.id}`} className="yp-attention-name">{f.ad}</a>
                        ) : (
                          <span className="yp-attention-name">{f.ad}</span>
                        )}
                        <div className="yp-attention-owner">
                          {isletme ? (
                            <>{isletme.ownerName ?? '—'} · <span className="yp-tnum">{telefonMetni(isletme.ownerPhone)}</span></>
                          ) : 'İşletme silinmiş'}
                        </div>
                      </div>
                      <div className="yp-attention-badges">
                        <span className="yp-badge yp-badge-odeme_hatasi">
                          <span className="yp-badge-dot" />
                          Fazladan kart aboneliği
                        </span>
                      </div>
                    </div>
                    <p className="yp-attention-reason">{f.sebep}</p>
                    {k.detail ? (
                      <div className="yp-attention-meta">
                        <span>{k.detail}</span>
                      </div>
                    ) : null}
                    <div className="yp-attention-actions">
                      {isletme && isletme.ownerPhone ? (
                        <>
                          <a href={telAdresi(isletme.ownerPhone)} className="yp-btn yp-btn-primary yp-btn-sm">
                            <Ikon ad="phone" />
                            <span>Ara</span>
                          </a>
                          <a href={waAdresi(isletme.ownerPhone)} className="yp-btn yp-btn-secondary yp-btn-sm" target="_blank" rel="noopener">
                            <span>WhatsApp</span>
                          </a>
                        </>
                      ) : null}
                      {isletme ? (
                        <a href={`#isletme-${isletme.id}`} className="yp-btn yp-btn-secondary yp-btn-sm">
                          <span>Sayfayı aç</span>
                        </a>
                      ) : null}
                      <button type="button" className="yp-btn yp-btn-ghost yp-btn-sm yp-btn-done" onClick={() => onFazlaKapat(f)}>
                        <Ikon ad="check" />
                        <span>İade işi bitti</span>
                      </button>
                    </div>
                  </article>
                );
              })}
              {items.map((item) => {
                const b = item.isletme;
                const paket = b.plan ? PLAN_LABELS[b.plan] : '—';
                return (
                  <article key={b.id} className={`yp-attention-card yp-sev-${item.onem}`}>
                    <div className="yp-attention-top">
                      <div>
                        <a href={`#isletme-${b.id}`} className="yp-attention-name">
                          {b.name}
                        </a>
                        <div className="yp-attention-owner">
                          {b.ownerName ?? '—'} · <span className="yp-tnum">{telefonMetni(b.ownerPhone)}</span>
                        </div>
                      </div>
                      <div className="yp-attention-badges">
                        {item.rozetler.map((bg, i) => (
                          <span key={`${bg.metin}-${i}`} className={`yp-badge ${bg.sinif}`}>
                            <span className="yp-badge-dot" />
                            {bg.metin}
                          </span>
                        ))}
                      </div>
                    </div>
                    <p className="yp-attention-reason">{item.sebep}</p>
                    <div className="yp-attention-meta">
                      <span>{paket}</span>
                      <span className="yp-tnum">Son 30 günde {b.appointmentsLast30Days} randevu</span>
                    </div>
                    <div className="yp-attention-actions">
                      {b.ownerPhone ? (
                        <>
                          <a href={telAdresi(b.ownerPhone)} className="yp-btn yp-btn-primary yp-btn-sm">
                            <Ikon ad="phone" />
                            <span>Ara</span>
                          </a>
                          <a
                            href={waAdresi(b.ownerPhone)}
                            className="yp-btn yp-btn-secondary yp-btn-sm"
                            target="_blank"
                            rel="noopener"
                          >
                            <span>WhatsApp</span>
                          </a>
                        </>
                      ) : null}
                      <a href={`#isletme-${b.id}`} className="yp-btn yp-btn-secondary yp-btn-sm">
                        <span>Sayfayı aç</span>
                      </a>
                      <button
                        type="button"
                        className="yp-btn yp-btn-ghost yp-btn-sm yp-btn-done"
                        onClick={() => onIlgilendim(b)}
                      >
                        <Ikon ad="check" />
                        <span>İlgilendim</span>
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </section>

        <div>
          <h2 className="yp-section-label">Genel bakış</h2>
          <aside className="yp-summary-card" aria-label="Kısa durum">
            <div className="yp-summary-head">Kısa durum</div>
            <a
              href="#odemeler"
              className="yp-summary-money"
              onClick={(e) => {
                e.preventDefault();
                onAy(buAy);
              }}
            >
              <div className="yp-summary-money-label">
                <span>Bu ay gelen</span>
                <span>{buAyAd}</span>
              </div>
              <div className="yp-summary-money-val yp-tnum">{ozet ? tl(ozet.revenueThisMonth) : '—'}</div>
            </a>
            <a
              href="#odemeler"
              className="yp-summary-money"
              onClick={(e) => {
                e.preventDefault();
                onAy(gecenAy);
              }}
            >
              <div className="yp-summary-money-label">
                <span>Geçen ay gelen</span>
                <span>{gecenAyAd}</span>
              </div>
              <div className="yp-summary-money-val yp-sub yp-tnum">{ozet ? tl(ozet.revenueLastMonth) : '—'}</div>
            </a>
            <div className="yp-summary-counts">
              <a
                href="#isletmeler"
                className="yp-summary-count-cell"
                onClick={(e) => {
                  e.preventDefault();
                  onFiltre('ucretli');
                }}
              >
                <div className="yp-summary-money-label">Ücretli işletme</div>
                <div className="yp-summary-count-num yp-tnum">{ozet ? ozet.paying : '—'}</div>
              </a>
              <a
                href="#isletmeler"
                className="yp-summary-count-cell"
                onClick={(e) => {
                  e.preventDefault();
                  onFiltre('denemede');
                }}
              >
                <div className="yp-summary-money-label">Denemede</div>
                <div className="yp-summary-count-num yp-tnum">{ozet ? ozet.activeTrials : '—'}</div>
              </a>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
