import { useEffect } from 'react';
import { Link } from 'react-router-dom';

import { legal } from '../core/legal';
import { useSeo } from '../core/seo';

/** /hakkimizda: ürünün neden ve nasıl yapıldığı, kimin işlettiği. Sayı ve yorum uydurulmaz. */
export function AboutPage() {
  useSeo({
    title: 'Hakkımızda · HadiBakıma',
    description: 'HadiBakıma, kişisel bakım işletmelerinin randevusunu sadeleştirmek için yapıldı. Müşteri uygulama indirmeden randevu ister, işletme telefonundan onaylar.',
    path: '/hakkimizda',
  });
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  return (
    <div className="container narrow page legal">
      <h1 className="page-title">Hakkımızda</h1>
      <p>
        HadiBakıma, kişisel bakım işletmelerinin randevusunu sadeleştirmek için yapıldı: kuaför, güzellik salonu,
        tırnak stüdyosu, masaj ve spa. Randevuyla çalışan her işletme için.
      </p>

      <h2>Neden yaptık?</h2>
      <p>
        Randevu çoğu işletmede hâlâ telefonla, mesajla ya da deftere yazılarak alınıyor. Personel müşteriyle ilgilenirken
        telefona bakamıyor, arayan müşteri de cevap gelene kadar bekliyor. Mesajlar karışıyor, saatler çakışıyor.
      </p>
      <p>
        HadiBakıma bu ikisini ayırır. Müşteri uygun saati kendisi seçer, işletme eli boşaldığında isteği tek dokunuşla
        onaylar. Kimse kimseyi beklemez.
      </p>

      <h2>Nasıl çalışır?</h2>
      <ul>
        <li>Müşteri işletmedeki QR kodu okutur ya da işletmenin linkine dokunur. Uygulama indirmez, hesap açmaz, şifre hatırlamaz.</li>
        <li>Hizmeti ve saati seçer, adını ve telefonunu yazar. Hepsi yarım dakika sürer.</li>
        <li>İşletme isteği telefonundaki HadiBakıma uygulamasında görür, onaylar ya da reddeder.</li>
        <li>Müşteri randevusunun durumunu aynı linkten takip eder.</li>
      </ul>

      <h2>Neye önem veriyoruz?</h2>
      <ul>
        <li><strong>Sadelik.</strong> Kullanmak için eğitim gerekmesin; ilk randevu ilk gün alınsın.</li>
        <li><strong>Müşterinin zamanı.</strong> Randevu almak için bir uygulama daha indirmek zorunda kalmasın.</li>
        <li><strong>Verinin güvenliği.</strong> Müşteri bilgileri yalnız randevu için kullanılır. Ayrıntılar <Link to="/gizlilik">gizlilik ve aydınlatma metninde</Link>.</li>
        <li><strong>Taahhüt yok.</strong> Ücretsiz deneyin; beğenmezseniz istediğiniz zaman bırakın.</li>
      </ul>

      <h2>Biz kimiz?</h2>
      <p>
        HadiBakıma, <strong>{legal.company}</strong> tarafından geliştirilir ve işletilir. Soru, öneri ve iş birliği için:{' '}
        <a href={`mailto:${legal.email}`}>{legal.email}</a>
      </p>
      <p>Bir işletmeniz varsa ve fikrinizi söylemek isterseniz yazın; HadiBakıma'yı işletmelerden gelen geri bildirimle geliştiriyoruz.</p>
    </div>
  );
}
