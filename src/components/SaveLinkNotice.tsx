/** Yeni randevudan sonra: bağlantıyı WhatsApp'ta kendine göndermeyi önerir (cihaz değişirse randevu bulunsun). */
import { Icon } from './Icon';

export function SaveLinkNotice({ url }: { url: string }) {
  const waHref = 'https://wa.me/?text=' + encodeURIComponent('HadiBakıma randevu bağlantım: ' + url);

  return (
    <div className="appt-save-bar" role="note">
      <div className="appt-save-text">
        <Icon name="info" size={16} />
        <span>
          <strong>Bu bağlantıyı saklayın</strong> — cihaz değiştirirseniz randevunuzu bu bağlantıyla bulursunuz.
        </span>
      </div>
      <a
        className="appt-save-btn"
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Icon name="share" size={15} /> WhatsApp’tan gönder
      </a>
    </div>
  );
}
