import './FeatureGrid.css';

export function FeatureGrid() {
  return (
    <section id="ozellikler" className="lp-deep ft-features-section" aria-labelledby="ozellikler-baslik">
      <div className="ft-features-inner">
        <header className="ft-section-header" data-reveal>
          <p className="ft-section-eyebrow">Özellikler</p>
          <h2 id="ozellikler-baslik" className="ft-section-title">İhtiyacınız olan her şey tek uygulamada</h2>
          <p className="ft-section-lead">Randevu almanın ötesinde: ekibiniz, vitrininiz ve rakamlarınız da burada.</p>
        </header>

        <div className="ft-bento-grid">
          {/* 1. YÖNETİM — Saat kapatın (Tall Visual Hero) */}
          <article className="ft-bento-card ft-bento-card--visual ft-card-saat-kapat" data-reveal>
            <div className="ft-card-body">
              <div className="ft-card-header-row">
                <span className="ft-card-group">Yönetim</span>
                <span className="ft-card-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 21a9 9 0 1 1 8.5-12"></path>
                    <polyline points="12 7 12 12 14.5 13.5"></polyline>
                    <rect x="15" y="16" width="7" height="5.5" rx="1.2"></rect>
                    <path d="M16.5 16v-1.8a2 2 0 0 1 4 0V16"></path>
                  </svg>
                </span>
              </div>
              <h3 className="ft-card-title">Saat kapatın</h3>
              <p className="ft-card-desc">Öğle arası, izin günü, bayram tatili. Kapattığınız saate randevu alınamaz.</p>
            </div>
            <div className="ft-card-stage">
              <div className="ft-phone-frame">
                <div className="ft-phone-screen ft-phone-screen--mola">
                  <img
                    src="/media/app/mola.webp"
                    alt="HadiBakıma mola ekleme ekranı: işletme veya personel seçimi ve gün seçimi"
                    width={432}
                    height={960}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </div>
            </div>
          </article>

          {/* 2. YÖNETİM — Ekibinizi davet edin (Small Icon Card) */}
          <article className="ft-bento-card ft-bento-card--small ft-card-ekip" data-reveal>
            <div className="ft-card-body">
              <div className="ft-card-header-row">
                <span className="ft-card-group">Yönetim</span>
                <span className="ft-card-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"></path>
                    <circle cx="9" cy="7" r="4"></circle>
                    <line x1="19" y1="8" x2="19" y2="14"></line>
                    <line x1="16" y1="11" x2="22" y2="11"></line>
                  </svg>
                </span>
              </div>
              <h3 className="ft-card-title">Ekibinizi davet edin</h3>
              <p className="ft-card-desc">Personel kendi telefonundan kendi randevularını görür, siz herkesin gününü izlersiniz.</p>
            </div>
          </article>

          {/* 3. YÖNETİM — Anında haberiniz olur (Small Icon Card) */}
          <article className="ft-bento-card ft-bento-card--small ft-card-bildirim" data-reveal>
            <div className="ft-card-body">
              <div className="ft-card-header-row">
                <span className="ft-card-group">Yönetim</span>
                <span className="ft-card-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M18 8a6 6 0 0 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"></path>
                    <path d="M13.73 21a2 2 0 0 1-3.46 0"></path>
                    <circle cx="18.5" cy="5.5" r="2.2" fill="currentColor" stroke="none"></circle>
                  </svg>
                </span>
              </div>
              <h3 className="ft-card-title">Anında haberiniz olur</h3>
              <p className="ft-card-desc">Yeni istek gelince telefonunuza bildirim düşer.</p>
            </div>
          </article>

          {/* 4. YÖNETİM — Telefonla arayanı da yazın (Wide Visual Card) */}
          <article className="ft-bento-card ft-bento-card--visual ft-card-telefonla" data-reveal>
            <div className="ft-card-body">
              <div className="ft-card-meta">
                <span className="ft-card-group">Yönetim</span>
                <span className="ft-card-icon ft-card-icon--mobile-only" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path>
                    <line x1="17" y1="3" x2="17" y2="9"></line>
                    <line x1="14" y1="6" x2="20" y2="6"></line>
                  </svg>
                </span>
              </div>
              <h3 className="ft-card-title">Telefonla arayanı da yazın</h3>
              <p className="ft-card-desc">Arayan müşteriyi elle ekleyin, takviminiz tek yerde kalsın.</p>
            </div>
            <div className="ft-card-stage">
              <div className="ft-phone-frame">
                <div className="ft-phone-screen ft-phone-screen--takvim">
                  <img
                    src="/media/app/takvim.webp"
                    alt="HadiBakıma günlük takvim ekranı: boş saatler, randevular ve hızlı ekleme düğmesi"
                    width={432}
                    height={960}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </div>
            </div>
          </article>

          {/* 5. MÜŞTERİ TARAFI — En yakın boş saat (Full-Width Spotlight) */}
          <article className="ft-bento-card ft-bento-card--visual ft-bento-card--spotlight ft-card-en-yakin" data-reveal>
            <div className="ft-card-body">
              <div className="ft-card-meta">
                <span className="ft-card-group">Müşteri tarafı</span>
              </div>
              <h3 className="ft-card-title">En yakın boş saat</h3>
              <p className="ft-card-desc">Müşteri tek dokunuşla en yakın müsait zamanı seçer.</p>
              <ul className="ft-card-pillars" aria-label="Öne çıkan kolaylıklar">
                <li>Anlık müsaitlik</li>
                <li>Tek dokunuşla seçim</li>
                <li>Sabah · Öğleden sonra · Akşam</li>
              </ul>
            </div>
            <div className="ft-card-stage">
              <div className="ft-phone-frame">
                <div className="ft-phone-screen ft-phone-screen--saat">
                  <img
                    src="/media/app/musteri-4-saat.webp"
                    alt="HadiBakıma müşteri saat seçimi ekranı: en yakın müsait zaman önerisi ve uygun saat listesi"
                    width={432}
                    height={960}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </div>
            </div>
          </article>

          {/* 6. MÜŞTERİ TARAFI — Paketlerle daha çok satış (Small Icon Card) */}
          <article className="ft-bento-card ft-bento-card--small ft-card-paket" data-reveal>
            <div className="ft-card-body">
              <div className="ft-card-header-row">
                <span className="ft-card-group">Müşteri tarafı</span>
                <span className="ft-card-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M20.59 13.41 13.42 20.58a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z"></path>
                    <line x1="7" y1="7" x2="7.01" y2="7"></line>
                  </svg>
                </span>
              </div>
              <h3 className="ft-card-title">Paketlerle daha çok satış</h3>
              <p className="ft-card-desc">Saç + Sakal gibi paketlerde müşteri ne kadar kâr ettiğini görür.</p>
            </div>
          </article>

          {/* 7. MÜŞTERİ TARAFI — Personelini kendi seçer (Small Icon Card) */}
          <article className="ft-bento-card ft-bento-card--small ft-card-personel-sec" data-reveal>
            <div className="ft-card-body">
              <div className="ft-card-header-row">
                <span className="ft-card-group">Müşteri tarafı</span>
                <span className="ft-card-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                    <circle cx="8.5" cy="7" r="4"></circle>
                    <polyline points="17 11 19 13 23 9"></polyline>
                  </svg>
                </span>
              </div>
              <h3 className="ft-card-title">Personelini kendi seçer</h3>
              <p className="ft-card-desc">İsteyen müşteri sevdiği personeli seçer.</p>
            </div>
          </article>

          {/* 8. MÜŞTERİ TARAFI — Randevusu kendi elinde (Small Icon Card) */}
          <article className="ft-bento-card ft-bento-card--small ft-card-randevu-eli" data-reveal>
            <div className="ft-card-body">
              <div className="ft-card-header-row">
                <span className="ft-card-group">Müşteri tarafı</span>
                <span className="ft-card-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="4" width="18" height="18" rx="3"></rect>
                    <line x1="16" y1="2" x2="16" y2="6"></line>
                    <line x1="8" y1="2" x2="8" y2="6"></line>
                    <line x1="3" y1="10" x2="21" y2="10"></line>
                    <path d="M9.5 16l2 2 4-4"></path>
                  </svg>
                </span>
              </div>
              <h3 className="ft-card-title">Randevusu kendi elinde</h3>
              <p className="ft-card-desc">Linkten iptal eder ya da önerdiğiniz yeni saate cevap verir.</p>
            </div>
          </article>

          {/* 9. VİTRİN — Instagram ve yol tarifi (Small Icon Card) */}
          <article className="ft-bento-card ft-bento-card--small ft-card-instagram" data-reveal>
            <div className="ft-card-body">
              <div className="ft-card-header-row">
                <span className="ft-card-group">Vitrin</span>
                <span className="ft-card-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path>
                    <circle cx="12" cy="10" r="3"></circle>
                  </svg>
                </span>
              </div>
              <h3 className="ft-card-title">Instagram ve yol tarifi</h3>
              <p className="ft-card-desc">Müşteriniz tek dokunuşla hesabınıza ve haritaya ulaşır.</p>
            </div>
          </article>

          {/* 10. VİTRİN — Paylaşınca şık görünür (Small Icon Card) */}
          <article className="ft-bento-card ft-bento-card--small ft-card-paylasim" data-reveal>
            <div className="ft-card-body">
              <div className="ft-card-header-row">
                <span className="ft-card-group">Vitrin</span>
                <span className="ft-card-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <rect x="3" y="4" width="18" height="14" rx="2.5"></rect>
                    <circle cx="8.5" cy="9.5" r="1.5"></circle>
                    <path d="M21 14l-4.5-4.5a2 2 0 0 0-2.83 0L7 16"></path>
                    <line x1="7" y1="21" x2="17" y2="21"></line>
                  </svg>
                </span>
              </div>
              <h3 className="ft-card-title">Paylaşınca şık görünür</h3>
              <p className="ft-card-desc">Linkiniz WhatsApp'ta fotoğraflı kartla açılır.</p>
            </div>
          </article>

          {/* 11. VİTRİN — Çalışmalarınız konuşsun (Hero Visual Card + Video Pro Badge) */}
          <article className="ft-bento-card ft-bento-card--visual ft-card-vitrin" data-reveal>
            <div className="ft-card-body">
              <div className="ft-card-meta">
                <span className="ft-card-group">Vitrin</span>
                <span className="ft-pro-badge" title="Portföyde video paylaşımı Pro paketinde yer alır">
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z"></path>
                  </svg>
                  Video · Pro
                </span>
                <span className="ft-card-icon ft-card-icon--mobile-only" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"></path>
                    <circle cx="12" cy="13" r="4"></circle>
                  </svg>
                </span>
              </div>
              <h3 className="ft-card-title">Çalışmalarınız konuşsun</h3>
              <p className="ft-card-desc">Fotoğraf ve video portföyü, hizmet fotoğrafları.</p>
            </div>
            <div className="ft-card-stage">
              <div className="ft-phone-frame">
                <div className="ft-phone-screen ft-phone-screen--vitrin">
                  <img
                    src="/media/app/vitrin-calismalar.webp"
                    alt="HadiBakıma işletme vitrin sayfası: salon bilgileri, yol tarifi ve çalışma portföyü"
                    width={432}
                    height={960}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </div>
            </div>
          </article>

          {/* 12. İSTATİSTİK — Ne kazandığınızı bilin (Grand Finale Pro Showcase) */}
          <article className="ft-bento-card ft-bento-card--visual ft-bento-card--finale ft-card-istatistik" data-reveal>
            <div className="ft-card-body">
              <div className="ft-card-meta">
                <span className="ft-card-group">İstatistik</span>
                <span className="ft-pro-badge" title="Bu özellik Pro paketinde yer alır">
                  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                    <path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z"></path>
                  </svg>
                  Pro
                </span>
              </div>
              <h3 className="ft-card-title">Ne kazandığınızı bilin</h3>
              <p className="ft-card-desc">Aylık ciro, en yoğun gün, gelmeyen müşteriler. Tahmin değil rakam.</p>
              <ul className="ft-card-pillars" aria-label="İstatistik başlıkları">
                <li>Aylık ciro takibi</li>
                <li>En yoğun gün analizi</li>
                <li>Gelmeyen ve iptal sayısı</li>
              </ul>
            </div>
            <div className="ft-card-stage">
              <div className="ft-phone-frame">
                <div className="ft-phone-screen ft-phone-screen--istatistik">
                  <img
                    src="/media/app/istatistik.webp"
                    alt="HadiBakıma istatistik ekranı: toplam ciro, tamamlanan randevular, gelmeyen oranı ve aylık dağılım"
                    width={432}
                    height={960}
                    loading="lazy"
                    decoding="async"
                  />
                </div>
              </div>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
