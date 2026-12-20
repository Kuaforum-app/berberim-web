import { useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../core/motion';

// Hero videosu: Gemini (Veo) ile üretilen karma salon sahnesi, ileri-geri döngü, sessiz (20 Ara).
const HERO_VIDEO: string | null = '/media/hero-video.mp4';

/** Hero arka planı: her zaman fotoğraf; video yalnız geniş ekranda ve hareket serbestken. */
export function HeroMedia() {
  const [photoFailed, setPhotoFailed] = useState(false);
  // Video yalnız geniş ekranda ve hareket serbestken; telefonda <video> hiç oluşmaz, dosya indirilmez.
  const [videoWanted] = useState(
    () => window.matchMedia('(min-width: 768px)').matches && !prefersReducedMotion(),
  );
  const [videoFailed, setVideoFailed] = useState(false);
  const [paused, setPaused] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const showVideo = HERO_VIDEO !== null && videoWanted && !videoFailed;

  // Sayfa gizlenince video durur; görünür olunca kullanıcı duraklatmadıysa devam eder.
  useEffect(() => {
    if (!showVideo) return;
    function onVisibilityChange() {
      const video = videoRef.current;
      if (!video) return;
      if (document.hidden) {
        video.pause();
      } else if (!paused) {
        void video.play().catch(() => {});
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => document.removeEventListener('visibilitychange', onVisibilityChange);
  }, [showVideo, paused]);

  function toggleVideo() {
    const video = videoRef.current;
    if (!video) return;
    if (paused) {
      setPaused(false);
      void video.play().catch(() => {});
    } else {
      setPaused(true);
      video.pause();
    }
  }

  return (
    <>
      <div className="lp-hero-media" aria-hidden="true">
        <div className="lp-hero-media-zoom">
          {photoFailed ? null : (
            <img
              className="lp-hero-photo"
              src="/media/hero.webp"
              srcSet="/media/hero-1280.webp 1280w, /media/hero.webp 1344w"
              sizes="100vw"
              alt=""
              fetchPriority="high"
              decoding="async"
              onError={() => setPhotoFailed(true)}
            />
          )}
          {showVideo ? (
            <video
              ref={videoRef}
              className="lp-hero-video"
              autoPlay
              muted
              loop
              playsInline
              preload="metadata"
              poster="/media/hero.webp"
              aria-hidden="true"
              onError={() => setVideoFailed(true)}
            >
              {HERO_VIDEO ? <source src={HERO_VIDEO} type="video/mp4" /> : null}
            </video>
          ) : null}
        </div>
      </div>
      {showVideo ? (
        <button
          type="button"
          className="lp-video-toggle"
          aria-pressed={paused}
          aria-label={paused ? 'Arka plan videosunu oynatın' : 'Arka plan videosunu duraklatın'}
          onClick={toggleVideo}
        >
          {paused ? (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d="M4.2 2.8a.75.75 0 0 1 1.13-.64l8.2 5.2a.75.75 0 0 1 0 1.28l-8.2 5.2A.75.75 0 0 1 4.2 13.2V2.8Z" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <rect x="3" y="2.5" width="3.5" height="11" rx="1" />
              <rect x="9.5" y="2.5" width="3.5" height="11" rx="1" />
            </svg>
          )}
        </button>
      ) : null}
    </>
  );
}
