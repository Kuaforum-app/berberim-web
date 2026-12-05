import { Link } from 'react-router-dom';

import { EmptyState } from '../components/ui';
import { useSeo } from '../core/seo';
import { Icon } from '../components/Icon';

/** Bilinmeyen adresler için özel 404 sayfası. */
export function NotFoundPage() {
  useSeo({ title: 'Sayfa bulunamadı · HadiBakıma', noindex: true });
  return (
    <div className="container narrow page">
      <EmptyState icon={<Icon name="compass" size={40} />} title="Sayfa bulunamadı" subtitle="Aradığınız sayfa taşınmış ya da hiç var olmamış olabilir. Link doğru mu, bir kontrol edin." />
      <div className="stack" style={{ marginTop: 16 }}>
        <Link to="/" className="btn btn-primary btn-block">
          Ana sayfaya dönün
        </Link>
        <Link to="/randevularim" className="btn btn-secondary btn-block">
          Randevularımı görüntüleyin
        </Link>
      </div>
    </div>
  );
}
