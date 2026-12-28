import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

import { hostedInTurkey, legal, legalIsDraft } from '../core/legal';
import { useSeo } from '../core/seo';

/**
 * Yasal metinler. TASLAKTIR: yayına almadan önce bir avukata/KVKK danışmanına kontrol ettirin.
 *  /gizlilik            Gizlilik politikası + müşteriler için KVKK aydınlatma metni (#aydinlatma)
 *  /kullanim-kosullari  İşletmeler için kullanım koşulları
 * Satış sayfaları SalesTermsPages.tsx'te.
 */

export function LegalLayout({ title, children }: { title: string; children: ReactNode }) {
  const { hash } = useLocation();
  useSeo({ title: `${title} · HadiBakıma`, description: `${title}: HadiBakıma online randevu hizmeti.` });
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
    else window.scrollTo(0, 0);
  }, [title, hash]);
  return (
    <div className="container narrow page legal">
      {legalIsDraft ? (
        <div className="notice notice-warning" role="note">
          Taslak metin: işletmeci bilgileri henüz girilmedi. Yayına almadan önce doldurulmalı ve hukuki kontrolden geçmelidir.
        </div>
      ) : null}
      <h1 className="page-title">{title}</h1>
      <p className="muted small">Son güncelleme: {legal.updated}</p>
      {children}
      <p className="small muted" style={{ marginTop: 32 }}>
        <Link to="/gizlilik">Gizlilik ve aydınlatma metni</Link> · <Link to="/kullanim-kosullari">Kullanım koşulları</Link> ·{' '}
        <Link to="/mesafeli-satis-sozlesmesi">Mesafeli satış sözleşmesi</Link> · <Link to="/iptal-ve-iade">İptal ve iade</Link> ·{' '}
        <Link to="/iletisim">İletişim</Link>
      </p>
    </div>
  );
}

export function Operator() {
  return (
    <>
      <strong>{legal.company}</strong>, {legal.address} · {legal.taxInfo} · E-posta: <a href={`mailto:${legal.email}`}>{legal.email}</a>
    </>
  );
}

function Rights() {
  return (
    <>
      <p>KVKK'nın 11. maddesi uyarınca herkes, kendisiyle ilgili olarak:</p>
      <ul>
        <li>kişisel verilerinin işlenip işlenmediğini öğrenme, işlenmişse buna ilişkin bilgi talep etme,</li>
        <li>işlenme amacını ve bunların amacına uygun kullanılıp kullanılmadığını öğrenme,</li>
        <li>yurt içinde veya yurt dışında verilerin aktarıldığı üçüncü kişileri bilme,</li>
        <li>eksik veya yanlış işlenmişse düzeltilmesini, KVKK'nın 7. maddesindeki şartlar çerçevesinde silinmesini ya da yok edilmesini isteme ve bu işlemlerin aktarılan üçüncü kişilere bildirilmesini isteme,</li>
        <li>münhasıran otomatik sistemlerle analiz edilmesi sonucu aleyhine bir sonucun ortaya çıkmasına itiraz etme,</li>
        <li>kanuna aykırı işleme sebebiyle zarara uğraması hâlinde zararın giderilmesini talep etme</li>
      </ul>
      <p>haklarına sahiptir.</p>
    </>
  );
}

export function PrivacyPage() {
  const abroad = hostedInTurkey ? null : (
    <>
      {' '}
      Sunucularımız <strong>{legal.hostingCountry}</strong> konumundadır; bu nedenle saklama, KVKK'nın 9. maddesi kapsamında yurt dışına aktarım niteliğindedir ve
      bu madde uyarınca öngörülen güvencelere (ör. standart sözleşme) dayanılarak yapılır.
    </>
  );
  return (
    <LegalLayout title="Gizlilik ve Aydınlatma Metni">
      <p>
        HadiBakıma, kuaför ve kişisel bakım işletmelerinin online randevu almasını sağlayan bir yazılım hizmetidir. Bu metin, hizmeti kullanırken
        kişisel verilerinizin nasıl işlendiğini 6698 sayılı Kişisel Verilerin Korunması Kanunu ("KVKK") kapsamında açıklar.
      </p>

      <h2>1. Kim sorumlu?</h2>
      <p>
        <strong>Randevu alan müşteriler için:</strong> Randevu isteği gönderdiğiniz işletme (sayfasında adı ve adresi yazan kuaför, güzellik salonu, spa ya da nail art stüdyosu)
        <strong> veri sorumlusudur</strong>. HadiBakıma platformunu işleten <Operator /> ise bu işletmeler adına sistemi barındıran ve çalıştıran
        <strong> veri işleyendir</strong>.
      </p>
      <p>
        <strong>Platformu kullanan işletmeler ve çalışanları için:</strong> Hesap bilgileriniz bakımından veri sorumlusu <Operator />'dır.
      </p>

      <h2 id="aydinlatma">2. Randevu alan müşteriler için aydınlatma metni</h2>
      <h3>Hangi verileri işliyoruz?</h3>
      <ul>
        <li>Kimlik ve iletişim: ad soyad, cep telefonu</li>
        <li>Randevu bilgileri: seçtiğiniz işletme, hizmetler, çalışan, gün ve saat, ücret, isteğe bağlı notunuz, isteğin durumu</li>
        <li>İşlem güvenliği: istek sırasında IP adresiniz kısa süreli olarak kötüye kullanımı (spam) önlemek için değerlendirilir; kalıcı olarak saklanmaz</li>
      </ul>
      <p>Hesap açmanız, e-posta veya konum vermeniz gerekmez. Özel nitelikli kişisel veri (sağlık, biyometrik vb.) istenmez; not alanına yazmamanızı rica ederiz.</p>

      <h3>Hangi amaçla ve hangi hukuki sebeple?</h3>
      <ul>
        <li>
          Randevu isteğinizi işletmeye iletmek, onay/ret sonucunu size göstermek ve randevuyu yönetmek — <em>bir sözleşmenin kurulması veya ifasıyla doğrudan ilgili
          olması</em> (KVKK m.5/2-c).
        </li>
        <li>
          Sahte ve tekrarlayan istekleri engellemek, sistemin güvenliğini sağlamak — <em>veri sorumlusunun meşru menfaati</em> (KVKK m.5/2-f).
        </li>
        <li>Yasal yükümlülüklerin yerine getirilmesi ve resmi makam talepleri — <em>kanunlarda açıkça öngörülmesi / hukuki yükümlülük</em> (KVKK m.5/2-a, ç).</li>
      </ul>
      <p>Verileriniz, randevu formunu doldurmanızla elektronik ortamda toplanır. Pazarlama amacıyla kullanılmaz, üçüncü kişilere satılmaz.</p>

      <h3>Kimlerle paylaşılır?</h3>
      <ul>
        <li>Randevu aldığınız işletme ve çalışanları (randevuyu yönetmek için).</li>
        <li>
          Hizmet sağlayıcılarımız: barındırma (sunucu) hizmeti; işletmenin telefonuna yeni istek bildirimini ileten anlık bildirim servisi (Expo / Google Firebase /
          Apple). Bildirim içeriğinde adınız ve randevu saati yer alır; bu servisler yurt dışında bulunduğundan bu paylaşım KVKK m.9 kapsamında yurt dışına aktarımdır
          ve aynı madde uyarınca öngörülen güvencelere dayanılarak yapılır.{abroad}
        </li>
        <li>Kanunen yetkili kamu kurum ve kuruluşları (talep hâlinde).</li>
      </ul>

      <h3>Ne kadar süre saklanır?</h3>
      <p>
        Randevu tarihinden itibaren <strong>{legal.retentionMonths} ay</strong> sonra adınız, telefonunuz ve notunuz sistem tarafından otomatik olarak silinir
        (anonimleştirilir). İşletmenin muhasebe kayıtları için tarih, hizmet ve tutar bilgisi kişiyle ilişkilendirilmeden kalabilir.
      </p>

      <h3>Tarayıcınızda ne tutulur?</h3>
      <p>
        "Randevularım" listesini gösterebilmek ve formu bir sonraki sefer kolay doldurabilmeniz için gönderdiğiniz isteklerin bağlantıları ile adınız ve telefonunuz
        yalnızca kendi cihazınızın tarayıcı hafızasında (localStorage) tutulur. Reklam veya takip çerezi kullanılmaz. Tarayıcı verilerini silerek bunları
        kaldırabilirsiniz.
      </p>

      <h2>3. İşletmeler ve çalışanları için</h2>
      <ul>
        <li>
          <strong>İşlenen veriler:</strong> ad soyad, e-posta, telefon, şifre (geri döndürülemez biçimde şifrelenmiş olarak), unvan, işletme bilgileri, çalışma saatleri,
          yüklediğiniz fotoğraf ve videolar, uygulamanın bildirim adresi (cihaz anahtarı), randevu ve müşteri kayıtları, abonelik bilgileri.
        </li>
        <li>
          <strong>İşletme uygulamasında Google / Apple ile giriş:</strong> bu yolu seçerseniz yalnız hesabınızın adı soyadı, e-posta adresi ve sağlayıcının size verdiği hesap kimliği alınır;
          Google veya Apple şifrenizi, rehberinizi ya da başka bir bilginizi görmeyiz. Ad soyad ve e-posta hesabınızı açmak için kullanılır (sözleşmenin kurulması,
          m.5/2-c). Bu yolla açılan hesabın da e-posta/şifreyle açılan hesapla aynı hakları vardır; dilediğiniz zaman silebilirsiniz.
        </li>
        <li>
          <strong>Amaçlar ve hukuki sebep:</strong> hesabın açılması ve hizmetin sunulması, kimlik doğrulama, şifre sıfırlama, yeni randevu isteği bildirimleri,
          abonelik ve faturalama, destek — sözleşmenin ifası (m.5/2-c), hukuki yükümlülük (m.5/2-ç), meşru menfaat (m.5/2-f).
        </li>
        <li>
          <strong>Herkese açık bilgiler:</strong> işletme adı, adresi, telefonu, açıklaması, fotoğraf/videolar, çalışanların adı, unvanı, fotoğrafı ve çalışmaları
          müşterilerin göreceği işletme sayfasında yayımlanır. Yalnızca yayımlanmasını istediğiniz içeriği yükleyin.
        </li>
        <li>
          <strong>Aktarım:</strong> barındırma hizmeti, e-posta gönderim hizmeti (doğrulama ve şifre sıfırlama kodları), anlık bildirim servisi (Expo / Google /
          Apple). Bunların yurt dışında bulunanlarına aktarım KVKK m.9 kapsamındaki güvencelerle yapılır.{abroad}
        </li>
        <li>
          <strong>Kartla ödeme:</strong> aboneliğini kartla ödeyen kişinin adı soyadı, e-postası, telefonu, T.C. kimlik numarası ve fatura adresi, ödemenin alınması
          için ödeme kuruluşu iyzico'ya iletilir (sözleşmenin ifası, m.5/2-c). Kart bilgisi doğrudan iyzico'nun formuna yazılır; kart bilgisi ve T.C. kimlik numarası
          bizde saklanmaz. Ad soyad, telefon, fatura adresi ve verildiyse şirket unvanı, vergi numarası ve vergi dairesi fatura kesebilmek için saklanır (m.5/2-ç).
        </li>
        <li>
          <strong>Saklama süresi:</strong> üyelik boyunca; üyelik sona erdikten sonra ilgili mevzuatta öngörülen süreler (ör. ticari ve vergi kayıtları) kadar, ardından
          silinir veya anonimleştirilir.
        </li>
        <li>
          <strong>İşletmenin yükümlülüğü:</strong> İşletme, müşterilerinin verileri bakımından veri sorumlusudur; bu verileri yalnızca randevu amacıyla kullanmalı ve
          kendi yükümlülüklerini (aydınlatma, gerekiyorsa VERBİS kaydı vb.) yerine getirmelidir.
        </li>
      </ul>

      <h2>4. Güvenlik</h2>
      <p>
        Bağlantılar HTTPS ile şifrelenir; şifreler geri döndürülemez biçimde saklanır; her işletme yalnızca kendi verisine erişebilir; giriş ve kod denemeleri sınırlandırılır;
        düzenli yedek alınır.
      </p>

      <h2>5. Haklarınız ve başvuru</h2>
      <Rights />
      <p>
        Randevu verileriniz için öncelikle randevu aldığınız işletmeye başvurabilirsiniz. Ayrıca taleplerinizi <a href={`mailto:${legal.email}`}>{legal.email}</a> adresine
        veya <strong>{legal.address}</strong> adresine yazılı olarak iletebilirsiniz; başvurunuzda adınızı, telefonunuzu ve talebinizi belirtiniz. Talepler en geç 30 gün
        içinde ücretsiz olarak sonuçlandırılır. İşletme adına gelen talepler ilgili işletmeye iletilir.
      </p>

      <h2>6. Değişiklikler</h2>
      <p>Bu metin güncellenebilir; güncel hâli her zaman bu sayfada yayımlanır.</p>
    </LegalLayout>
  );
}

export function TermsPage() {
  return (
    <LegalLayout title="Kullanım Koşulları (İşletmeler)">
      <p>
        Bu koşullar, HadiBakıma uygulamasını kullanan işletmeler ("İşletme") ile platformu işleten <Operator /> ("HadiBakıma") arasındaki ilişkiyi düzenler. Uygulamada hesap
        oluşturan İşletme bu koşulları kabul etmiş sayılır. Randevu alan müşteriler için hesap gerekmez; onlar için <Link to="/gizlilik#aydinlatma">aydınlatma metni</Link>{' '}
        geçerlidir.
      </p>

      <h2>1. Hizmet</h2>
      <p>
        HadiBakıma; işletme sayfası, QR kod/link ile online randevu isteği alma, isteği onaylama/reddetme, takvim, çalışan ve hizmet yönetimi ile bildirim özelliklerini
        sunan bir yazılım hizmetidir. HadiBakıma, İşletme ile müşterisi arasındaki hizmet ilişkisinin tarafı değildir.
      </p>

      <h2>2. Hesap ve deneme süresi</h2>
      <ul>
        <li>Kayıt sırasında doğru bilgi verilmeli ve e-posta adresi doğrulanmalıdır; işletme sayfası doğrulamadan sonra yayına girer.</li>
        <li>Hesap güvenliğinden (şifre, çalışan hesapları) İşletme sorumludur. Yetkisiz kullanım fark edilirse derhal bildirilmelidir.</li>
        <li>Yeni hesaplar ücretsiz deneme süresiyle başlar. Deneme bitince yeni randevu alma kapanır; kayıtlar görüntülenmeye devam eder.</li>
      </ul>

      <h2>3. Abonelik ve ödeme</h2>
      <ul>
        <li>
          Hizmet aylık ya da yıllık abonelikle sunulur; güncel fiyatlar <Link to="/#fiyat">fiyat bölümünde</Link> yazar. Ücret, kredi kartıyla iyzico ödeme altyapısı
          üzerinden ya da tarafların anlaştığı başka bir yöntemle ödenir. Mobil uygulama içinde ödeme alınmaz.
        </li>
        <li>Aylık abonelikte taahhüt yoktur; İşletme dilediği zaman bırakabilir.</li>
        <li>
          Yıllık abonelikte 10 aylık ücret peşin ödenir ve 12 ay kullanılır. İşletme süre dolmadan bırakırsa kalan süre için ücret iadesi yapılmaz; hizmet süre
          sonuna kadar açık kalır.
        </li>
        <li>Abonelik süresi dolduğunda yeni randevu alma kapanır; yenilendiğinde kaldığı yerden devam eder.</li>
        <li>Kartla ödenen abonelik, iptal edilene kadar her dönemin sonunda kendiliğinden yenilenir. Ücret çekilemezse hizmet 3 gün daha açık kalır.</li>
        <li>
          Ayrıntılar: <Link to="/mesafeli-satis-sozlesmesi">Mesafeli satış sözleşmesi</Link>, <Link to="/iptal-ve-iade">İptal ve iade</Link>.
        </li>
      </ul>

      <h2>4. İçerik</h2>
      <ul>
        <li>
          İşletme, yüklediği fotoğraf, video ve metinlerin kendisine ait olduğunu veya kullanma hakkına sahip olduğunu, görüntülerdeki kişilerin iznini aldığını kabul
          eder.
        </li>
        <li>Yanıltıcı, hukuka aykırı, başkalarının haklarını ihlal eden içerik yüklenemez. HadiBakıma bu tür içerikleri kaldırabilir, sayfayı yayından alabilir.</li>
        <li>İşletme, içeriklerini hizmetin sunulması amacıyla (işletme sayfasında gösterilmesi, link önizlemesi) kullanma iznini HadiBakıma'ya verir.</li>
      </ul>

      <h2>5. Müşteri verileri</h2>
      <p>
        Müşterilerin randevu verileri bakımından İşletme <strong>veri sorumlusu</strong>, HadiBakıma <strong>veri işleyendir</strong>. HadiBakıma bu verileri yalnızca
        hizmeti sunmak için, İşletme'nin talimatı doğrultusunda işler ve <Link to="/gizlilik">Gizlilik ve Aydınlatma Metni</Link>'nde açıklanan güvenlik önlemlerini
        uygular. İşletme bu verileri yalnızca randevu amacıyla kullanır, izinsiz ticari ileti göndermez ve kendi KVKK yükümlülüklerini yerine getirir.
      </p>

      <h2>6. Kullanım kuralları</h2>
      <p>
        Sistemin güvenliğini tehlikeye atacak, aşırı yük oluşturacak, başka işletmelerin verisine erişmeye çalışacak veya otomatik araçlarla kötüye kullanacak işlemler
        yasaktır. Bu durumda hesap askıya alınabilir.
      </p>

      <h2>7. Hizmetin sürekliliği ve sorumluluk</h2>
      <ul>
        <li>HadiBakıma hizmeti kesintisiz sunmak için makul özeni gösterir; bakım, güncelleme veya üçüncü taraf hizmetlerinden kaynaklı kesintiler olabilir.</li>
        <li>Bildirimlerin teslimi telefon, işletim sistemi ve internet bağlantısına bağlıdır; İşletme bekleyen istekleri uygulamadan da takip etmelidir.</li>
        <li>HadiBakıma'nın sorumluluğu, kasıt ve ağır ihmal hâlleri saklı kalmak üzere, ilgili dönem için ödenen abonelik bedeliyle sınırlıdır.</li>
      </ul>

      <h2>8. Sona erme</h2>
      <p>
        İşletme hesabını dilediği zaman uygulamadan (Menü › Hesabı sil) kendisi silebilir ya da <a href={`mailto:${legal.email}`}>{legal.email}</a> adresinden
        isteyebilir. Ayrıntılar: <Link to="/hesap-silme">Hesap silme</Link>.
      </p>

      <h2>9. Uygulanacak hukuk</h2>
      <p>
        Bu koşullara Türkiye Cumhuriyeti hukuku uygulanır. Uyuşmazlıklarda {legal.courtCity} mahkemeleri ve icra daireleri yetkilidir; tüketici sıfatı taşıyan kişiler
        için ilgili mevzuattaki hakları saklıdır.
      </p>

      <h2>10. Değişiklikler</h2>
      <p>Koşullar güncellenebilir; önemli değişiklikler uygulama içinden veya e-postayla duyurulur.</p>
    </LegalLayout>
  );
}

/**
 * Hesap silme: Google Play, uygulamayı silmiş kullanıcının da silme isteyebileceği bir web adresi ister.
 * Play Console > Veri güvenliği > "Hesap silme URL'si" olarak bu sayfa (https://alanadi/hesap-silme) verilir.
 */
export function DeleteAccountPage() {
  return (
    <LegalLayout title="Hesap silme">
      <p>
        HadiBakıma mobil uygulamasındaki işletme sahibi ve çalışan hesapları her zaman silinebilir. Müşteriler için hesap yoktur; randevu isteklerindeki bilgiler aşağıda
        anlatıldığı gibi silinir.
      </p>

      <h2>Uygulamadan silme (önerilen)</h2>
      <ol>
        <li>HadiBakıma uygulamasını açın ve giriş yapın.</li>
        <li>Sağ üstteki menüyü (☰) açın, en alttaki <strong>Hesabı sil</strong> bağlantısına dokunun.</li>
        <li>Şifrenizi yazın (işletme sahibiyseniz onay için <strong>SİL</strong> yazın) ve <strong>Hesabımı kalıcı olarak sil</strong>e dokunun.</li>
      </ol>

      <h2>Uygulama olmadan silme</h2>
      <p>
        Hesabınıza kayıtlı e-posta adresinden <a href={`mailto:${legal.email}?subject=Hesap%20silme%20talebi`}>{legal.email}</a> adresine “Hesap silme talebi” konulu bir
        e-posta gönderin; işletme adınızı yazın. Kimliğinizi doğruladıktan sonra en geç 30 gün içinde hesabınız silinir ve size bilgi verilir.
      </p>

      <h2>Neler silinir?</h2>
      <ul>
        <li>
          <strong>İşletme sahibi:</strong> işletme sayfası ve QR kodu, bütün randevular ve müşteri bilgileri, hizmetler, çalışan hesapları, yüklenen fotoğraf ve videolar
          hemen ve kalıcı olarak silinir.
        </li>
        <li>
          <strong>Çalışan:</strong> ad, e-posta, telefon, fotoğraflar ve tanıtım bilgileri silinir, giriş kapanır. İşletmenin geçmiş randevu kayıtları işletmeye ait olduğu
          için kalır; bu kayıtlarda adınızın yerine “Eski personel” görünür.
        </li>
        <li>
          <strong>Müşteri:</strong> hesap yoktur. Randevu isteğindeki ad ve telefon, Gizlilik ve KVKK sayfasında yazan süre dolunca kendiliğinden silinir; daha önce
          silinmesini isterseniz yukarıdaki e-posta adresine yazın.
        </li>
      </ul>
      <p>Yasal olarak saklanması zorunlu kayıtlar (ör. fatura bilgileri) ilgili mevzuattaki süre boyunca saklanır.</p>
    </LegalLayout>
  );
}

