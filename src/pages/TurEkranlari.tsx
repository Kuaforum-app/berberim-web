import { Fragment, useState } from 'react';

import { bitisSaati, ornekGunler, ornekSecili, sureKisa, sureUzun } from '../core/turVeri';
import { TirnakCizimi, TirnakLevhalari } from './TurTirnak';

function CheckIcon({ size = 9, strokeWidth = 2.3 }: { size?: number; strokeWidth?: number }) {
  return (
    <svg className="ts-hb-ico" width={size} height={size} viewBox="0 0 16 16" fill="none">
      <path
        d="M3 8.5 6.4 11.8 13 4.8"
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ArrowIcon({ size = 13 }: { size?: number }) {
  return (
    <svg className="ts-hb-ico" width={size} height={size} viewBox="0 0 16 16" fill="none">
      <path
        d="M3.5 8h9m0 0L9 4.5M12.5 8 9 11.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function BackIcon() {
  return (
    <svg className="ts-hb-ico" width="13" height="13" viewBox="0 0 16 16" fill="none">
      <path
        d="M12.5 8h-9m0 0L7 4.5M3.5 8 7 11.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CloseIcon({ size = 12 }: { size?: number }) {
  return (
    <svg className="ts-hb-ico" width={size} height={size} viewBox="0 0 16 16" fill="none">
      <path d="M4 4l8 8M12 4l-8 8" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function MinusIcon() {
  return (
    <svg className="ts-hb-ico" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M3.5 8h9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg className="ts-hb-ico" width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true">
      <path d="M8 3.5v9M3.5 8h9" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

const ADIMLAR = ['Hizmet', 'Personel', 'Tarih', 'Bilgiler'] as const;

function StepBar({ active }: { active: number }) {
  return (
    <div className="ts-hb-stepper" aria-hidden="true">
      <span className="ts-hb-icon-btn">
        <BackIcon />
      </span>
      <div className="ts-hb-steps">
        {ADIMLAR.map((ad, i) => {
          const no = i + 1;
          const cls =
            no < active
              ? 'ts-hb-step ts-is-done'
              : no === active
                ? 'ts-hb-step ts-is-active'
                : 'ts-hb-step';
          return (
            <Fragment key={ad}>
              {i > 0 ? <span className="ts-hb-step-line" /> : null}
              <span className={cls}>
                <span className="ts-hb-step-dot">{no}</span>
                {ad}
              </span>
            </Fragment>
          );
        })}
      </div>
      <span className="ts-hb-icon-btn">
        <CloseIcon />
      </span>
    </div>
  );
}

const KUAFOR_PERSONEL = ['Elif Aydın', 'Ahmet Demir'] as const;

export function KuaforEkrani() {
  const [personel, setPersonel] = useState<string>('Elif Aydın');
  const [sure, setSure] = useState(90);

  return (
    <div className="ts-visual-panel" data-for="kuafor">
      <div className="ts-hero-stage">
        <div className="ts-stage-bg ts-stage-bg--kuafor" aria-hidden="true">
          <img className="ts-kuafor-split-left" src="/media/sayfa-kuafor-1.webp" alt="" />
          <img className="ts-kuafor-split-right" src="/media/sayfa-kuafor-2.webp" alt="" />
        </div>

        <div className="ts-float-pill ts-float-pill--primary" aria-hidden="true">
          <span className="ts-float-pill-dot"></span>
          <span className="ts-float-pill-body">
            <span className="ts-float-pill-eyebrow">Yeni istek</span>
            <span className="ts-float-pill-title">Dip Boya + Fön · 15:00</span>
            <span className="ts-float-pill-meta">
              Süre: {sureUzun(sure)} · Onaylarken siz seçin
            </span>
          </span>
        </div>

        <div className="ts-phone-anchor">
          <div className="ts-phone">
            <span className="ts-phone-camera" aria-hidden="true"></span>
            <div className="ts-phone-screen">
              <div
                className="ts-hb-app ts-hb-app--confirm"
                aria-label="Kuaför randevu süresi seçme ve istek onaylama örnek ekranı"
              >
                <div className="ts-hb-confirm-head">
                  <p className="ts-hb-confirm-title">İsteği onayla</p>
                  <span className="ts-hb-confirm-close" aria-hidden="true">
                    <CloseIcon size={15} />
                  </span>
                </div>

                <div className="ts-hb-confirm-client">
                  <span className="ts-hb-confirm-name">Zeynep Karaca</span>
                  <span className="ts-hb-confirm-meta">Bugün · 15:00 · Dip Boya + Fön</span>
                  <span className="ts-hb-confirm-meta">Tahmini tutar 1.850 ₺</span>
                </div>

                <div className="ts-hb-confirm-block">
                  <span className="ts-hb-confirm-label">PERSONEL</span>
                  <div className="ts-hb-pill-row" role="group" aria-label="Kuaför personeli seçimi">
                    {KUAFOR_PERSONEL.map((ad) => (
                      <button
                        key={ad}
                        type="button"
                        className={`ts-hb-person-pill${personel === ad ? ' ts-is-selected' : ''}`}
                        data-kuafor-staff={ad}
                        aria-pressed={personel === ad}
                        onClick={() => setPersonel(ad)}
                      >
                        {ad}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="ts-hb-confirm-block">
                  <span className="ts-hb-confirm-label">RANDEVU SÜRESİ</span>
                  <div className="ts-hb-duration-box">
                    <div className="ts-hb-duration-row">
                      <button
                        type="button"
                        className="ts-hb-step-circle"
                        id="kuaforMinus"
                        aria-label="Süreyi 15 dakika azalt"
                        onClick={() => setSure((s) => Math.max(30, s - 15))}
                      >
                        <MinusIcon />
                      </button>
                      <div className="ts-hb-duration-readout">
                        <span className="ts-hb-duration-num" id="kuaforMins">
                          {sure}
                        </span>
                        <span className="ts-hb-duration-unit">dakika</span>
                      </div>
                      <button
                        type="button"
                        className="ts-hb-step-circle"
                        id="kuaforPlus"
                        aria-label="Süreyi 15 dakika artır"
                        onClick={() => setSure((s) => Math.min(180, s + 15))}
                      >
                        <PlusIcon />
                      </button>
                    </div>
                    <span className="ts-hb-duration-range" id="kuaforRange">
                      15:00 – {bitisSaati(sure)} ({sureKisa(sure)}) · Önerilen: 1,5 sa
                    </span>
                  </div>
                </div>

                <div className="ts-hb-confirm-cta" aria-hidden="true">
                  <CheckIcon size={15} strokeWidth={1.9} />
                  <span>Onayla</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

type GuzellikPersonel = {
  ad: string;
  rol?: string;
  alt: string;
  avatar: 'grup' | 'seda' | 'derya';
};

const GUZELLIK_PERSONEL: readonly GuzellikPersonel[] = [
  { ad: 'Fark etmez', alt: 'Uygun olan personel', avatar: 'grup' },
  { ad: 'Seda Yılmaz', rol: 'Cilt Bakımı', alt: '7 yıl deneyim', avatar: 'seda' },
  { ad: 'Derya Aksoy', rol: 'Cilt Bakımı', alt: '5 yıl deneyim', avatar: 'derya' },
];

export function GuzellikEkrani() {
  const [personel, setPersonel] = useState<string>('Seda Yılmaz');

  return (
    <div className="ts-visual-panel" data-for="guzellik">
      <div className="ts-hero-stage">
        <div className="ts-stage-bg ts-stage-bg--guzellik" aria-hidden="true">
          <img className="ts-stage-photo" src="/media/sayfa-guzellik.webp" alt="" />
        </div>

        <div className="ts-float-pill ts-float-pill--primary" aria-hidden="true">
          <span className="ts-float-pill-dot"></span>
          <span className="ts-float-pill-body">
            <span className="ts-float-pill-eyebrow">Onaylanan randevu</span>
            <span className="ts-float-pill-title" id="guzellikPillTitle">
              Cilt Bakımı · {personel === 'Fark etmez' ? 'En yakın personel' : personel}
            </span>
            <span className="ts-float-pill-meta">Bugün · 14:30</span>
          </span>
        </div>

        <div className="ts-float-pill ts-float-pill--secondary" aria-hidden="true">
          <span className="ts-float-pill-dot"></span>
          <span className="ts-float-pill-body">
            <span className="ts-float-pill-eyebrow">Boş saat</span>
            <span className="ts-float-pill-title">Derya Aksoy · 16:00 müsait</span>
            <span className="ts-float-pill-meta">Cilt Bakımı takvimi</span>
          </span>
        </div>

        <div className="ts-phone-anchor">
          <div className="ts-phone">
            <span className="ts-phone-camera" aria-hidden="true"></span>
            <div className="ts-phone-screen">
              <div className="ts-hb-app" aria-label="Güzellik salonu personel seçimi örnek ekranı">
                <StepBar active={2} />

                <div className="ts-hb-screen-head">
                  <span className="ts-hb-service-chip">Cilt Bakımı · 60 dk</span>
                  <p className="ts-hb-screen-title">Kiminle randevu almak istersiniz?</p>
                </div>

                <div className="ts-hb-staff-grid" role="group" aria-label="Cilt bakımı personeli seçimi">
                  {GUZELLIK_PERSONEL.map((p) => (
                    <button
                      key={p.ad}
                      type="button"
                      className={`ts-hb-staff-card${personel === p.ad ? ' ts-is-selected' : ''}`}
                      data-staff={p.ad}
                      aria-pressed={personel === p.ad}
                      onClick={() => setPersonel(p.ad)}
                    >
                      <span className="ts-hb-check" aria-hidden="true">
                        <CheckIcon />
                      </span>
                      {p.avatar === 'grup' ? (
                        <span className="ts-hb-avatar" aria-hidden="true">
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                            <circle cx="9.5" cy="8.5" r="3" stroke="currentColor" strokeWidth="1.8" />
                            <path
                              d="M4.5 18.5c0-2.7 2.2-4.5 5-4.5s5 1.8 5 4.5"
                              stroke="currentColor"
                              strokeWidth="1.8"
                              strokeLinecap="round"
                            />
                            <circle cx="16.8" cy="9.5" r="2.2" stroke="currentColor" strokeWidth="1.7" />
                            <path
                              d="M16.5 14.3c1.8.3 3.2 1.6 3.2 3.7"
                              stroke="currentColor"
                              strokeWidth="1.7"
                              strokeLinecap="round"
                            />
                          </svg>
                        </span>
                      ) : (
                        <span className={`ts-hb-avatar ts-hb-avatar--${p.avatar}`} aria-hidden="true"></span>
                      )}
                      <span className="ts-hb-staff-name">{p.ad}</span>
                      {p.rol ? <span className="ts-hb-staff-role">{p.rol}</span> : null}
                      <span className="ts-hb-staff-sub">{p.alt}</span>
                    </button>
                  ))}
                </div>

                <div className="ts-hb-info-note">
                  <svg
                    width="15"
                    height="15"
                    viewBox="0 0 20 20"
                    fill="none"
                    style={{ flexShrink: 0, color: '#8E543E' }}
                    aria-hidden="true"
                  >
                    <rect x="3" y="4.5" width="14" height="12.5" rx="2.5" stroke="currentColor" strokeWidth="1.5" />
                    <path
                      d="M6.5 2.5v3M13.5 2.5v3M3 8.5h14"
                      stroke="currentColor"
                      strokeWidth="1.5"
                      strokeLinecap="round"
                    />
                  </svg>
                  <span>Yalnız seçilen hizmeti veren personel listelenir.</span>
                </div>

                <div className="ts-hb-app-cta" aria-hidden="true">
                  <span>Devam et</span>
                  <ArrowIcon />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const SPA_GUNLER = ornekGunler(new Date());
const SPA_SECILI = ornekSecili(SPA_GUNLER);
const SPA_SAATLER = ['11:00', '13:00', '15:00', '17:00', '18:30'] as const;

export function SpaEkrani() {
  const [saat, setSaat] = useState<string>('15:00');

  return (
    <div className="ts-visual-panel" data-for="spa">
      <div className="ts-hero-stage">
        <div className="ts-stage-bg ts-stage-bg--spa" aria-hidden="true">
          <img className="ts-stage-photo" src="/media/tur-spa.webp" alt="" />
        </div>

        <div className="ts-float-pill ts-float-pill--primary" aria-hidden="true">
          <span className="ts-float-pill-dot"></span>
          <span className="ts-float-pill-body">
            <span className="ts-float-pill-eyebrow">Yeni istek</span>
            <span className="ts-float-pill-title" id="spaPillTitle">
              Aromaterapi Masajı · {saat}
            </span>
            <span className="ts-float-pill-meta">Siz uygun olunca onaylayın</span>
          </span>
        </div>

        <div className="ts-float-pill ts-float-pill--secondary" aria-hidden="true">
          <span className="ts-float-pill-dot"></span>
          <span className="ts-float-pill-body">
            <span className="ts-float-pill-eyebrow">Boş saat</span>
            <span className="ts-float-pill-title">Bugün · 17:30 müsait</span>
            <span className="ts-float-pill-meta">Müşteri kendisi seçer</span>
          </span>
        </div>

        <div className="ts-phone-anchor">
          <div className="ts-phone">
            <span className="ts-phone-camera" aria-hidden="true"></span>
            <div className="ts-phone-screen">
              <div className="ts-hb-app" aria-label="Spa ve masaj gün ve saat seçimi örnek ekranı">
                <StepBar active={3} />

                <div className="ts-hb-screen-head">
                  <p className="ts-hb-screen-title">Ne zaman gelmek istersiniz?</p>
                </div>

                <div className="ts-hb-nearest">
                  <div>
                    <div className="ts-hb-nearest-kicker">EN YAKIN MÜSAİT ZAMAN</div>
                    <div className="ts-hb-nearest-val">Bugün · 17:30</div>
                  </div>
                  <span className="ts-hb-nearest-btn">Seçin</span>
                </div>

                <div className="ts-hb-days" aria-hidden="true">
                  {SPA_GUNLER.map((g, i) => {
                    const secili = i === SPA_SECILI;
                    const cls = `ts-hb-day${secili ? ' ts-is-selected' : ''}${g.kapali ? ' ts-is-closed' : ''}`;
                    return (
                      <div key={`${g.uzun}-${i}`} className={cls}>
                        <span className="ts-hb-day-w">{g.kisa}</span>
                        <span className="ts-hb-day-n">{g.gun}</span>
                        <span className="ts-hb-day-s">
                          {secili ? <CheckIcon size={9} strokeWidth={2.4} /> : g.kapali ? 'Kapalı' : 'Uygun'}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <div className="ts-hb-slots-head">
                  <span className="ts-hb-slots-title">Uygun saatler</span>
                  <span className="ts-hb-slots-count">5 boş saat</span>
                </div>

                <div className="ts-hb-slot-grid" role="group" aria-label="Uygun seans saatleri">
                  {SPA_SAATLER.map((s) => (
                    <button
                      key={s}
                      type="button"
                      className={`ts-hb-slot${saat === s ? ' ts-is-selected' : ''}`}
                      data-slot={s}
                      aria-pressed={saat === s}
                      onClick={() => setSaat(s)}
                    >
                      <span>{s}</span>
                      <span className="ts-hb-slot-check" aria-hidden="true">
                        <CheckIcon size={11} strokeWidth={2.1} />
                      </span>
                    </button>
                  ))}
                </div>

                <div className="ts-hb-summary">
                  <div className="ts-hb-summary-kicker">SEÇİMİNİZ</div>
                  <div className="ts-hb-summary-main" id="spaSummaryTime">
                    {SPA_GUNLER[SPA_SECILI]?.uzun ?? ''} · {saat}
                  </div>
                  <div className="ts-hb-summary-sub">Aromaterapi Masajı · 60 dk</div>
                </div>

                <div className="ts-hb-app-cta" aria-hidden="true">
                  <span>Devam et</span>
                  <ArrowIcon />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const NAIL_CALISMALAR = [
  {
    name: 'Milky French Jel Tırnak',
    short: 'Milky French Jel',
    meta: '75 dk · 1.100 ₺',
    caption: 'Milky French Jel',
  },
  {
    name: 'Glazed Gül Kurusu Kalıcı Oje',
    short: 'Glazed Gül Kurusu',
    meta: '60 dk · 850 ₺',
    caption: 'Glazed Gül Kurusu',
  },
  {
    name: 'Amber Tortoise Nail Art',
    short: 'Amber Tortoise',
    meta: '90 dk · 1.350 ₺',
    caption: 'Amber Tortoise',
  },
  {
    name: 'İnci & İnce Çizgi Tasarım',
    short: 'İnci & İnce Çizgi',
    meta: '75 dk · 1.050 ₺',
    caption: 'İnci & İnce Çizgi',
  },
] as const;

export function NailEkrani() {
  const [seciliIndex, setSeciliIndex] = useState(0);
  const secili = NAIL_CALISMALAR[seciliIndex] ?? NAIL_CALISMALAR[0];

  return (
    <div className="ts-visual-panel" data-for="nail">
      <div className="ts-hero-stage">
        <div className="ts-stage-bg ts-stage-bg--nail" aria-hidden="true">
          <TirnakLevhalari />
        </div>

        <div className="ts-float-pill ts-float-pill--primary" aria-hidden="true">
          <span className="ts-float-pill-dot"></span>
          <span className="ts-float-pill-body">
            <span className="ts-float-pill-eyebrow">Yeni istek</span>
            <span className="ts-float-pill-title" id="nailPillTitle">
              {secili.short} · Yarın 15:00
            </span>
            <span className="ts-float-pill-meta">Çalışma fotoğrafından seçildi</span>
          </span>
        </div>

        <div className="ts-phone-anchor">
          <div className="ts-phone">
            <span className="ts-phone-camera" aria-hidden="true"></span>
            <div className="ts-phone-screen">
              <div className="ts-hb-app" aria-label="Nail art fotoğrafından hizmet seçme örnek ekranı">
                <div className="ts-hb-studio-bar">
                  <span className="ts-hb-studio-id">
                    <span className="ts-hb-studio-badge" aria-hidden="true">
                      LN
                    </span>
                    Lina Nail Studio
                  </span>
                  <span className="ts-hb-studio-tab">Çalışmalar</span>
                </div>

                <div className="ts-hb-screen-head">
                  <p className="ts-hb-screen-title">Beğendiğiniz tırnağa dokunun</p>
                </div>

                <div className="ts-hb-nail-grid" role="group" aria-label="Nail art çalışmaları">
                  {NAIL_CALISMALAR.map((c, i) => (
                    <button
                      key={c.name}
                      type="button"
                      className={`ts-hb-nail-card${seciliIndex === i ? ' ts-is-selected' : ''}`}
                      data-nail-name={c.name}
                      data-nail-short={c.short}
                      data-nail-meta={c.meta}
                      aria-pressed={seciliIndex === i}
                      onClick={() => setSeciliIndex(i)}
                    >
                      <TirnakCizimi no={i} />
                      <span className="ts-hb-nail-check" aria-hidden="true">
                        <CheckIcon size={10} strokeWidth={2.3} />
                      </span>
                      <span className="ts-hb-nail-caption">{c.caption}</span>
                    </button>
                  ))}
                </div>

                <div className="ts-hb-nail-sheet">
                  <div className="ts-hb-nail-sheet-row">
                    <div>
                      <div className="ts-hb-nail-sheet-kicker">SEÇİLEN HİZMET</div>
                      <div className="ts-hb-nail-sheet-name" id="nailSheetName">
                        {secili.name}
                      </div>
                    </div>
                    <span className="ts-hb-nail-sheet-meta" id="nailSheetMeta">
                      {secili.meta}
                    </span>
                  </div>
                  <div className="ts-hb-app-cta" aria-hidden="true">
                    <span>Bu hizmet için randevu iste</span>
                    <ArrowIcon />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
