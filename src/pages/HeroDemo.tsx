import './HeroDemo.css';

/** Masaüstü Hero sağındaki telefon sahnesi: işletme uygulamasının Bugün ekranı. */
export function HeroDemo() {
  return (
    <div className="lp-stage-cluster">
      <div className="lp-phone-unit" aria-label="HadiBakıma işletme uygulaması Bugün ekranı">
        <div className="lp-phone-frame">
          <div className="lp-phone-screen">
            <img
              className="lp-phone-still"
              src="/media/app/bugun.webp"
              alt="HadiBakıma Bugün ekranı: günün randevuları ve sıradaki müşteri"
              width={432}
              height={960}
              loading="eager"
              decoding="async"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
