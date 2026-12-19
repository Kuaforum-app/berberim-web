import './FlowSteps.css';

type Step = {
  num: number;
  title: string;
  text: string;
};

const STEPS: Step[] = [
  {
    num: 1,
    title: 'Müşteri hizmetini seçer',
    text: "QR'ı okutur, işletmenizin sayfası açılır.",
  },
  {
    num: 2,
    title: 'Boş saati seçer',
    text: 'Yalnız sizin müsait olduğunuz saatleri görür.',
  },
  {
    num: 3,
    title: 'İstek telefonunuza düşer',
    text: 'Bildirim gelir; istek İstekler ekranında sizi bekler.',
  },
  {
    num: 4,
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
            <h3>{step.title}</h3>
            <p>{step.text}</p>
          </li>
        ))}
      </ol>
    </>
  );
}
