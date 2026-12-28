import { useEffect } from 'react';
import { Link } from 'react-router-dom';

import { CTA_HREF, CTA_TEXT } from '../core/cta';
import { legal } from '../core/legal';
import { useSeo } from '../core/seo';

/** /hakkimizda: ürünün neden ve nasıl yapıldığı, kime ne sunduğu, kimin işlettiği. Sayı ve yorum uydurulmaz. */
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
    <div className="container narrow page legal about">
      <h1 className="page-title">Hakkımızda</h1>
      <p className="about-lead">
        HadiBakıma, kişisel bakım işletmeleri için yapılmış bir online randevu uygulamasıdır: kuaför, güzellik salonu,
        masaj, spa ve nail art. İki tarafı var. Müşteri, işletmenin sayfasından hiçbir şey indirmeden randevu ister. İşletme sahibi ve
        personeli de randevuları, ekibi, hizmetleri ve işletme profilini telefonlarındaki HadiBakıma uygulamasından yönetir.
      </p>

      <h2>Neden yaptık?</h2>
      <p>
        Randevu çoğu işletmede hâlâ telefonla, mesajla ya da deftere yazılarak alınıyor. Personel müşteriyle ilgilenirken
        telefona bakamıyor, arayan müşteri de cevap gelene kadar bekliyor. Mesajlar karışıyor, saatler çakışıyor, gelmeyen
        müşterinin boş bıraktığı saat kimsenin işine yaramıyor.
      </p>
      <p>
        Piyasadaki randevu uygulamalarının çoğu ise sorunu müşteriye yüklüyor: önce uygulamayı indirin, hesap açın, şifre
        belirleyin, telefonunuzu doğrulayın. Bir saç kesimi için bunu yapan az kişi var; çoğu yine telefonu eline alıp arıyor.
      </p>
      <p>
        HadiBakıma bu iki işi birbirinden ayırır. Müşteri uygun saati kendisi seçer, işletme eli boşaldığında isteği tek
        dokunuşla onaylar. Kimse kimseyi beklemez, kimse fazladan uygulama indirmez.
      </p>

      <h2>Müşteri için nasıl çalışır?</h2>
      <ol>
        <li>
          İşletmedeki QR kodu okutur, işletmenin paylaştığı linke dokunur ya da sitemizdeki{' '}
          <Link to="/ara">Randevu alın</Link> bölümünden türü (kuaför, güzellik salonu, masaj ve spa, nail art) seçip anlaşmalı işletmeleri
          bulur.
        </li>
        <li>İşletmenin sayfasında hizmetleri, fiyatları, çalışma saatlerini, fotoğraflarını ve adresini görür.</li>
        <li>Hizmeti ve saati seçer, adını ve telefonunu yazar. Hesap açmaz, şifre belirlemez; hepsi yarım dakika sürer.</li>
        <li>
          Randevusunun durumunu (bekliyor, onaylandı, reddedildi) aynı linkten takip eder. Gerekirse isteğini ya da
          randevusunu oradan iptal eder; saat başkalarına açılır.
        </li>
      </ol>
      <p>
        Daha önce aldığı randevular aynı cihazda <Link to="/randevularim">Randevularım</Link> sayfasında durur. Kadın, erkek
        ya da “belirtmek istemiyorum” seçimine göre ona hizmet veren işletmeler listelenir.
      </p>

      <h2>İşletme için neler var?</h2>
      <h3>Randevu ve takvim</h3>
      <ul>
        <li>Gelen randevu istekleri uygulamaya düşer; onaylarken hizmetin süresini siz belirlersiniz, takvim gerçeği yansıtır.</li>
        <li>Bugünün randevuları açılışta karşınıza çıkar. Takvimde günü kendiniz ya da bütün ekip için görürsünüz; randevuyu başka saate taşırsınız, “tamamlandı” ya da “gelmedi” diye işaretlersiniz.</li>
        <li>Telefonla ya da kapıdan gelen müşteriyi elle eklersiniz; mola, toplantı gibi saatleri bloklarsınız, mesaiyi erken bitirebilirsiniz.</li>
        <li>Onay mesajını tek dokunuşla WhatsApp’tan müşteriye gönderirsiniz.</li>
        <li>Randevuyu söyleyerek yazdırırsınız: “Yarın saat 3’te Ahmet Yılmaz, saç sakal” dersiniz, form kendiliğinden dolar (Pro).</li>
      </ul>
      <h3>Personel yönetimi</h3>
      <ul>
        <li>Personelinizi davet kodu ya da linkle eklersiniz; herkes kendi telefonundan katılır.</li>
        <li>Telefonu olmayan personeli elle eklersiniz; ayrılan personeli pasife alırsınız, gerekirse şifresini sıfırlarsınız.</li>
        <li>Her personel yalnız kendi randevularını görür; işletme sahibi bütün ekibi.</li>
      </ul>
      <h3>İşletme profili ve hizmetler</h3>
      <ul>
        <li>Profil ve kapak fotoğrafı, çalışmalarınızdan fotoğraf ve video, hakkında yazısı, Instagram bağlantısı.</li>
        <li>Adres ve haritada konum; müşteri yol tarifini buradan alır.</li>
        <li>Çalışma saatleri; kapalı saatlere randevu isteği gelmez.</li>
        <li>Hizmetler, süreleri ve fiyatları; değiştirdiğiniz an sayfanız güncellenir.</li>
        <li>“Saç + sakal” gibi paketler kurarsınız; müşteri paketi seçince ne kadar kâr ettiğini görür.</li>
        <li>İşletme türü ve kime hizmet verdiğiniz (kadın, erkek ya da ikisi); müşteri sizi doğru listede bulur.</li>
        <li>QR kodunuz ve linkiniz hazır; “Müşteri gözüyle gör” ile sayfanın nasıl göründüğünü kontrol edersiniz.</li>
      </ul>
      <h3>İstatistik</h3>
      <ul>
        <li>Ciro, doluluk, tamamlanan ve gelmeyen randevu sayıları.</li>
        <li>En çok yapılan hizmetler, aylara ve personele göre dağılım.</li>
      </ul>

      <h2>Bilerek eklemediklerimiz</h2>
      <p>
        Adisyon, stok, kasa ve prim hesabı yok. Bunlar başka araçların işi ve uygulamayı ağırlaştırıyor. HadiBakıma tek bir
        işi iyi yapmak için var: randevu. Kullanmak için eğitim gerekmesin, ilk randevu ilk gün alınsın istedik.
      </p>

      <h2>Neye önem veriyoruz?</h2>
      <ul>
        <li>
          <strong>Sadelik.</strong> Her ekran tek bir işi yapar; personelin öğrenmesi birkaç dakika sürer.
        </li>
        <li>
          <strong>Müşterinin zamanı.</strong> Randevu almak için bir uygulama daha indirmek zorunda kalmasın.
        </li>
        <li>
          <strong>Verinin güvenliği.</strong> Müşteri bilgileri yalnız randevu için kullanılır, üçüncü kişilere satılmaz.
          Ayrıntılar <Link to="/gizlilik">gizlilik ve aydınlatma metninde</Link>.
        </li>
        <li>
          <strong>Aylık ödemede taahhüt yok.</strong> 1 ay ücretsiz deneyin; etkisi ancak bir ayda tam görülür. Beğenmezseniz istediğiniz zaman bırakın. Deneme bitince
          sayfanız açık kalır, eski randevularınızı görmeye devam edersiniz.
        </li>
      </ul>

      <h2>Nasıl başlarım?</h2>
      <p>
        HadiBakıma işletme uygulamasını indirin, işletmenizi birkaç adımda kurun: adınız, türünüz, çalışma saatleriniz ve hizmetleriniz.
        Ardından QR kodunuzu tezgâha koyun ya da linkinizi Instagram profilinize ekleyin. İlk randevu isteği aynı gün gelebilir.
      </p>
      <p className="about-cta">
        <a className="btn btn-primary" href={CTA_HREF} target="_blank" rel="noopener">
          {CTA_TEXT}
        </a>
        <Link className="btn btn-secondary" to="/ara">
          Müşteri gibi deneyin
        </Link>
      </p>

      <h2>Biz kimiz?</h2>
      <p>
        HadiBakıma, <strong>{legal.company}</strong> tarafından geliştirilir ve işletilir. Soru, öneri ve iş birliği için:{' '}
        <a href={`mailto:${legal.email}`}>{legal.email}</a>
      </p>
      <p>
        Bir işletmeniz varsa ve fikrinizi söylemek isterseniz yazın; HadiBakıma'yı işletmelerden gelen geri bildirimle
        geliştiriyoruz.
      </p>
    </div>
  );
}
