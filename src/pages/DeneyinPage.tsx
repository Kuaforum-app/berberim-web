import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';

import '../styles/telefon.css';
import { useSeo, SITE_NAME } from '../core/seo';
import { kurulumHref } from '../core/kurulum';
import { prefersReducedMotion } from '../core/motion';
import { HIZMETLER, TUR_LABELS, TUR_LIST, type Tur } from '../core/ornekSayfa';

export function DeneyinPage() {
  useSeo({
    title: `Kendi sayfanızı görün · ${SITE_NAME}`,
    description: 'İşletmenizin adını yazın, müşterinizin göreceği sayfayı hemen görün.',
    path: '/deneyin',
  });

  const [ad, setAd] = useState('');
  const [tur, setTur] = useState<Tur>('kuafor');

  const nameInputRef = useRef<HTMLInputElement>(null);
  const fieldGroupRef = useRef<HTMLDivElement>(null);
  const coverStageRef = useRef<HTMLDivElement>(null);

  const keepInputAndCoverVisible = () => {
    if (!nameInputRef.current || document.activeElement !== nameInputRef.current) {
      return;
    }

    const vh = window.visualViewport ? window.visualViewport.height : window.innerHeight;
    const coverBottom = coverStageRef.current?.getBoundingClientRect().bottom ?? 0;

    if (coverBottom > vh && fieldGroupRef.current) {
      fieldGroupRef.current.scrollIntoView({
        block: 'start',
        behavior: prefersReducedMotion() ? 'auto' : 'smooth',
      });
    }
  };

  useEffect(() => {
    const viewport = window.visualViewport;
    if (viewport) {
      viewport.addEventListener('resize', keepInputAndCoverVisible);
    }

    return () => {
      if (viewport) {
        viewport.removeEventListener('resize', keepInputAndCoverVisible);
      }
    };
  }, []);

  const handleNameChange = (event: ChangeEvent<HTMLInputElement>) => {
    setAd(event.target.value.slice(0, 40));
  };

  const trimmed = ad.trim();
  const uzunluk = trimmed.length;

  let boyutSinifi = '';
  if (trimmed) {
    if (uzunluk <= 3) {
      boyutSinifi = 'size-s';
    } else if (uzunluk <= 18) {
      boyutSinifi = 'size-m';
    } else if (uzunluk <= 28) {
      boyutSinifi = 'size-l';
    } else {
      boyutSinifi = 'size-xl';
    }
  }

  const h1Sinif = trimmed
    ? `tl-biz-name-display has-value ${boyutSinifi}`
    : 'tl-biz-name-display';

  const hizmetler = HIZMETLER[tur];

  return (
    <main className='tl'>
      <section className='tl-try-section' aria-label='İşletme adınız'>
        <div className='tl-try-controls'>
          <div className='tl-type-selector' role='group' aria-label='Kuaför, Güzellik salonu, Masaj ve spa'>
            {TUR_LIST.map((t) => (
              <button
                key={t}
                type='button'
                className='tl-type-btn'
                data-type={t}
                aria-pressed={t === tur}
                onClick={() => setTur(t)}
              >
                {TUR_LABELS[t]}
              </button>
            ))}
          </div>

          <div ref={fieldGroupRef} className='tl-field-group'>
            <label htmlFor='biz-name-input' className='tl-field-label'>İşletme adınız</label>
            <input
              ref={nameInputRef}
              id='biz-name-input'
              className='tl-name-input'
              type='text'
              maxLength={40}
              value={ad}
              onChange={handleNameChange}
              placeholder='İşletmenizin adı'
              autoComplete='organization'
              enterKeyHint='done'
              onFocus={keepInputAndCoverVisible}
            />
          </div>
        </div>

        <article className='tl-preview-card' aria-label='İşletmenizin adı'>
          <div ref={coverStageRef} className='tl-cover-stage'>
            {TUR_LIST.map((t) => (
              <img
                key={t}
                className={t === tur ? 'tl-cover-photo is-active' : 'tl-cover-photo'}
                data-cover={t}
                src={`/media/tur-${t}.webp`}
                alt=''
                width={t === 'kuafor' ? 768 : 1280}
                height={t === 'kuafor' ? 1024 : 720}
              />
            ))}
            <div className='tl-cover-scrim' aria-hidden='true'></div>
            <div className='tl-cover-identity'>
              <h1 className={h1Sinif}>{trimmed || 'İşletmenizin adı'}</h1>
              <p className='tl-biz-type-display'>{TUR_LABELS[tur]}</p>
            </div>
          </div>

          <div className='tl-preview-body'>
            <ul className='tl-service-list'>
              {hizmetler.map((hizmet, index) => (
                <li key={index} className='tl-service-row'>
                  <span className='tl-service-name'>{hizmet.title}</span>
                  <span className='tl-service-duration'>{hizmet.meta}</span>
                </li>
              ))}
            </ul>

            <div className='tl-preview-cta' aria-hidden='true'>
              Randevu isteyin
            </div>
          </div>
        </article>

        <p className='tl-preview-note'>Örnek önizleme. Hizmet ve saatler temsilidir.</p>
        <a
          className='tl-setup-cta'
          href={kurulumHref(ad, TUR_LABELS[tur])}
          target='_blank'
          rel='noopener'
          data-cta='deneyin'
        >
          Bu sayfayı kurduralım
        </a>
      </section>
    </main>
  );
}
