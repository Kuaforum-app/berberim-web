import { Link } from 'react-router-dom';

/** Her sayfanın altında: yasal metin bağlantıları. */
export function Footer() {
  return (
    <footer className="site-footer">
      <div className="container">
        <Link to="/hakkimizda">Hakkımızda</Link>
        <span aria-hidden="true">·</span>
        <Link to="/#iletisim">İletişim</Link>
        <span aria-hidden="true">·</span>
        <Link to="/gizlilik">Gizlilik ve KVKK</Link>
        <span aria-hidden="true">·</span>
        <Link to="/kullanim-kosullari">Kullanım koşulları</Link>
        <span aria-hidden="true">·</span>
        <span>© {new Date().getFullYear()} HadiBakıma</span>
      </div>
    </footer>
  );
}
