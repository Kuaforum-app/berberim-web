import { useRef, useState } from 'react';
import type { KeyboardEvent, ReactElement } from 'react';
import { Icon } from '../components/Icon';
import type { IconName } from '../components/Icon';

/**
 * Ana sayfa "İşletmeni tek yerden yönet": işletme uygulamasının dört bölümü sekmelerle.
 * Sağdaki telefon çizimi gerçek ekran görüntüsü değil, uygulamadaki ekranların sade bir taslağı
 * (resim yüklemez, mobil veriyi yormaz). Metinler uygulamadaki gerçek özelliklerden alınmıştır.
 */
type Tab = { id: string; icon: IconName; title: string; sub: string; points: string[]; screen: () => ReactElement };

const TABS: Tab[] = [
  {
    id: 'personel',
    icon: 'users',
    title: 'Personel yönetimi',
    sub: 'Ekibini davet et, herkes kendi takvimini görsün.',
    points: [
      'Davet kodu ya da linkle personel telefonundan katılır.',
      'Telefonu olmayan çalışanı elle eklersin.',
      'Her personel yalnız kendi randevularını görür.',
      'Ayrılan çalışanı pasife alırsın, şifresini sıfırlarsın.',
    ],
    screen: StaffScreen,
  },
  {
    id: 'profil',
    icon: 'user',
    title: 'İşletme profili',
    sub: 'Müşterinin gördüğü sayfa, senin elinde.',
    points: [
      'Profil ve kapak fotoğrafı, hakkında yazısı, Instagram.',
      'Adres ve haritada konum; müşteri yol tarifi alır.',
      'Çalışma saatleri; kapalı saate randevu düşmez.',
      'QR kodun ve linkin hazır, “Müşteri gözüyle gör” ile kontrol et.',
    ],
    screen: ProfileScreen,
  },
  {
    id: 'hizmetler',
    icon: 'scissors',
    title: 'Hizmetler ve fiyatlar',
    sub: 'Ne yaptığını, kaç dakika sürdüğünü yaz.',
    points: [
      'Her hizmetin süresi ve fiyatı ayrı.',
      'Müşteri hizmeti seçer, takvimde o kadar yer ayrılır.',
      'Fiyatı değiştirdiğinde sayfan hemen güncellenir.',
    ],
    screen: ServicesScreen,
  },
  {
    id: 'istatistik',
    icon: 'award',
    title: 'Takvim ve istatistik',
    sub: 'Günün, haftan ve ayın tek ekranda.',
    points: [
      'Bugünün randevuları açılışta karşına çıkar.',
      'Saat blokla, mesaiyi erken bitir, elle randevu ekle.',
      'Ciro, doluluk ve gelmeyen sayısı; en çok yapılan hizmetler.',
    ],
    screen: StatsScreen,
  },
];

export function ManageShowcase() {
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tab = TABS[active];
  const Screen = tab.screen;

  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const dir = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (active + dir + TABS.length) % TABS.length;
    setActive(next);
    tabRefs.current[next]?.focus();
  }

  return (
    <div className="mg">
      <div className="mg-tabs" role="tablist" aria-label="İşletme uygulaması bölümleri" aria-orientation="vertical" onKeyDown={onKey}>
        {TABS.map((t, i) => (
          <button
            key={t.id}
            ref={(el) => {
              tabRefs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`mg-tab-${t.id}`}
            aria-selected={i === active}
            aria-controls="mg-panel"
            tabIndex={i === active ? 0 : -1}
            className={`mg-tab${i === active ? ' on' : ''}`}
            onClick={() => setActive(i)}
          >
            <span className="mg-tab-icon">
              <Icon name={t.icon} size={22} />
            </span>
            <span>
              <span className="mg-tab-title">{t.title}</span>
              <span className="mg-tab-sub">{t.sub}</span>
            </span>
          </button>
        ))}
      </div>

      <div className="mg-panel" id="mg-panel" role="tabpanel" aria-labelledby={`mg-tab-${tab.id}`}>
        {/* Süsler: davet zarfı, aç/kapa düğmesi, onaylı takvim (yalnız görsel) */}
        <span className="mg-deco mg-env" aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
            <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
            <path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
          </svg>
        </span>
        <span className="mg-deco mg-toggle" aria-hidden="true">
          <i />
          <b>×</b>
        </span>
        <span className="mg-deco mg-cal" aria-hidden="true">
          <Icon name="check" size={26} />
        </span>
        <div className="mg-phone" aria-hidden="true">
          <div className="mg-notch" />
          <div className="mg-screen" key={tab.id}>
            <Screen />
          </div>
        </div>
        <ul className="mg-points">
          {tab.points.map((p) => (
            <li key={p}>
              <Icon name="check" size={18} />
              <span>{p}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ---- Telefon içi taslak ekranlar (yalnız görsel) ---- */

function StaffScreen() {
  const rows: [string, string, string, string][] = [
    ['AK', 'Ayşe Kaya', 'Sahip', 'Aktif'],
    ['MD', 'Merve Demir', 'Kuaför', 'Aktif'],
    ['EY', 'Elif Yıldız', 'Cilt bakımı', 'Aktif'],
    ['ZA', 'Zeynep Ak', 'Manikür', 'Davetli'],
  ];
  return (
    <>
      <div className="mg-s-title">Ekip</div>
      {rows.map(([i, n, r, s]) => (
        <div className="mg-row" key={n}>
          <span className="mg-av">{i}</span>
          <span className="mg-grow">
            <b>{n}</b>
            <small>{r}</small>
          </span>
          <span className={`mg-pill${s === 'Davetli' ? ' wait' : ''}`}>{s}</span>
        </div>
      ))}
      <div className="mg-btn">+ Personel davet et</div>
    </>
  );
}

function ProfileScreen() {
  return (
    <>
      <div className="mg-cover" />
      <div className="mg-prof">
        <span className="mg-av big">IG</span>
        <b>Işıltı Güzellik</b>
        <small>Güzellik salonu · Kadın</small>
        <small className="mg-muted">Bağdat Cad. No:210, Kadıköy</small>
      </div>
      <div className="mg-row slim">
        <span className="mg-grow">
          <small>Bugün</small>
          <b>09:00 – 20:00</b>
        </span>
        <span className="mg-pill">Açık</span>
      </div>
      <div className="mg-btn">Randevu al</div>
    </>
  );
}

function ServicesScreen() {
  const rows: [string, string, string][] = [
    ['Saç kesimi', '45 dk', '₺450'],
    ['Fön', '30 dk', '₺250'],
    ['Cilt bakımı', '60 dk', '₺900'],
    ['Manikür', '40 dk', '₺350'],
  ];
  return (
    <>
      <div className="mg-s-title">Hizmetler ve fiyatlar</div>
      {rows.map(([n, d, p]) => (
        <div className="mg-row" key={n}>
          <span className="mg-grow">
            <b>{n}</b>
            <small>{d}</small>
          </span>
          <b className="mg-price">{p}</b>
        </div>
      ))}
      <div className="mg-btn ghost">+ Hizmet ekle</div>
    </>
  );
}

function StatsScreen() {
  const bars = [42, 58, 51, 70, 64, 86];
  return (
    <>
      <div className="mg-s-title">Bu ay</div>
      <div className="mg-tiles">
        <span>
          <small>Ciro</small>
          <b>₺48.600</b>
        </span>
        <span>
          <small>Doluluk</small>
          <b>%78</b>
        </span>
        <span>
          <small>Gelmeyen</small>
          <b>3</b>
        </span>
      </div>
      <div className="mg-s-sub">Aylara göre</div>
      <div className="mg-bars">
        {bars.map((h, i) => (
          <span key={i} style={{ height: `${h}%` }} />
        ))}
      </div>
      <div className="mg-row slim">
        <span className="mg-grow">
          <small>En çok yapılan</small>
          <b>Saç kesimi · 112</b>
        </span>
      </div>
    </>
  );
}
