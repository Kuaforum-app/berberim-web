import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';

import { EmptyState, PageSpinner } from '../components/ui';
import { errorMessage, mediaUrl, request } from '../core/api';
import { useSeo } from '../core/seo';
import { Icon } from '../components/Icon';

interface InvitePreview {
  code: string;
  businessName: string;
  businessAvatarUrl: string | null;
  fullName: string | null;
}

const display = (c: string) => (c.length === 6 ? `${c.slice(0, 3)}-${c.slice(3)}` : c);

/**
 * Sahibin paylaştığı davet linki (/davet/K7M-42P). Personel telefonunda açar:
 * uygulama yüklüyse "Uygulamada aç", değilse kodu görüp uygulamada elle girer.
 */
export function InvitePage() {
  useSeo({ title: 'Ekibe davet · HadiBakıma', noindex: true });
  const { code = '' } = useParams();
  const [invite, setInvite] = useState<InvitePreview | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Bu sayfa arama motorlarında görünmesin
    const meta = document.createElement('meta');
    meta.name = 'robots';
    meta.content = 'noindex';
    document.head.appendChild(meta);
    return () => meta.remove();
  }, []);

  useEffect(() => {
    let alive = true;
    request<InvitePreview>('GET', `/api/auth/invites/${encodeURIComponent(code)}`)
      .then((p) => alive && setInvite(p))
      .catch((e) => alive && setError(errorMessage(e)));
    return () => {
      alive = false;
    };
  }, [code]);

  if (error) {
    return (
      <div className="container narrow page">
        <EmptyState icon={<Icon name="ticket" size={40} />} title="Davet geçersiz" subtitle={error} />
      </div>
    );
  }
  if (!invite) return <PageSpinner />;

  const shown = display(invite.code);
  const logo = mediaUrl(invite.businessAvatarUrl);

  return (
    <div className="container narrow page invite-page">
      <div className="invite-card">
        {logo ? <img className="invite-logo" src={logo} alt="" /> : <div className="invite-logo invite-logo-empty"><Icon name="scissors" size={28} /></div>}
        <p className="muted" style={{ margin: 0 }}>
          {invite.fullName ? `${invite.fullName.split(' ')[0]}, sizi` : 'Sizi'} ekibine davet ediyor
        </p>
        <h1 className="invite-title">{invite.businessName}</h1>

        <div className="invite-code" aria-label="Davet kodu">
          {shown}
        </div>
        <a className="btn btn-primary btn-block btn-lg" href={`hadibakima://davet/${shown}`}>
          HadiBakıma uygulamasında açın
        </a>

        <ol className="invite-steps">
          <li>HadiBakıma uygulamasını telefonunuza yükleyin ve açın.</li>
          <li>
            Giriş ekranında <strong>“Davet koduyla katıl”</strong>a dokunun.
          </li>
          <li>
            Kodu girin: <strong>{shown}</strong>, sonra kendi adınızı, e-postanızı ve şifrenizi yazın.
          </li>
        </ol>
        <p className="small muted" style={{ margin: 0 }}>
          Kod tek kullanımlık ve 7 gün geçerli. Hesabın doğrudan {invite.businessName} ekibine bağlanır.
        </p>
      </div>
    </div>
  );
}
