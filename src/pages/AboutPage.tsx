import { useEffect } from 'react';
import { Link } from 'react-router-dom';

import { IpekArkaPlan } from '../components/IpekArkaPlan';
import { CTA_HREF, CTA_TEXT } from '../core/cta';
import { legal } from '../core/legal';
import { useSeo } from '../core/seo';

import './AboutPage.css';

export function AboutPage() {
  useSeo({
    title: 'Hakkımızda · HadiBakıma',
    description:
      'HadiBakıma; kuaför, güzellik salonu, masaj, spa ve nail art işletmeleri için online randevu uygulaması. Müşteri uygulama indirmeden randevu ister, işletme randevu, personel ve profilini tek uygulamadan yönetir.',
    path: '/hakkimizda',
  });
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="ab-page">
      <IpekArkaPlan />
      <div className="ab-in">
        <section className="ab-hero">
          <span className="ab-badge">HadiBakıma hakkında</span>
          <h1 className="ab-title">Randevu işletmenin değil, sistemin işi</h1>
          <p className="ab-lead">
            Kuaför, güzellik salonu, masaj, spa ve nail art için iki taraflı bir sistem: müşteri hiçbir şey indirmeden
            randevu ister, işletme tek uygulamadan yönetir.
          </p>
        </section>

        <section className="ab-story-card">
          <h2>Neden yaptık?</h2>
          <p>
            Randevu çoğu işletmede hâlâ telefonla, mesajla ya da deftere yazılarak alınıyor. Personel müşteriyle
            ilgilenirken telefona bakamıyor, arayan müşteri cevap gelene kadar bekliyor. Mesajlar karışıyor, saatler
            çakışıyor, gelmeyen müşterinin boş bıraktığı saat kimsenin işine yaramıyor.
          </p>
          <p>
            Piyasadaki randevu uygulamalarının çoğu ise sorunu müşteriye yüklüyor: önce uygulamayı indirin, hesap açın,
            şifre belirleyin. Bir saç kesimi için bunu yapan az kişi var. HadiBakıma bu iki işi birbirinden ayırır —
            müşteri uygun saati kendisi seçer, işletme eli boşaldığında tek dokunuşla onaylar.
          </p>
        </section>

        <section className="ab-dual">
          <div className="ab-dual-card">
            <h3>Müşteri tarafı</h3>
            <ul>
              <li>
                QR kodu okutur, işletmenin paylaştığı linke dokunur ya da <Link to="/ara">Randevu alın</Link> bölümünden
                işletmeleri bulur.
              </li>
              <li>Hizmetleri, fiyatları, çalışma saatlerini ve adresi görür.</li>
              <li>Hesap açmadan, şifre belirlemeden 30 saniyede randevu ister.</li>
              <li>
                Durumu aynı linkten takip eder; geçmiş randevuları <Link to="/randevularim">Randevularım</Link>{' '}
                sayfasında görür.
              </li>
            </ul>
          </div>
          <div className="ab-dual-card">
            <h3>İşletme tarafı</h3>
            <ul>
              <li>Bugün akışı, takvim ve tek dokunuşla WhatsApp hatırlatma.</li>
              <li>Müşteri kayıtları ve müşteri analizi.</li>
              <li>Sesle randevu (Pro).</li>
              <li>Personel davet ve yetki yönetimi.</li>
              <li>Vitrin, QR ve tüm paketlerde dahil ücretsiz kurulum desteği.</li>
            </ul>
          </div>
        </section>

        <section className="ab-pillars">
          <div className="ab-pillar">
            <h4>Sadelik</h4>
            <p>Eğitim gerekmez; adisyon, stok, kasa kalabalığı yok. Her ekran tek bir işi yapar.</p>
          </div>
          <div className="ab-pillar">
            <h4>Müşterinin zamanı</h4>
            <p>Uygulama indirme, hesap açma, şifre belirleme yok. Randevu 30 saniyede alınır.</p>
          </div>
          <div className="ab-pillar">
            <h4>Veri güvenliği</h4>
            <p>
              Müşteri bilgileri yalnız randevu için kullanılır, üçüncü kişilere satılmaz.{' '}
              <Link to="/gizlilik">Gizlilik metni</Link>.
            </p>
          </div>
          <div className="ab-pillar">
            <h4>Aylıkta taahhüt yok</h4>
            <p>1 ay ücretsiz deneyin; etkisi ancak bir ayda tam görülür. Beğenmezseniz istediğiniz zaman bırakın.</p>
          </div>
        </section>

        <section className="ab-closing">
          <div className="ab-closing-btns">
            <a className="ab-btn ab-btn-primary" href={CTA_HREF} target="_blank" rel="noopener">
              {CTA_TEXT}
            </a>
            <Link className="ab-btn ab-btn-secondary" to="/ara">
              Müşteri gibi deneyin
            </Link>
          </div>
          <p className="ab-company">
            HadiBakıma, <strong>{legal.company}</strong> tarafından geliştirilir ve işletilir. Soru, öneri ve iş birliği
            için: <a href={`mailto:${legal.email}`}>{legal.email}</a>
          </p>
        </section>
      </div>
    </div>
  );
}
