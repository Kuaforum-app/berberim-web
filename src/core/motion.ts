/**
 * Sayfa hareketi: yumuşak kaydırma (Lenis) + kaydırdıkça beliren bölümler (GSAP ScrollTrigger).
 *
 * Kurallar:
 * - Tek ritim: bütün hareketler aynı eğriyi (EASE) ve aynı süreyi (DURATION) kullanır.
 * - Her bölümde tek hareket: işaretli öğe (data-reveal) bir kez, hafifçe yukarı kayarak belirir.
 * - Tanıtım sayfasında ayrıca: [data-count] sayaç, [data-hscroll] kaydırmaya sabitlenen yatay şerit.
 * - Yalnız tanıtım/karşılama sayfalarında çağrılır. Randevu akışına (işletme sayfası, randevu sayfası)
 *   EKLENMEZ: orada müşteri mobil veriyle tek iş yapmaya gelir, telefonun kendi kaydırması en iyisidir.
 * - Kütüphaneler ilk kullanımda indirilir (dinamik import); randevu sayfaları bu yükü taşımaz.
 * - "Hareketi azalt" sistem ayarı açıksa kayma, yumuşak kaydırma ve sabitlenen şerit kapanır; bölümler
 *   yalnız solarak belirir (yer değiştirmeyen solma bu ayarla uyumludur).
 */
export const EASE = 'power3.out';
export const DURATION = 0.7;

const READY_CLASS = 'motion-on';

export function prefersReducedMotion(): boolean {
  return typeof window === 'undefined' || window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * `root` içindeki [data-reveal] öğelerini canlandırır ve yumuşak kaydırmayı açar.
 * Dönen fonksiyon her şeyi geri alır (sayfadan çıkarken çağrılır).
 */
export function startPageMotion(root: HTMLElement): () => void {
  const reduced = prefersReducedMotion();

  const html = document.documentElement;
  // Öğeler, kütüphane inene kadar CSS ile gizlenir (önce görünüp sonra kaybolma titremesi olmasın)
  html.classList.add(READY_CLASS);
  let cancelled = false;
  let cleanup = () => {};
  // Kütüphane inmezse (zayıf bağlantı) içerik gizli kalmasın
  const failsafe = window.setTimeout(() => html.classList.remove(READY_CLASS), 2500);

  void Promise.all([import('gsap'), import('gsap/ScrollTrigger'), import('lenis'), import('lenis/dist/lenis.css')])
    .then(([{ gsap }, { ScrollTrigger }, { default: Lenis }]) => {
      window.clearTimeout(failsafe);
      if (cancelled) return;
      gsap.registerPlugin(ScrollTrigger);

      // Yumuşak kaydırma yalnız hareket serbestken (kaydırmayı ele almak da bir harekettir)
      const lenis = reduced ? null : new Lenis();
      lenis?.on('scroll', ScrollTrigger.update);
      const tick = (time: number) => lenis?.raf(time * 1000);
      gsap.ticker.add(tick);
      gsap.ticker.lagSmoothing(0);

      const ctx = gsap.context(() => {
        gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((el) => {
          gsap.fromTo(
            el,
            { autoAlpha: 0, y: reduced ? 0 : 24 },
            { autoAlpha: 1, y: 0, duration: DURATION, ease: EASE, scrollTrigger: { trigger: el, start: 'top 90%', once: true } },
          );
        });

        gsap.utils.toArray<HTMLElement>('[data-count]').forEach((el) => {
          const hedef = Number(el.dataset.count);
          if (Number.isNaN(hedef)) return;
          const o = { v: 0 };
          gsap.to(o, {
            v: hedef,
            duration: 1.6,
            ease: EASE,
            onStart: () => {
              el.textContent = '0';
            },
            onUpdate: () => {
              el.textContent = Math.round(o.v).toLocaleString('tr-TR');
            },
            scrollTrigger: { trigger: el, start: 'top 85%', once: true },
          });
        });

        gsap.utils.toArray<HTMLElement>('[data-hscroll]').forEach((kap) => {
          if (reduced) return;
          const track = kap.querySelector<HTMLElement>('[data-hscroll-track]');
          if (!track) return;
          const mesafe = () => Math.max(0, track.scrollWidth - kap.clientWidth);
          if (mesafe() <= 0) return;
          kap.classList.add('hscroll-on');
          gsap.to(track, {
            x: () => -mesafe(),
            ease: 'none',
            scrollTrigger: {
              trigger: kap,
              start: 'top top',
              end: () => '+=' + mesafe(),
              pin: true,
              scrub: 1,
              invalidateOnRefresh: true,
            },
          });
        });
      }, root);
      // Başlangıç durumunu artık GSAP tutuyor; CSS gizlemesi kalkabilir
      html.classList.remove(READY_CLASS);

      cleanup = () => {
        ctx.revert();
        gsap.ticker.remove(tick);
        lenis?.destroy();
      };
    })
    .catch(() => {
      window.clearTimeout(failsafe);
      html.classList.remove(READY_CLASS);
    });

  return () => {
    cancelled = true;
    window.clearTimeout(failsafe);
    html.classList.remove(READY_CLASS);
    cleanup();
  };
}
