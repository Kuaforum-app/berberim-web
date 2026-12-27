import { useEffect, useRef, useState } from 'react';
import { ApiError, errorMessage } from '../core/api';
import { PAKETLER, tutar, tl, donemAdi, yenileme, tarih, bugunIso, baslangicKilitli } from './abonelikOrtak';
import type { Abonelik } from './abonelikOrtak';
import { kartDegistir, abonelikIptal } from './abonelikApi';
import type { Oturum, KartFormuYaniti } from './abonelikApi';
import { KartFormu } from './KartFormu';

export function AbonelikYonetim({
  oturum,
  a,
  onIptalEdildi,
  onHata,
}: {
  oturum: Oturum;
  a: Abonelik;
  onIptalEdildi: () => void;
  onHata: (e: unknown) => void;
}) {
  const [kartFormu, setKartFormu] = useState<KartFormuYaniti | null>(null);
  const [kartYukleniyor, setKartYukleniyor] = useState(false);
  const [hata, setHata] = useState<string | null>(null);
  const [iptalAcik, setIptalAcik] = useState(false);
  const [iptalSuruyor, setIptalSuruyor] = useState(false);
  const [iptalHata, setIptalHata] = useState<string | null>(null);
  const modalRef = useRef<HTMLDivElement>(null);
  const dismissRef = useRef<HTMLButtonElement>(null);
  const cancelBtnRef = useRef<HTMLButtonElement>(null);
  const iptalSuruyorRef = useRef(false);

  useEffect(() => {
    iptalSuruyorRef.current = iptalSuruyor;
  }, [iptalSuruyor]);

  useEffect(() => {
    if (!iptalAcik) return;
    const panel = modalRef.current;
    const acan = cancelBtnRef.current;
    const odaklanabilir = () =>
      panel
        ? Array.from(
            panel.querySelectorAll<HTMLElement>(
              'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
            ),
          )
        : [];
    dismissRef.current?.focus();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (!iptalSuruyorRef.current) {
          e.preventDefault();
          setIptalAcik(false);
        }
        return;
      }
      if (e.key === 'Tab') {
        const list = odaklanabilir();
        if (list.length === 0) return;
        const first = list[0];
        const last = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
      acan?.focus();
    };
  }, [iptalAcik]);

  if (!a.status) return null;

  const status = a.status;
  const key = status === 'SCHEDULED' ? 'planli' : status === 'ACTIVE' ? 'aktif' : 'cekilemedi';
  const planId = a.plan ?? 'BASLANGIC';
  const plan = PAKETLER[planId];
  const period = a.period ?? 'AYLIK';

  let badgeClass = 'ab-status-badge ab-status-badge-sage';
  let badgeText = 'Kartınız kayıtlı';
  let introClass = 'ab-status-line ab-status-line-sage';
  let introText = '';
  let dateLabel = 'İlk çekim günü';
  let dateValue = tarih(a.nextChargeOn);
  let cardStatusText = 'Kartınız kayıtlı';

  if (key === 'planli') {
    badgeClass = 'ab-status-badge ab-status-badge-sage';
    badgeText = 'Kartınız kayıtlı';
    introClass = 'ab-status-line ab-status-line-sage';
    introText = a.endsAt && a.endsAt < bugunIso()
      ? 'Süreniz bitti. Ücret bugün kartınızdan çekilir.'
      : a.trial
      ? `Şu an deneme sürümündesiniz. Ücretsiz süreniz ${tarih(a.endsAt)} tarihinde bitiyor. İlk ücret ${tarih(a.nextChargeOn)} tarihinde kartınızdan çekilir.`
      : `Mevcut süreniz ${tarih(a.endsAt)} tarihinde bitiyor. İlk ücret ${tarih(a.nextChargeOn)} tarihinde kartınızdan çekilir.`;
    dateLabel = 'İlk çekim günü';
    dateValue = tarih(a.nextChargeOn);
    cardStatusText = 'Kartınız kayıtlı';
  } else if (key === 'aktif') {
    badgeClass = 'ab-status-badge ab-status-badge-sage';
    badgeText = 'Aboneliğiniz aktif';
    introClass = 'ab-status-line';
    introText = a.nextChargeOn
      ? `${yenileme(period)}. Sıradaki çekim ${tarih(a.nextChargeOn)} tarihindedir.`
      : 'İlk ödemenizin sonucu bekleniyor.';
    dateLabel = 'Sıradaki çekim günü';
    dateValue = tarih(a.nextChargeOn);
    cardStatusText = 'Kartınız kayıtlı';
  } else {
    badgeClass = 'ab-status-badge ab-status-badge-danger';
    badgeText = 'Ücret çekilemedi';
    introClass = 'ab-status-line ab-status-line-danger';
    introText =
      `${tl(tutar(planId, period))} tutarındaki ücret çekilemedi.` +
      (a.graceEndsOn ? ` İşletmeniz ${tarih(a.graceEndsOn)} tarihine kadar açık kalır.` : '') +
      ' Ödeme her gün kendiliğinden yeniden denenir; kartınızı değiştirirseniz aynı gün yeniden denenir.';
    dateLabel = 'Açık kalacağı son gün';
    dateValue = tarih(a.graceEndsOn);
    cardStatusText = 'Kartınızdan çekim yapılamadı';
  }

  const kartAc = async () => {
    if (kartYukleniyor) return;
    if (kartFormu) {
      setKartFormu(null);
      return;
    }
    setKartYukleniyor(true);
    setHata(null);
    try {
      const y = await kartDegistir();
      setKartFormu(y);
    } catch (e) {
      setHata(errorMessage(e));
      if (e instanceof ApiError && e.status === 401) onHata(e);
    } finally {
      setKartYukleniyor(false);
    }
  };

  const kartFormunuYenile = async () => {
    if (kartYukleniyor) return;
    setKartYukleniyor(true);
    setHata(null);
    try {
      const y = await kartDegistir();
      setKartFormu(y);
    } catch (e) {
      setHata(errorMessage(e));
      if (e instanceof ApiError && e.status === 401) onHata(e);
    } finally {
      setKartYukleniyor(false);
    }
  };

  const iptalPenceresiAc = () => {
    setIptalHata(null);
    setIptalAcik(true);
  };

  const iptalPenceresiKapat = () => {
    if (iptalSuruyor) return;
    setIptalAcik(false);
  };

  const iptalEt = async () => {
    if (iptalSuruyor) return;
    setIptalSuruyor(true);
    setIptalHata(null);
    try {
      await abonelikIptal();
      setIptalAcik(false);
      onIptalEdildi();
    } catch (e) {
      if (e instanceof ApiError && e.status === 404) {
        setIptalAcik(false);
        onIptalEdildi();
      } else {
        setIptalHata(errorMessage(e));
        if (e instanceof ApiError && e.status === 401) onHata(e);
      }
    } finally {
      setIptalSuruyor(false);
    }
  };

  const periodLine =
    key === 'planli' && a.trial
      ? `Ücretsiz sürenizin sonu olan ${tarih(a.endsAt)} tarihine kadar kullanmaya devam edersiniz.`
      : key === 'cekilemedi'
        ? `İşletmeniz ${tarih(a.graceEndsOn ?? a.endsAt)} tarihine kadar açık kalır.`
        : `Ödenmiş sürenizin sonu olan ${tarih(a.endsAt)} tarihine kadar kullanmaya devam edersiniz.`;

  return (
    <div className="ab-page-container ab-view-stage">
      <div className="ab-manage-wrap">
        <div className="ab-account-intro">
          <div className={badgeClass}>
            <span className="ab-status-dot" aria-hidden="true"></span>
            {badgeText}
          </div>
          <h1 id="ab-main-heading" className="ab-page-title" tabIndex={-1}>
            {oturum.isletme}
          </h1>
          <p className="ab-account-owner">İşletme sahibi: {oturum.sahip}</p>
          <div className={introClass}>{introText}</div>
        </div>

        <section className="ab-ledger-panel" aria-label="Abonelik bilgileri">
          <div className="ab-ledger-panel-top">
            <div>
              <h2 className="ab-ledger-plan-title">{plan.ad} paketi</h2>
              <p className="ab-ledger-plan-sub">{donemAdi(period)} ödeme</p>
            </div>
            <div className="ab-ledger-amount-wrap">
              <p className="ab-ledger-amount ab-tnum">{tl(tutar(planId, period))}</p>
              <p className="ab-ledger-amount-meta">KDV dahil</p>
            </div>
          </div>

          <dl className="ab-ledger-grid">
            <div className="ab-ledger-cell">
              <dt>Paket</dt>
              <dd>{plan.ad}</dd>
            </div>
            <div className="ab-ledger-cell">
              <dt>Dönem</dt>
              <dd>{donemAdi(period)}</dd>
            </div>
            <div className="ab-ledger-cell">
              <dt>{dateLabel}</dt>
              <dd className="ab-tnum">{dateValue}</dd>
            </div>
            <div className="ab-ledger-cell">
              <dt>Ödeme yöntemi</dt>
              <dd>{cardStatusText}</dd>
            </div>
          </dl>

          <div className="ab-ledger-actions">
            {a.available && (
              <button
                type="button"
                className="ab-btn ab-btn-sand"
                onClick={() => void kartAc()}
                disabled={kartYukleniyor}
              >
                {kartYukleniyor ? <span className="ab-spinner" aria-hidden="true" /> : null}
                {kartYukleniyor ? 'Form açılıyor...' : kartFormu ? 'Kart formunu gizle' : 'Kartı değiştir'}
              </button>
            )}
            <button
              type="button"
              ref={cancelBtnRef}
              className="ab-btn ab-btn-danger-outline-dark"
              onClick={iptalPenceresiAc}
            >
              Aboneliği iptal et
            </button>
          </div>
        </section>

        {hata && (
          <p role="alert" className="ab-status-line ab-status-line-danger">
            {hata}
          </p>
        )}

        {kartFormu && (
          <section className="ab-paper-sheet ab-inline-card-sheet" aria-label="Kart değiştirme formu">
            <div className="ab-iyzico-head">
              <h2 className="ab-section-title">Yeni kart bilgileri</h2>
            </div>
            <p className="ab-iyzico-note">
              {key === 'cekilemedi'
                ? "Yeni kartınızı kaydettiğinizde ödeme aynı gün yeniden denenir. Kart bilginiz HadiBakıma'ya hiç gelmez; form 30 dakika geçerlidir."
                : "Yeni kartınız sonraki dönem çekimlerinde kullanılır. Kart bilginiz HadiBakıma'ya hiç gelmez; form 30 dakika geçerlidir."}
            </p>
            <KartFormu
              icerik={kartFormu.content}
              onYenile={() => void kartFormunuYenile()}
              yenileniyor={kartYukleniyor}
            />
            <div className="ab-iyzico-footer-actions">
              <button
                type="button"
                className="ab-btn ab-btn-outline-paper ab-btn-sm"
                onClick={() => setKartFormu(null)}
              >
                Vazgeç
              </button>
            </div>
          </section>
        )}

        <section className="ab-change-plan-note" aria-label="Paket ya da dönem değişikliği bilgisi">
          <h2>Paket ya da dönem değiştirmek isterseniz</h2>
          <p>
            {baslangicKilitli(a)
              ? `Dönem değiştirmek için önce mevcut aboneliğinizi iptal edin, sonra yeni dönemi seçip kartınızı girin; mevcut süreniz bitince (${tarih(a.endsAt)}) başlar. Başlangıç paketine geçmek için aboneliğinizi iptal edin ve süreniz bitince Başlangıç paketini seçin.`
              : `Paket ya da dönem değiştirmek için önce mevcut aboneliğinizi iptal edin, sonra yeni paket seçip kartınızı girin. Yeni paketiniz mevcut süreniz bitince (${tarih(a.endsAt)}) başlar.`}
          </p>
        </section>
      </div>

      {iptalAcik && (
        <div className="ab-modal-backdrop">
          <div
            ref={modalRef}
            className="ab-modal-panel"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="ab-cancel-modal-title"
            aria-describedby="ab-cancel-modal-desc"
          >
            <div className="ab-modal-head">
              <h2 id="ab-cancel-modal-title" className="ab-modal-title">
                Aboneliği iptal etmek istiyor musunuz?
              </h2>
              <button
                type="button"
                className="ab-modal-close"
                aria-label="Pencereyi kapat"
                onClick={iptalPenceresiKapat}
                disabled={iptalSuruyor}
              >
                ×
              </button>
            </div>
            <p id="ab-cancel-modal-desc" style={{ color: 'var(--ab-ink-body)', fontSize: '0.94rem' }}>
              {oturum.isletme} için otomatik yenileme durdurulacaktır.
            </p>
            <ul className="ab-modal-list">
              <li>Yeni ücret çekilmez.</li>
              <li>{periodLine}</li>
              <li>Ödenmiş dönemin ücreti iade edilmez.</li>
              <li>Randevu ve müşteri kayıtlarınız silinmez.</li>
              <li>İsterseniz daha sonra yeni bir paket seçip kartınızı kaydederek devam edebilirsiniz.</li>
            </ul>
            {iptalHata && (
              <p role="alert" className="ab-paper-callout ab-paper-callout-danger">
                {iptalHata}
              </p>
            )}
            <div className="ab-modal-actions">
              <button
                type="button"
                ref={dismissRef}
                className="ab-btn ab-btn-outline-paper"
                onClick={iptalPenceresiKapat}
                disabled={iptalSuruyor}
              >
                Vazgeç
              </button>
              <button
                type="button"
                className="ab-btn ab-btn-danger-solid"
                onClick={() => void iptalEt()}
                disabled={iptalSuruyor}
              >
                {iptalSuruyor ? <span className="ab-spinner" aria-hidden="true" /> : null}
                {iptalSuruyor ? 'İptal ediliyor...' : 'Evet, aboneliği iptal et'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
