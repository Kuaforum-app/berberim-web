import './KurulumKarti.css';

export function KurulumKarti() {
  return (
    <article id="kurulum" className="kk-card" aria-labelledby="kurulum-baslik">
      <div className="kk-top">
        <div className="kk-title-wrap">
          <h3 id="kurulum-baslik" className="kk-title">Kurulumu biz yapıyoruz</h3>
          <span className="kk-badge">İki pakette de dahil</span>
        </div>
        <span className="kk-price">Ücretsiz</span>
      </div>
      <ol className="kk-steps">
        <li><span className="kk-num" aria-hidden="true">01</span>Hizmet ve fotoğrafları WhatsApp'tan gönderin</li>
        <li><span className="kk-num" aria-hidden="true">02</span>Sayfanızı hazırlayalım</li>
        <li><span className="kk-num" aria-hidden="true">03</span>QR'ınızı asın, paylaşın</li>
      </ol>
    </article>
  );
}
