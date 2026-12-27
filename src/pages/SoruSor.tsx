import { Icon } from '../components/Icon';
import { SORU_HREF } from '../core/cta';
import './SoruSor.css';

export function GuvenSatiri() {
  return (
    <ul className="gv-satir">
      <li>
        <Icon name="check" size={16} />
        <span>Kredi kartı gerekmez</span>
      </li>
      <li>
        <Icon name="check" size={16} />
        <span>Kurulumu biz yapıyoruz</span>
      </li>
      <li>
        <Icon name="check" size={16} />
        <span>Aylıkta taahhüt yok</span>
      </li>
    </ul>
  );
}

export function SoruSor({ metin, yer }: { metin: string; yer: string }) {
  return (
    <div className="soru-sor">
      <p>{metin}</p>
      <a className="soru-sor-dugme" href={SORU_HREF} target="_blank" rel="noopener" data-cta={yer}>
        WhatsApp'tan yazın
      </a>
    </div>
  );
}
