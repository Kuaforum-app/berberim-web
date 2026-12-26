import type { AdminBusiness } from './adminApi';
import { PLAN_LABELS } from './adminApi';
import { Ikon } from './PanelIkon';
import type { Filtre } from './panelOrtak';
import { ara, bugunIso, durum, durumMetni, filtreyeUyar, tarihNotu, telefonMetni } from './panelOrtak';

const FILTRELER: { key: Filtre; label: string }[] = [
  { key: 'tumu', label: 'Tümü' },
  { key: 'denemede', label: 'Denemede' },
  { key: 'ucretli', label: 'Ücretli' },
  { key: 'odeme_hatasi', label: 'Ödemesi alınamadı' },
  { key: 'suresi_doldu', label: 'Süresi doldu' },
  { key: 'durduruldu', label: 'Durdurulmuş' },
  { key: 'yayinda_degil', label: 'Yayında değil' },
];

export function PanelIsletmeler({
  liste,
  arama,
  onArama,
  filtre,
  onFiltre,
  onYeni,
}: {
  liste: AdminBusiness[];
  arama: string;
  onArama: (s: string) => void;
  filtre: Filtre;
  onFiltre: (f: Filtre) => void;
  onYeni: () => void;
}) {
  const bugun = bugunIso();
  const aranan = ara(liste, arama);
  const filtered = aranan.filter((b) => filtreyeUyar(b, filtre));
  const countLabel =
    filtered.length === liste.length
      ? `${liste.length} işletme`
      : `${filtered.length} / ${liste.length} işletme gösteriliyor`;

  return (
    <div className="yp-container">
      <div className="yp-page-head">
        <div>
          <h1 className="yp-page-title">İşletmeler</h1>
          <p className="yp-page-sub yp-tnum">{countLabel}</p>
        </div>
        <button type="button" className="yp-btn yp-btn-primary" onClick={onYeni}>
          <Ikon ad="plus" />
          <span>Yeni işletme</span>
        </button>
      </div>

      <div className="yp-toolbar">
        <div className="yp-search-wrap">
          <span className="yp-search-icon" aria-hidden="true">
            <Ikon ad="search" />
          </span>
          <input
            type="search"
            className="yp-search-input"
            placeholder="İşletme, sahip, telefon ya da e-posta ara..."
            value={arama}
            onChange={(e) => onArama(e.target.value)}
            autoComplete="off"
          />
          {arama ? (
            <button type="button" className="yp-search-clear" aria-label="Aramayı temizle" onClick={() => onArama('')}>
              <Ikon ad="x" />
            </button>
          ) : null}
        </div>
        <div className="yp-filter-row" role="group" aria-label="Durum filtresi">
          {FILTRELER.map((f) => {
            const count = liste.filter((b) => filtreyeUyar(b, f.key)).length;
            const active = filtre === f.key;
            return (
              <button
                key={f.key}
                type="button"
                className={`yp-chip${active ? ' yp-active' : ''}`}
                onClick={() => onFiltre(f.key)}
              >
                <span>{f.label}</span>
                <span className="yp-chip-count">{count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="yp-ledger">
          <div className="yp-empty-list">
            <p>Aramana uygun işletme bulunamadı.</p>
            <button
              type="button"
              className="yp-btn yp-btn-secondary yp-btn-sm"
              onClick={() => {
                onArama('');
                onFiltre('tumu');
              }}
            >
              Filtreleri temizle
            </button>
          </div>
        </div>
      ) : (
        <div className="yp-ledger">
          <div className="yp-biz-head" aria-hidden="true">
            <div>İşletme</div>
            <div>Paket</div>
            <div>Durum</div>
            <div>Tarih</div>
            <div style={{ textAlign: 'right' }}>30 gün</div>
            <div></div>
          </div>
          {filtered.map((b) => {
            const d = durum(b);
            const takipBugun = !!b.followUpOn && b.followUpOn <= bugun;
            let dateCls = 'yp-biz-date';
            if (d === 'suresi_doldu' || d === 'odeme_hatasi') dateCls += ' yp-flag';
            if (takipBugun) dateCls += ' yp-warn-txt';
            const dateNote = tarihNotu(b) + (takipBugun ? ' · bugün aranacak' : '');
            const paket = b.plan ? PLAN_LABELS[b.plan] : '—';
            const unpub = !b.published && d !== 'durduruldu';
            return (
              <a key={b.id} href={`#isletme-${b.id}`} className="yp-biz-row">
                <div>
                  <div className="yp-biz-name">{b.name}</div>
                  <div className="yp-biz-sub">
                    {b.ownerName ?? '—'} · <span className="yp-tnum">{telefonMetni(b.ownerPhone)}</span>
                  </div>
                </div>
                <div className="yp-biz-pkg">{paket}</div>
                <div className="yp-biz-status-col">
                  <span className={`yp-badge yp-badge-${d}`}>
                    <span className="yp-badge-dot" />
                    {durumMetni(b)}
                  </span>
                  {unpub ? <span className="yp-badge yp-badge-unpub">Yayında değil</span> : null}
                </div>
                <div className={dateCls}>{dateNote}</div>
                <div className="yp-biz-appts yp-tnum">
                  <span className="yp-biz-appts-label">Son 30 gün: </span>
                  {b.appointmentsLast30Days}
                  <span className="yp-biz-appts-label"> randevu</span>
                </div>
                <div className="yp-biz-chev" aria-hidden="true">
                  <Ikon ad="arrowRight" />
                </div>
              </a>
            );
          })}
        </div>
      )}
    </div>
  );
}
