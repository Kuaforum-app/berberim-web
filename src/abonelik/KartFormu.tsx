import { useEffect, useRef, useState } from 'react';
import { sureyi } from './abonelikOrtak';

const SURE_SN = 1800;
const YUKLEME_SN = 10;

export function KartFormu({
  icerik,
  onYenile,
  yenileniyor,
}: {
  icerik: string;
  onYenile: () => void;
  yenileniyor: boolean;
}) {
  const slotRef = useRef<HTMLDivElement>(null);
  const [kalan, setKalan] = useState(SURE_SN);
  const [suresiDoldu, setSuresiDoldu] = useState(false);
  const [yuklenemedi, setYuklenemedi] = useState(false);

  // iyzico betiğini kur, süre ve yükleme denetimlerini başlat
  useEffect(() => {
    const slot = slotRef.current;
    if (!slot) return;

    setSuresiDoldu(false);
    setYuklenemedi(false);
    setKalan(SURE_SN);

    const w = window as { iyziInit?: unknown };
    w.iyziInit = undefined; // iyzico bunu "var" ile kurar: delete hata fırlatır

    const eklenen: HTMLScriptElement[] = [];
    const tpl = document.createElement('template');
    tpl.innerHTML = icerik;
    const kok = tpl.content;

    const formDiv = document.createElement('div');
    formDiv.id = 'iyzipay-checkout-form';
    formDiv.className = 'responsive';
    slot.replaceChildren(formDiv);

    kok.querySelectorAll('script').forEach((eski) => {
      const yeni = document.createElement('script');
      for (const attr of Array.from(eski.attributes)) {
        yeni.setAttribute(attr.name, attr.value);
      }
      yeni.textContent = eski.textContent;
      eklenen.push(yeni);
      document.head.appendChild(yeni);
    });

    // script dışındaki içerik (varsa) slot'a eklenir
    const digerleri = document.createDocumentFragment();
    Array.from(kok.childNodes).forEach((n) => {
      if (n.nodeName !== 'SCRIPT') digerleri.appendChild(n);
    });
    if (digerleri.childNodes.length > 0) slot.appendChild(digerleri);

    const bitis = Date.now() + SURE_SN * 1000;
    const sureTimer = window.setInterval(() => {
      const k = Math.max(0, Math.ceil((bitis - Date.now()) / 1000));
      setKalan(k);
      if (k <= 0) {
        window.clearInterval(sureTimer);
        setSuresiDoldu(true);
      }
    }, 250);

    const yuklemeTimer = window.setTimeout(() => {
      if (formDiv.childElementCount === 0 && formDiv.textContent === '') {
        setYuklenemedi(true);
      }
    }, YUKLEME_SN * 1000);

    return () => {
      window.clearInterval(sureTimer);
      window.clearTimeout(yuklemeTimer);
      w.iyziInit = undefined;
      eklenen.forEach((s) => s.remove());
      slot.replaceChildren();
    };
  }, [icerik]);

  const yenileDugmesi = (
    <div style={{ marginTop: 18 }}>
      <button
        type="button"
        className="ab-btn ab-btn-dark"
        disabled={yenileniyor}
        onClick={onYenile}
      >
        {yenileniyor ? <span className="ab-spinner" aria-hidden="true" /> : null}
        {yenileniyor ? 'Form açılıyor...' : 'Kart formunu yeniden aç'}
      </button>
    </div>
  );

  return (
    <>
      <span className={`ab-timer-pill ab-tnum${suresiDoldu ? ' ab-is-expired' : ''}`}>
        {suresiDoldu ? 'Formun süresi doldu' : `Form süresi: ${sureyi(kalan)}`}
      </span>
      <div className="ab-iyzico-bleed">
        <div
          className="ab-iyzico-slot"
          role="region"
          aria-label="iyzico kart formu alanı"
        >
          {suresiDoldu ? (
            <>
              <p className="ab-iyzico-slot-label">
                iyzico kart formunun 30 dakikalık süresi doldu
              </p>
              <p className="ab-iyzico-slot-sub">
                Devam etmek için yeni kart formu açabilirsiniz.
              </p>
              {yenileDugmesi}
            </>
          ) : yuklenemedi ? (
            <>
              <p className="ab-iyzico-slot-label" role="alert">
                Kart formu yüklenemedi. İnternet bağlantınızı kontrol edip yeniden açın.
              </p>
              {yenileDugmesi}
            </>
          ) : null}
          {/* Hep yerinde durur: "yeniden aç" yeni formu buraya kurar */}
          <div ref={slotRef} hidden={suresiDoldu || yuklenemedi} />
        </div>
      </div>
    </>
  );
}
