import { Link } from 'react-router-dom';

import { Icon } from '../components/Icon';
import { soruHref } from '../core/kurulum';
import { legal } from '../core/legal';
import { LegalLayout, Operator } from './LegalPages';
import './ContactPolish.css';

function Mail() {
  return <a href={`mailto:${legal.email}`}>{legal.email}</a>;
}

function Phone() {
  return <a href={legal.phoneHref}>{legal.phone}</a>;
}

export function ContactPage() {
  return (
    <LegalLayout title="İletişim">
      <p>HadiBakıma ile ilgili her konuda bize yazabilir ya da bizi arayabilirsiniz.</p>
      <div className="ct-actions">
        <a className="ct-action-card" href={soruHref()} target="_blank" rel="noopener">
          <span className="ct-icon" aria-hidden="true">
            <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
              <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z" />
            </svg>
          </span>
          <span className="ct-label">WhatsApp'tan yazın</span>
          <span className="ct-val">Hızlı yanıt</span>
        </a>
        <a className="ct-action-card" href={legal.phoneHref}>
          <span className="ct-icon" aria-hidden="true">
            <Icon name="phone" size={18} />
          </span>
          <span className="ct-label">Arayın</span>
          <span className="ct-val">{legal.phone}</span>
        </a>
        <a className="ct-action-card" href={`mailto:${legal.email}`}>
          <span className="ct-icon" aria-hidden="true">
            <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
              <rect x={2} y={4} width={20} height={16} rx={2} />
              <path d="m22 7-10 7L2 7" />
            </svg>
          </span>
          <span className="ct-label">E-posta gönderin</span>
          <span className="ct-val">{legal.email}</span>
        </a>
      </div>
      <div className="ct-legal-card">
        <dl className="contact-list">
          <div>
            <dt>Satıcı</dt>
            <dd>{legal.company}</dd>
          </div>
          <div>
            <dt>Vergi dairesi ve numarası</dt>
            <dd>{legal.taxInfo}</dd>
          </div>
          <div>
            <dt>Adres</dt>
            <dd>{legal.address}</dd>
          </div>
          <div>
            <dt>Telefon</dt>
            <dd>
              <Phone />
            </dd>
          </div>
          <div>
            <dt>E-posta</dt>
            <dd>
              <Mail />
            </dd>
          </div>
          {legal.kep ? (
            <div>
              <dt>KEP adresi</dt>
              <dd>{legal.kep}</dd>
            </div>
          ) : null}
          {legal.chamber ? (
            <div>
              <dt>Meslek odası</dt>
              <dd>{legal.chamber}</dd>
            </div>
          ) : null}
        </dl>
      </div>
      <p>Randevunuzla ilgili bir sorunuz varsa randevu aldığınız işletmeyi arayın; telefonu işletmenin sayfasında yazar.</p>
      <p>
        Abonelikle ilgili: <Link to="/iptal-ve-iade">İptal ve iade</Link>, <Link to="/mesafeli-satis-sozlesmesi">Mesafeli satış sözleşmesi</Link>.
      </p>
    </LegalLayout>
  );
}

export function SalesContractPage() {
  return (
    <LegalLayout title="Ön Bilgilendirme ve Mesafeli Satış Sözleşmesi">
      <p>
        Bu metin, HadiBakıma aboneliğini internet üzerinden satın alan işletme ("Alıcı") ile <Operator /> ("Satıcı") arasındadır. Alıcı, ödemeden önce ön
        bilgilendirmeyi ve sözleşmeyi okuduğunu onaylar.
      </p>

      <h2>Ön bilgilendirme</h2>
      <ul>
        <li>
          <strong>Hizmet:</strong> HadiBakıma online randevu yazılımının seçilen paketi (Başlangıç ya da Pro). Paketlerin içeriği{' '}
          <Link to="/#fiyat">fiyat bölümünde</Link> yazar.
        </li>
        <li>
          <strong>Fiyat:</strong> Başlangıç ayda 599&nbsp;₺ ya da yılda 5.990&nbsp;₺, Pro ayda 1.199&nbsp;₺ ya da yılda 11.990&nbsp;₺. Fiyatlara KDV dahildir, başka
          masraf yoktur.
        </li>
        <li>
          <strong>Ödeme:</strong> Kredi kartıyla, iyzico ödeme altyapısı üzerinden alınır.
        </li>
        <li>
          <strong>Yenileme:</strong> Abonelik iptal edilene kadar her dönemin sonunda aynı kartla kendiliğinden yenilenir.
        </li>
        <li>
          <strong>Teslim:</strong> Hizmet internet üzerinden sunulur ve ödeme onaylanınca başlar. Kargo yoktur.
        </li>
        <li>
          <strong>İptal ve iade:</strong> Abonelik dilediğiniz an iptal edilir. Ödenmiş dönemin ücreti iade edilmez, hizmet o dönemin sonuna kadar açık kalır.
        </li>
        <li>
          <strong>Cayma:</strong> Hizmet onayınızla hemen başladığı için cayma hakkı kullanılamaz (7. madde).
        </li>
        <li>
          <strong>Şikâyet ve başvuru:</strong> <Mail /> ya da <Phone />.
        </li>
      </ul>

      <h2>1. Taraflar</h2>
      <p>
        <strong>Satıcı:</strong> <Operator /> · Telefon: <Phone />
      </p>
      <p>
        <strong>Alıcı:</strong> Kart formunda adı, adresi ve iletişim bilgileri yazan, HadiBakıma hesabının sahibi olan işletme.
      </p>

      <h2>2. Konu</h2>
      <p>
        Sözleşmenin konusu, Alıcı'nın seçtiği paketi seçtiği dönem boyunca internet üzerinden kullanmasıdır. Kullanım kuralları{' '}
        <Link to="/kullanim-kosullari">Kullanım Koşulları</Link>'nda yazar.
      </p>

      <h2>3. Fiyat ve ödeme</h2>
      <ul>
        <li>Seçilen paketin ve dönemin KDV dahil fiyatı, ödeme sayfasında onaydan hemen önce gösterilir.</li>
        <li>Kart bilgisi iyzico'nun formuna yazılır. Satıcı kart bilgisini görmez ve saklamaz.</li>
        <li>Fiyat değişirse yeni fiyat, yenilemeden en az 30 gün önce e-postayla bildirilir. Alıcı kabul etmezse yenilemeden önce iptal edebilir.</li>
      </ul>

      <h2>4. Ücretsiz süre ve ilk ödeme</h2>
      <ul>
        <li>
          Ücretsiz ya da ödenmiş süresi devam eden Alıcı kartını önceden kaydedebilir. Bu sırada abonelik ücreti alınmaz; kartın geçerli olduğunu görmek için küçük bir
          tutar çekilip iade edilebilir.
        </li>
        <li>İlk ücret, bu süre bitince çekilir. O güne kadar iptal eden Alıcı ücret ödemez.</li>
        <li>Süresi bitmiş olan Alıcı'dan ilk ücret, kart kaydedilirken çekilir.</li>
      </ul>

      <h2>5. Yenileme ve alınamayan ödeme</h2>
      <ul>
        <li>Abonelik aylıkta her ay, yıllıkta her yıl aynı kartla kendiliğinden yenilenir.</li>
        <li>
          Ücret çekilemezse hizmet 3 gün daha açık kalır ve çekim günde bir yeniden denenir. Yine alınamazsa abonelik sona erer ve yeni randevu alma kapanır. Kayıtlar
          silinmez.
        </li>
      </ul>

      <h2>6. İptal ve iade</h2>
      <p>
        Aylık abonelikte taahhüt yoktur. Yıllık abonelikte 10 aylık ücret tek çekimle peşin ödenir ve 12 ay kullanılır; süre dolmadan bırakılırsa kalan aylar için ücret iadesi
        yapılmaz. İptalin nasıl yapılacağı ve ücretin iade edildiği durumlar <Link to="/iptal-ve-iade">Teslimat, İptal ve İade</Link> sayfasındadır.
      </p>

      <h2>7. Cayma hakkı</h2>
      <p>
        HadiBakıma işletmelere mesleki kullanım için sunulur. 6502 sayılı Tüketicinin Korunması Hakkında Kanun'a göre ticari ya da mesleki amaçla hareket eden kişi
        tüketici sayılmaz.
      </p>
      <p>
        Alıcı tüketici sayılıyorsa sözleşmenin kurulduğu günden başlayarak 14 gün içinde cayma hakkı vardır. Ancak Mesafeli Sözleşmeler Yönetmeliği'nin 15. maddesinin
        birinci fıkrasının (h) bendine göre, bu süre dolmadan tüketicinin onayıyla başlanan hizmetlerde cayma hakkı kullanılamaz. Alıcı, ödemeyi onaylayarak hizmetin
        hemen başlamasını ister ve bunu bilir.
      </p>

      <h2>8. Hizmetin sunulamaması</h2>
      <p>
        Hizmet, Alıcı'dan kaynaklanmayan bir nedenle kalıcı olarak sunulamaz hâle gelirse Satıcı bunu 3 gün içinde bildirir ve kullanılmayan süreye düşen ücreti en geç
        14 gün içinde iade eder. Bakım ve kısa kesintilerde <Link to="/kullanim-kosullari">Kullanım Koşulları</Link> geçerlidir.
      </p>

      <h2>9. Uyuşmazlık</h2>
      <p>
        Bu sözleşmeye Türkiye Cumhuriyeti hukuku uygulanır; {legal.courtCity} mahkemeleri ve icra daireleri yetkilidir. Alıcı tüketici sayılıyorsa başvurusunu,
        kanundaki parasal sınırlara göre tüketici hakem heyetine ya da önce arabulucuya başvurmak şartıyla tüketici mahkemesine yapabilir.
      </p>

      <h2>10. Yürürlük</h2>
      <p>
        Sözleşme, Alıcı'nın onay kutusunu işaretleyip kartını kaydetmesiyle kurulur. Onayın tarihi ve seçilen paket en az üç yıl saklanır. Bu sayfayı yazdırabilir ya
        da kaydedebilirsiniz.
      </p>
    </LegalLayout>
  );
}

export function RefundPage() {
  return (
    <LegalLayout title="Teslimat, İptal ve İade">
      <h2>Teslimat</h2>
      <p>HadiBakıma bir internet hizmetidir, kargoyla gönderilen bir ürün yoktur. Ödeme onaylanınca abonelik süreniz hemen uzar.</p>

      <h2>Aboneliği iptal etmek</h2>
      <p>
        Dilediğiniz an <a href="/abonelik">abonelik sayfasından</a> iptal edebilirsiniz. İsterseniz işletme adınızla <Mail /> adresine yazarak ya da <Phone />{' '}
        numarasını arayarak da iptal edebilirsiniz. İptalden sonra kartınızdan yeni ücret
        çekilmez, ödediğiniz sürenin sonuna kadar kullanmaya devam edersiniz.
      </p>

      <h2>Aylık abonelik</h2>
      <p>Taahhüt yoktur. İptal ettiğiniz dönemin ücreti iade edilmez, hizmet o dönemin sonuna kadar açık kalır.</p>

      <h2>Yıllık abonelik</h2>
      <p>
        10 aylık ücret tek çekimle peşin ödenir ve 12 ay kullanılır. Süre dolmadan bırakırsanız kalan aylar için ücret iadesi yapılmaz, hizmet sürenin sonuna kadar açık kalır.
      </p>

      <h2>Ücretsiz süre</h2>
      <p>Ücretsiz süreniz içinde kartınızı kaydedip sonra vazgeçerseniz ücret alınmaz.</p>

      <h2>Ücretin iade edildiği durumlar</h2>
      <ul>
        <li>Kartınızdan hatalı ya da iki kez çekim yapıldıysa fazla çekilen tutar.</li>
        <li>Hizmet bizden kaynaklanan bir nedenle kalıcı olarak sunulamazsa kullanmadığınız süreye düşen ücret.</li>
      </ul>
      <p>İade, ödemenin yapıldığı karta en geç 14 gün içinde gönderilir. Bankanızın bunu hesabınıza yansıtması birkaç gün sürebilir.</p>
      <p>
        Tüketici sayılan kişilerin kanundan doğan hakları saklıdır. Ayrıntılar: <Link to="/mesafeli-satis-sozlesmesi">Mesafeli satış sözleşmesi</Link>.
      </p>
    </LegalLayout>
  );
}
