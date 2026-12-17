/** Yeni randevudan sonra: bağlantıyı WhatsApp'ta kendine göndermeyi önerir (cihaz değişirse randevu bulunsun). */
import { Icon } from './Icon';

export function SaveLinkNotice({ url }: { url: string }) {
  const waHref = 'https://wa.me/?text=' + encodeURIComponent('HadiBakıma randevu bağlantım: ' + url);

  return (
    <div className="notice notice-soft" role="note">
      <Icon name="info" size={16} />
      <div style={{ flex: '1 1 0', minWidth: 0 }}>
        <strong>Bu bağlantıyı saklayın</strong>
        <p className="small" style={{ margin: '4px 0 0' }}>
          Randevunuz yalnız bu cihazda kayıtlı. Telefonunuzu ya da tarayıcınızı değiştirirseniz randevunuzu bu bağlantıyla bulursunuz.
        </p>
      </div>
      <a
        className="btn btn-secondary btn-block"
        href={waHref}
        target="_blank"
        rel="noopener noreferrer"
      >
        <Icon name="share" size={18} /> WhatsApp’ta kendinize gönderin
      </a>
    </div>
  );
}
