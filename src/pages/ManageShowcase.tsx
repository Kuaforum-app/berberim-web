import { useRef, useState } from 'react';
import type { KeyboardEvent, ReactElement } from 'react';
import { Icon } from '../components/Icon';
import type { IconName } from '../components/Icon';

/**
 * Ana sayfa "İşletmeni tek yerden yönet": işletme uygulamasının beş bölümü sekmelerle.
 * Sağdaki telefon çizimi gerçek ekran görüntüsü değil, uygulamadaki ekranların sade bir taslağı
 * (resim yüklemez, mobil veriyi yormaz). Metinler uygulamadaki gerçek özelliklerden alınmıştır.
 */
type Tab = { id: string; icon: IconName; title: string; sub: string; points: string[]; screen: () => ReactElement };

const TABS: Tab[] = [
  {
    id: 'randevu',
    icon: 'calendar',
    title: 'Randevu yönetimi',
    sub: 'Gelen isteği tek dokunuşla onaylayın.',
    points: [
      'Yeni istek bildirimle gelir; onaylayın, reddedin ya da başka saat önerin.',
      'Süreyi onaylarken siz belirlersiniz, takvim ona göre dolar.',
      'Kapıdan gelen müşteriyi isim yazmadan iki dokunuşla eklersiniz.',
      "Onay mesajını WhatsApp'tan tek dokunuşla gönderirsiniz.",
    ],
    screen: RequestsScreen,
  },
  {
    id: 'personel',
    icon: 'users',
    title: 'Personel yönetimi',
    sub: 'Ekibinizi davet edin, herkes kendi takvimini görsün.',
    points: [
      'Davet kodu ya da linkle personel telefonundan katılır.',
      'Telefonu olmayan çalışanı elle eklersiniz.',
      'Her personel yalnız kendi randevularını görür.',
      'Ayrılan çalışanı pasife alırsınız, şifresini sıfırlarsınız.',
    ],
    screen: StaffScreen,
  },
  {
    id: 'profil',
    icon: 'user',
    title: 'İşletme profili',
    sub: 'Müşterinin gördüğü sayfa, sizin elinizde.',
    points: [
      'Profil ve kapak fotoğrafı, hakkında yazısı, Instagram.',
      'Adres ve haritada konum; müşteri yol tarifi alır.',
      'Çalışma saatleri; kapalı saate randevu düşmez.',
      'QR kodunuz ve linkiniz hazır, “Müşteri gözüyle gör” ile kontrol edin.',
    ],
    screen: ProfileScreen,
  },
  {
    id: 'hizmetler',
    icon: 'scissors',
    title: 'Hizmetler ve fiyatlar',
    sub: 'Ne yaptığınızı, kaç dakika sürdüğünü yazın.',
    points: [
      'Her hizmetin süresi ve fiyatı ayrı.',
      'Müşteri hizmeti seçer, takvimde o kadar yer ayrılır.',
      'Fiyatı değiştirdiğinizde sayfanız hemen güncellenir.',
    ],
    screen: ServicesScreen,
  },
  {
    id: 'istatistik',
    icon: 'award',
    title: 'Takvim ve istatistik',
    sub: 'Gününüz, haftanız ve ayınız tek ekranda.',
    points: [
      'Bugünün randevuları açılışta karşınıza çıkar.',
      'Saat bloklayın, mesaiyi erken bitirin; boş saatleriniz hep doğru görünür.',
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
        {/* Süsler (yalnız Personel sekmesinde): davet zarfı, aç/kapa düğmesi, onaylı takvim */}
        {tab.id === 'personel' && (
          <>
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
          </>
        )}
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

function RequestsScreen() {
  return (
    <>
      <div className="mg-s-title">
        Randevu istekleri <span className="mg-new">2 yeni</span>
      </div>
      <div className="mg-req">
        <div className="mg-req-top">
          <span className="mg-av">EK</span>
          <span className="mg-grow">
            <b>Elif K.</b>
            <small>Fön · Yarın 10:00</small>
          </span>
        </div>
        <div className="mg-chips">
          <span>30 dk</span>
          <span className="on">45 dk</span>
          <span>60 dk</span>
        </div>
        <div className="mg-acts">
          <span className="no">Reddet</span>
          <span className="alt">Başka saat</span>
          <span className="yes">Onayla</span>
        </div>
      </div>
      <div className="mg-row">
        <span className="mg-av">AY</span>
        <span className="mg-grow">
          <b>Ali Y.</b>
          <small>Saç kesimi · Bugün 14:30</small>
        </span>
        <span className="mg-pill wait">Bekliyor</span>
      </div>
      <div className="mg-row">
        <span className="mg-av">MD</span>
        <span className="mg-grow">
          <b>Merve D.</b>
          <small>Manikür · Bugün 16:00</small>
        </span>
        <span className="mg-pill">Onaylı</span>
      </div>
      <div className="mg-btn ghost">+ Elle randevu ekle</div>
    </>
  );
}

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
  // Müşterinin QR'ı okutunca gördüğü işletme sayfasının küçük hâli (/b/... sayfasıyla aynı düzen)
  return (
    <>
      <div className="mg-cover" />
      <div className="mg-prof">
        <span className="mg-av big">
          <img src="/media/tur-kuafor.jpg" alt="" loading="lazy" />
        </span>
        <b>Işıltı Güzellik</b>
        <small>Güzellik salonu · Kadın</small>
        <small className="mg-addr">
          <Icon name="compass" size={10} /> Bağdat Cad. No:210, Kadıköy
        </small>
        <span className="mg-hours">
          <i>
            <Icon name="clock" size={10} /> 09:00 – 20:00
          </i>
          <i>Pazar kapalı</i>
        </span>
      </div>
      <div className="mg-acts4">
        <span><Icon name="phone" size={14} />Ara</span>
        <span><Icon name="navigation" size={14} />Yol tarifi</span>
        <span><Icon name="instagram" size={14} />Instagram</span>
        <span><Icon name="share" size={14} />Paylaş</span>
      </div>
      <p className="mg-bio">Cilt bakımı, manikür ve fön; hijyene önem veren sakin bir salon.</p>
      <div className="mg-s-sub">Çalışmalarımız</div>
      <div className="mg-works">
        <img src="/media/tur-guzellik.jpg" alt="" loading="lazy" />
        <img src="/media/tur-kuafor.jpg" alt="" loading="lazy" />
      </div>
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
