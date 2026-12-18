import { PhoneShot } from '../components/PhoneShot';
import './FlowSteps.css';

type Step = {
  num: number;
  img: string;
  alt: string;
  title: string;
  text: string;
};

const STEPS: Step[] = [
  {
    num: 1,
    img: '/media/app/musteri-2-hizmet.webp',
    alt: 'Müşterinin randevu penceresinde hizmet seçimi',
    title: 'Müşteri hizmetini seçer',
    text: "QR'ı okutur; uygulama indirmeden işletmenizin sayfası açılır.",
  },
  {
    num: 2,
    img: '/media/app/musteri-4-saat.webp',
    alt: 'Müşterinin gün ve saat seçtiği adım',
    title: 'Boş saati seçer',
    text: 'Yalnız sizin müsait olduğunuz saatleri görür.',
  },
  {
    num: 3,
    img: '/media/app/istekler.webp',
    alt: 'İşletme uygulamasında bekleyen istekler',
    title: 'İstek telefonunuza düşer',
    text: 'Bildirim gelir; istek İstekler ekranında sizi bekler.',
  },
  {
    num: 4,
    img: '/media/app/onay.webp',
    alt: 'İsteği onaylama penceresi',
    title: 'Tek dokunuşla onaylarsınız',
    text: 'Süreyi ve personeli seçip onaylayın; müşteriye haber gider.',
  },
];

export function FlowSteps() {
  return (
    <>
      <p className="lp-eyebrow">Nasıl çalışır</p>
      <h2 className="lp-h2">İstekten randevuya dört adım</h2>
      <ol className="flow-steps">
        {STEPS.map((step) => (
          <li key={step.num} className="flow-step">
            <div className="flow-top">
              <span className="flow-num">{String(step.num).padStart(2, '0')}</span>
              <span className="flow-rule" aria-hidden="true" />
            </div>
            <PhoneShot
              src={step.img}
              alt={step.alt}
              className="shot-flow"
              width={432}
              height={960}
            />
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
    </>
  );
}
