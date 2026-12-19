import { useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { PhoneShot } from '../components/PhoneShot';
import './LandingTour.css';

/**
 * Satış sayfası "Uygulama turu": uygulamanın altı ekranı gerçek ekran görüntüleriyle.
 *
 * Sekmeler erişilebilir bir tablist'tir (role=tab / aria-selected, ok tuşları, Home-End);
 * seçilen sekmeye göre telefondaki görüntü ve yandaki başlık + metin değişir.
 * Görüntüler lazy yüklenir; çizim yerine gerçek uygulama ekranları kullanılır.
 */
type Tab = { id: string; label: string; img: string; alt: string; title: string; text: string };

const TABS: Tab[] = [
  {
    id: 'bugun',
    label: 'Bugün',
    img: '/media/app/bugun.webp',
    alt: 'Uygulamanın Bugün ekranı: sıradaki müşteri, günün randevuları ve boş saatler',
    title: 'Gününüz bir bakışta',
    text: 'Şu anki müşteri, günün akışı, kazancınız. Tek dokunuşla arayın, bitince tamamlayın; ekipte herkesin gününe ayrı ayrı bakın.',
  },
  {
    id: 'istekler',
    label: 'İstekler',
    img: '/media/app/istekler.webp',
    alt: 'İstekler ekranı: bekleyen randevu istekleri, süre seçimi ve onay düğmeleri',
    title: 'Gelen istekler tek listede',
    text: 'Her istekte süreyi seçin, onaylayın ya da uygun değil deyin. Müşteriyi tek dokunuşla arayın.',
  },
  {
    id: 'takvim',
    label: 'Takvim',
    img: '/media/app/takvim.webp',
    alt: 'Takvim ekranı: gün seçici ve saat saat personel takvimi',
    title: 'Haftanız gün gün',
    text: 'Her personelin günü saat saat. Boş aralığa dokunun, randevuyu yazın.',
  },
  {
    id: 'mola',
    label: 'Mola ve mesai',
    img: '/media/app/mola.webp',
    alt: 'Mola ekle ekranı: kimin için, hangi gün ve hangi saatlerin kapatılacağı seçilir',
    title: 'Mola ve mesai sizin elinizde',
    text: 'Öğle arası, namaz, erken kapanış. Kapattığınız saate kimse randevu alamaz.',
  },
  {
    id: 'ekip',
    label: 'Ekip',
    img: '/media/app/ekip.webp',
    alt: 'Çalışanlar ekranı: işletme sahibi ve personel listesi, davet düğmesi',
    title: 'Ekibinizi davet edin',
    text: 'Personel kendi telefonundan kendi randevularını görür; siz herkesin gününü ayrı ayrı izlersiniz.',
  },
  {
    id: 'istatistik',
    label: 'İstatistik',
    img: '/media/app/istatistik.webp',
    alt: 'İstatistik ekranı: aylık ciro, doluluk oranı ve gelmeyen müşteri sayısı',
    title: 'Ne kazandığınızı bilin',
    text: 'Aylık ciro, en yoğun gün, gelmeyen müşteriler. Tahmin değil, rakam.',
  },
];

export function ManageShowcase({ head }: { head?: ReactNode }) {
  const [active, setActive] = useState(0);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const tab = TABS[active];

  function select(i: number) {
    setActive(i);
    tabRefs.current[i]?.focus();
  }

  // Yatay sekme çubuğu: sağ/sol ok, Home ve End. Seçim yapılınca odak da sekmeye taşınır.
  function onKey(e: KeyboardEvent<HTMLDivElement>) {
    const last = TABS.length - 1;
    let next: number | null = null;
    if (e.key === 'ArrowRight') next = active === last ? 0 : active + 1;
    else if (e.key === 'ArrowLeft') next = active === 0 ? last : active - 1;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = last;
    if (next === null) return;
    e.preventDefault();
    select(next);
  }

  return (
    <div className="tour tour-layout">
      <div className="tour-stage">
        <PhoneShot key={tab.id} src={tab.img} alt={tab.alt} className="shot-tour" />
      </div>

      <div className="tour-side">
        {head ? <div className="tour-head">{head}</div> : null}

        <div className="tour-tabs" role="tablist" aria-label="Uygulama ekranları" onKeyDown={onKey}>
          {TABS.map((t, i) => (
            <button
              key={t.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`tour-tab-${t.id}`}
              aria-selected={i === active}
              aria-controls="tour-panel"
              tabIndex={i === active ? 0 : -1}
              className="tour-tab"
              onClick={() => setActive(i)}
            >
              <span className="tour-tab-label">{t.label}</span>
            </button>
          ))}
        </div>

        <div className="tour-text" id="tour-panel" role="tabpanel" aria-labelledby={`tour-tab-${tab.id}`} tabIndex={0}>
          <h3>{tab.title}</h3>
          <p>{tab.text}</p>
        </div>
      </div>
    </div>
  );
}
