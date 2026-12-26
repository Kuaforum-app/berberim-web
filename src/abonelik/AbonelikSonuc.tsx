import { useState } from 'react';
import { legal } from '../core/legal';
import { PAKETLER, tutar, tl, donemAdi, yenileme, tarih } from './abonelikOrtak';
import type { Abonelik } from './abonelikOrtak';

export type Sonuc = 'tamam' | 'hata' | 'bekliyor';

export function AbonelikSonuc({
  sonuc,
  a,
  isletme,
  onDevam,
  onKontrol,
}: {
  sonuc: Sonuc;
  a: Abonelik;
  isletme: string;
  onDevam: () => void;
  onKontrol: () => Promise<void>;
}) {
  const [kontrolEdiliyor, setKontrolEdiliyor] = useState(false);
  const [kontrolNotu, setKontrolNotu] = useState<string | null>(null);

  const planId = a.plan ?? 'BASLANGIC';
  const plan = PAKETLER[planId];
  const period = a.period ?? 'AYLIK';
  const aktif = a.status === 'ACTIVE';
  const periodLower = donemAdi(period).toLocaleLowerCase('tr-TR');
  const tutarMetni = tl(tutar(planId, period));
  const nextCharge = tarih(a.nextChargeOn);

  const kontrolEt = async () => {
    if (kontrolEdiliyor) return;
    setKontrolEdiliyor(true);
    try {
      await onKontrol();
      setKontrolNotu('Durum kontrol edildi. Sonuç henüz belli olmadıysa bir süre sonra tekrar deneyin.');
    } finally {
      setKontrolEdiliyor(false);
    }
  };

  return (
    <div className="ab-page-container ab-view-stage">
      <section className="ab-paper-sheet ab-paper-sheet-medium" aria-label="İşlem durumu">
        {sonuc === 'tamam' ? (
          <>
            <div className="ab-result-icon ab-result-icon-sage" aria-hidden="true">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <polyline points="20 6 9 17 4 12"></polyline>
              </svg>
            </div>
            <h1 id="ab-main-heading" className="ab-sheet-title" tabIndex={-1}>
              Kartınız kaydedildi
            </h1>
            <p className="ab-sheet-lead">
              {aktif
                ? `${isletme} aboneliği aktif, kartınız kayıtlı.`
                : `${isletme} için kartınız kaydedildi. Bugün abonelik ücreti alınmadı; ilk ücret ${nextCharge} tarihinde çekilir.`}
            </p>
            <div className="ab-confirm-box" style={{ marginTop: 20 }}>
              <dl className="ab-ledger-dl">
                <div className="ab-ledger-row">
                  <dt>İşletme</dt>
                  <dd>{isletme}</dd>
                </div>
                <div className="ab-ledger-row">
                  <dt>Paket ve dönem</dt>
                  <dd>
                    {plan.ad}, {periodLower}
                  </dd>
                </div>
                <div className="ab-ledger-row">
                  <dt>Tutar</dt>
                  <dd className="ab-tnum">{tutarMetni} (KDV dahil)</dd>
                </div>
                <div className="ab-ledger-row">
                  <dt>{aktif ? 'Sıradaki çekim günü' : 'İlk ücret çekim günü'}</dt>
                  <dd className="ab-tnum">{nextCharge}</dd>
                </div>
                <div className="ab-ledger-row">
                  <dt>Yenileme</dt>
                  <dd>{yenileme(period)}</dd>
                </div>
              </dl>
            </div>
            <div className="ab-result-actions">
              <button type="button" className="ab-btn ab-btn-dark" onClick={onDevam}>
                Abonelik özetine git
              </button>
            </div>
          </>
        ) : sonuc === 'hata' ? (
          <>
            <div className="ab-result-icon ab-result-icon-danger" aria-hidden="true">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="9"></circle>
                <line x1="12" y1="8" x2="12" y2="12"></line>
                <line x1="12" y1="16" x2="12.01" y2="16"></line>
              </svg>
            </div>
            <h1 id="ab-main-heading" className="ab-sheet-title" tabIndex={-1}>
              Kartınız kaydedilemedi
            </h1>
            <p className="ab-sheet-lead">
              Bankanız işlemi onaylamadı ya da kart bilgilerinde hata oluştu.
            </p>
            <div className="ab-paper-callout ab-paper-callout-neutral" style={{ marginTop: 18 }}>
              Aynı kartla yeniden deneyebilir ya da başka bir kart kullanabilirsiniz. Kartınızın internet
              alışverişine açık olduğundan emin olun.
            </div>
            <div className="ab-result-actions">
              <button type="button" className="ab-btn ab-btn-dark" onClick={onDevam}>
                Yeniden dene
              </button>
            </div>
          </>
        ) : (
          <>
            <div className="ab-result-icon ab-result-icon-amber" aria-hidden="true">
              <svg
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth={2.2}
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <circle cx="12" cy="12" r="9"></circle>
                <polyline points="12 7 12 12 15.5 14"></polyline>
              </svg>
            </div>
            <h1 id="ab-main-heading" className="ab-sheet-title" tabIndex={-1}>
              Sonuç bekleniyor
            </h1>
            <p className="ab-sheet-lead">
              Kart işleminiz bankanız ve iyzico tarafından kontrol ediliyor. Sonuç en geç bir saat içinde belli
              olur; yeniden kart girmeniz gerekmez.
            </p>
            <div role="status" className="ab-paper-callout ab-paper-callout-neutral" style={{ marginTop: 18 }}>
              {kontrolNotu ?? 'İşlem tamamlandığında aboneliğiniz kendiliğinden güncellenir. Bu sayfayı kapatabilirsiniz.'}
            </div>
            <div className="ab-result-actions">
              <button
                type="button"
                className="ab-btn ab-btn-dark"
                onClick={() => void kontrolEt()}
                disabled={kontrolEdiliyor}
              >
                {kontrolEdiliyor ? <span className="ab-spinner" aria-hidden="true" /> : null}
                {kontrolEdiliyor ? 'Kontrol ediliyor...' : 'Durumu kontrol et'}
              </button>
              <button type="button" className="ab-btn ab-btn-outline-paper" onClick={onDevam}>
                Abonelik sayfasına dön
              </button>
            </div>
          </>
        )}
      </section>
    </div>
  );
}

export function OdemeKapali() {
  return (
    <div className="ab-page-container ab-view-stage">
      <section className="ab-paper-sheet ab-paper-sheet-medium" aria-label="İşlem durumu">
        <div className="ab-result-icon ab-result-icon-neutral" aria-hidden="true">
          <svg
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.1}
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.12.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.58 2.81.7A2 2 0 0 1 22 16.92z"></path>
          </svg>
        </div>
        <h1 id="ab-main-heading" className="ab-sheet-title" tabIndex={-1}>
          Kartla ödeme şu an kapalı
        </h1>
        <p className="ab-sheet-lead">
          Kartla abonelik işlemi şu an geçici olarak kapalıdır. Abonelik başlatmak ya da ödeme işlemleriniz için
          bize e-posta ya da telefonla ulaşabilirsiniz.
        </p>
        <div className="ab-contact-list">
          <div className="ab-contact-row">
            <span className="ab-contact-label">E-posta</span>
            <a href={`mailto:${legal.email}`} className="ab-contact-value">
              {legal.email}
            </a>
          </div>
          <div className="ab-contact-row">
            <span className="ab-contact-label">Telefon</span>
            <a href={legal.phoneHref} className="ab-contact-value ab-tnum">
              {legal.phone}
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
