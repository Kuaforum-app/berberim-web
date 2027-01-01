import { lazy, Suspense, useEffect, useLayoutEffect, useState } from 'react';
import { flushSync } from 'react-dom';
import { Route, Routes, useLocation } from 'react-router-dom';
import type { Location } from 'react-router-dom';

import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { AboutPage } from './pages/AboutPage';
import { AppointmentPage } from './pages/AppointmentPage';
import { BusinessPage } from './pages/BusinessPage';
import { HomePage } from './pages/HomePage';
import { InvitePage } from './pages/InvitePage';
import { LandingPage } from './pages/LandingPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { DeleteAccountPage, PrivacyPage, TermsPage } from './pages/LegalPages';
import { ContactPage, RefundPage, SalesContractPage } from './pages/SalesTermsPages';

// Yönetici paneli ayrı parça olarak yüklenir (müşteri sayfası şişmesin)
const AdminPage = lazy(() => import('./admin/AdminPage'));
// Abonelik ve kart sayfası da ayrı parça: yalnız işletme sahibi açar
const AbonelikPage = lazy(() => import('./pages/AbonelikPage'));
const KendiSayfanizPage = lazy(() => import('./pages/KendiSayfanizPage'));
const TurSayfasi = lazy(() => import('./pages/TurSayfasi'));
import { MyAppointmentsPage } from './pages/MyAppointmentsPage';
import { applyThemeFor } from './core/theme';
import { TURLER } from './core/turVeri';

/**
 * Müşteri PWA'sı (giriş yok):
 *  /              Tanıtım sayfası (işletme sahipleri için)
 *  /ara           Müşteri arama sayfası (QR/linkle gelmeyenler)
 *  /b/:slug       İşletme sayfası (QR kod buraya açılır) + randevu isteği
 *  /r/:token      Randevu isteğinin durumu / iptal
 *  /randevularim  Bu cihazdan gönderilen istekler
 *  /davet/:kod    Çalışan daveti (kodu ve uygulamada açma talimatını gösterir)
 *  /gizlilik, /kullanim-kosullari, /hesap-silme, /iletisim, /mesafeli-satis-sozlesmesi, /iptal-ve-iade  Yasal metinler
 *  /abonelik      İşletme sahibi girişi, kartla abonelik, kart değiştirme ve iptal
 *  /kendi-sayfaniz  İşletme sayfası 4 adımlı canlı önizleme sihirbazı
 *  /kuafor, /guzellik-salonu, /spa-masaj, /nail-art  İşletme türü tanıtım sayfaları
 *  /yonetim       Platform yöneticisi paneli (bağlantı verilmez)
 * İşletme ve berber yönetimi mobil uygulamadadır.
 */
export default function App() {
  const shown = useTransitionLocation();
  // Gösterilen sayfa değişince tema da değişir (geçişle aynı anda)
  useLayoutEffect(() => applyThemeFor(shown.pathname), [shown.pathname]);
  // Yönetim panelinin, abonelik sayfasının, sihirbazın ve işletme türü sayfalarının kendi üst ve alt bölümü var
  const panel = /^\/(yonetim|abonelik|kendi-sayfaniz)\/?$/.test(shown.pathname) || TURLER.some((t) => t.yol === shown.pathname.replace(/\/$/, ''));
  return (
    <>
      {panel ? null : <Header />}
      <Routes location={shown}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/ara" element={<HomePage />} />
        <Route path="/b/:slug" element={<BusinessPage />} />
        <Route path="/r/:token" element={<AppointmentPage />} />
        <Route path="/randevularim" element={<MyAppointmentsPage />} />
        <Route path="/davet/:code" element={<InvitePage />} />
        <Route path="/hakkimizda" element={<AboutPage />} />
        <Route path="/gizlilik" element={<PrivacyPage />} />
        <Route path="/kullanim-kosullari" element={<TermsPage />} />
        <Route path="/hesap-silme" element={<DeleteAccountPage />} />
        <Route path="/iletisim" element={<ContactPage />} />
        <Route path="/mesafeli-satis-sozlesmesi" element={<SalesContractPage />} />
        <Route path="/iptal-ve-iade" element={<RefundPage />} />
        <Route
          path="/abonelik"
          element={
            <Suspense fallback={<div className="container page muted">Yükleniyor…</div>}>
              <AbonelikPage />
            </Suspense>
          }
        />
        <Route
          path="/kendi-sayfaniz"
          element={
            <Suspense fallback={<div style={{ minHeight: '100svh' }} />}>
              <KendiSayfanizPage />
            </Suspense>
          }
        />
        {TURLER.map((t) => (
          <Route
            key={t.anahtar}
            path={t.yol}
            element={
              <Suspense fallback={<div style={{ minHeight: '100svh' }} />}>
                <TurSayfasi key={t.anahtar} tur={t.anahtar} />
              </Suspense>
            }
          />
        ))}
        <Route
          path="/yonetim"
          element={
            <Suspense fallback={<div className="container page muted">Yükleniyor…</div>}>
              <AdminPage />
            </Suspense>
          }
        />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
      {panel ? null : <Footer />}
    </>
  );
}

/**
 * Sayfa geçişi: adres değişince yeni sayfa tarayıcının View Transitions özelliğiyle yumuşakça gelir
 * (eskisi solarak çıkar, yenisi hafif yükselerek girer; CSS: styles/layout.css "Sayfa geçişi").
 * Desteklemeyen tarayıcıda sayfa doğrudan açılır; "hareketi azalt" açıkken yalnız solarak geçer (kayma yok).
 * Yalnız #bölüm değişince (aynı sayfada kaydırma) geçiş yapılmaz.
 */
function useTransitionLocation(): Location {
  const location = useLocation();
  const [shown, setShown] = useState(location);
  useEffect(() => {
    if (location.key === shown.key) return;
    const samePage = location.pathname === shown.pathname && location.search === shown.search;
    if (samePage || typeof document.startViewTransition !== 'function') {
      // oxlint-disable-next-line react/set-state-in-effect -- gösterilen sayfa adresi izler; geçişi tarayıcı yürütür
      setShown(location);
      return;
    }
    document.startViewTransition(() => {
      flushSync(() => setShown(location));
    });
  }, [location, shown]);
  // Yeni sayfa en üstten açılır (#bölüm adresi varsa o sayfa kendisi kaydırır). Layout effect:
  // geçişin yeni görüntüsü alınmadan önce çalışır, sayfa eski kaydırma konumunda görünmez.
  useLayoutEffect(() => {
    if (!shown.hash) window.scrollTo(0, 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown.pathname]);
  return shown;
}
