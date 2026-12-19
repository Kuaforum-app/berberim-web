import { useEffect, useRef, useState } from 'react';
import type { TouchEvent as ReactTouchEvent } from 'react';
import { prefersReducedMotion } from '../core/motion';
import './PhoneTabs.css';

export type PhoneTabScreen = { label: string; img: string; width: number; height: number; alt: string };

const ADIM_SURE = 3500;
const MANUEL_BEKLEME = 10000;
const KAYDIRMA_ESIGI = 40;

type PhoneTabsApi = {
  goTo: (index: number, manual: boolean) => void;
  enter: () => void;
  leave: () => void;
  touchStart: (event: ReactTouchEvent<HTMLDivElement>) => void;
  touchEnd: (event: ReactTouchEvent<HTMLDivElement>) => void;
};

export function PhoneTabs({
  screens,
  groupLabel,
  startDelayMs = 0,
}: {
  screens: PhoneTabScreen[];
  groupLabel: string;
  startDelayMs?: number;
}) {
  const [active, setActive] = useState(0);
  const [cycle, setCycle] = useState(0);
  const [paused, setPaused] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const buttonRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const activeRef = useRef(0);
  const apiRef = useRef<PhoneTabsApi>({
    goTo: () => {},
    enter: () => {},
    leave: () => {},
    touchStart: () => {},
    touchEnd: () => {},
  });

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const totalCount = screens.length;
    if (totalCount === 0) return;

    const reduced = prefersReducedMotion();

    let currentIndex = activeRef.current % totalCount;
    let isVisible = false;
    let isHovered = false;
    let isManualHold = false;
    let stepTimer: number | null = null;
    let resumeTimer: number | null = null;
    let startDelayTimer: number | null = null;
    let stepStartedAt = 0;
    let remainingMs = ADIM_SURE;
    let touchStartX = 0;
    let touchStartY = 0;
    let trackingTouch = false;

    function clearStepTimer() {
      if (stepTimer !== null) {
        window.clearTimeout(stepTimer);
        stepTimer = null;
      }
    }

    function clearResumeTimer() {
      if (resumeTimer !== null) {
        window.clearTimeout(resumeTimer);
        resumeTimer = null;
      }
    }

    function clearStartDelayTimer() {
      if (startDelayTimer !== null) {
        window.clearTimeout(startDelayTimer);
        startDelayTimer = null;
      }
    }

    function syncBarState(startFresh: boolean) {
      if (startFresh && !reduced && isVisible && !isManualHold) {
        setCycle((c) => c + 1);
      }
    }

    function scheduleNext(delay: number) {
      clearStepTimer();
      if (reduced || !isVisible || isHovered || isManualHold) return;
      remainingMs = delay;
      stepStartedAt = Date.now();
      stepTimer = window.setTimeout(() => {
        stepTimer = null;
        if (document.hidden) {
          scheduleNext(ADIM_SURE);
          return;
        }
        goTo((currentIndex + 1) % totalCount, false);
      }, delay);
    }

    function beginAutoCycle() {
      clearStartDelayTimer();
      if (reduced || !isVisible || isManualHold) return;
      if (startDelayMs > 0) {
        startDelayTimer = window.setTimeout(() => {
          startDelayTimer = null;
          if (!isVisible || isManualHold || reduced) return;
          setPaused(isHovered);
          syncBarState(true);
          if (!isHovered) scheduleNext(ADIM_SURE);
        }, startDelayMs);
      } else {
        setPaused(isHovered);
        syncBarState(true);
        if (!isHovered) scheduleNext(ADIM_SURE);
      }
    }

    function goTo(index: number, manual: boolean) {
      currentIndex = ((index % totalCount) + totalCount) % totalCount;
      activeRef.current = currentIndex;
      setActive(currentIndex);

      clearStepTimer();
      clearStartDelayTimer();
      remainingMs = ADIM_SURE;

      if (manual) {
        isManualHold = true;
        clearResumeTimer();
        setPaused(false);
        syncBarState(false);

        if (!reduced) {
          resumeTimer = window.setTimeout(() => {
            resumeTimer = null;
            isManualHold = false;
            if (isVisible) {
              setPaused(isHovered);
              syncBarState(true);
              if (!isHovered) scheduleNext(ADIM_SURE);
            }
          }, MANUEL_BEKLEME);
        }
      } else {
        setPaused(isHovered);
        syncBarState(true);
        scheduleNext(ADIM_SURE);
      }
    }

    apiRef.current = {
      goTo,
      enter: () => {
        isHovered = true;
        if (!reduced && stepTimer !== null) {
          const elapsed = Date.now() - stepStartedAt;
          remainingMs = Math.max(120, remainingMs - elapsed);
          clearStepTimer();
        }
        setPaused(true);
      },
      leave: () => {
        isHovered = false;
        setPaused(false);
        if (!reduced && isVisible && !isManualHold && startDelayTimer === null) {
          if (remainingMs >= ADIM_SURE) {
            syncBarState(true);
            scheduleNext(ADIM_SURE);
          } else {
            scheduleNext(remainingMs);
          }
        }
      },
      touchStart: (event) => {
        if (!event.touches || event.touches.length !== 1) return;
        touchStartX = event.touches[0].clientX;
        touchStartY = event.touches[0].clientY;
        trackingTouch = true;
      },
      touchEnd: (event) => {
        if (!trackingTouch || !event.changedTouches || !event.changedTouches.length) return;
        trackingTouch = false;
        const dx = event.changedTouches[0].clientX - touchStartX;
        const dy = event.changedTouches[0].clientY - touchStartY;
        if (Math.abs(dx) > KAYDIRMA_ESIGI && Math.abs(dx) > Math.abs(dy)) {
          if (dx < 0) {
            goTo(currentIndex + 1, true);
          } else {
            goTo(currentIndex - 1, true);
          }
        }
      },
    };

    let observer: IntersectionObserver | null = null;

    if (!reduced) {
      observer = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            const nowVisible = entry.isIntersecting;
            if (nowVisible === isVisible) return;
            isVisible = nowVisible;
            if (isVisible) {
              beginAutoCycle();
            } else {
              clearStepTimer();
              clearStartDelayTimer();
              remainingMs = ADIM_SURE;
              setPaused(false);
              syncBarState(false);
            }
          });
        },
        { threshold: 0.35 },
      );
      observer.observe(root);
    }

    return () => {
      clearStepTimer();
      clearResumeTimer();
      clearStartDelayTimer();
      if (observer) observer.disconnect();
    };
  }, [screens.length, startDelayMs]);

  return (
    <div className="lp-vitrin" ref={rootRef}>
      <span className="lp-vitrin-hint">Dokunun, gezin</span>
      <div
        className="lp-vitrin-phone"
        onMouseEnter={() => apiRef.current.enter()}
        onMouseLeave={() => apiRef.current.leave()}
        onTouchStart={(event) => apiRef.current.touchStart(event)}
        onTouchEnd={(event) => apiRef.current.touchEnd(event)}
      >
        <div className="lp-vitrin-screen">
          <div className="lp-vitrin-track" style={{ transform: `translateX(-${active * 100}%)` }}>
            {screens.map((screen, i) => (
              <div className="lp-vitrin-slide" key={screen.label} aria-hidden={i !== active}>
                <img
                  src={screen.img}
                  width={screen.width}
                  height={screen.height}
                  alt={screen.alt}
                  loading={i === 0 ? 'eager' : 'lazy'}
                  decoding="async"
                />
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="lp-vitrin-nav" role="group" aria-label={groupLabel}>
        {screens.map((screen, i) => (
          <div
            className={`lp-vitrin-item${i === active ? ' is-active' : ''}${paused ? ' is-paused' : ''}`}
            key={screen.label}
          >
            <button
              type="button"
              className="lp-vitrin-btn"
              aria-pressed={i === active}
              ref={(el) => {
                buttonRefs.current[i] = el;
              }}
              onClick={() => apiRef.current.goTo(i, true)}
              onKeyDown={(event) => {
                let nextIdx: number | null = null;
                if (event.key === 'ArrowRight') {
                  nextIdx = (i + 1) % screens.length;
                } else if (event.key === 'ArrowLeft') {
                  nextIdx = (i - 1 + screens.length) % screens.length;
                } else if (event.key === 'Home') {
                  nextIdx = 0;
                } else if (event.key === 'End') {
                  nextIdx = screens.length - 1;
                }
                if (nextIdx !== null) {
                  event.preventDefault();
                  apiRef.current.goTo(nextIdx, true);
                  buttonRefs.current[nextIdx]?.focus();
                }
              }}
            >
              {screen.label}
            </button>
            <span className="lp-vitrin-bar" aria-hidden="true">
              <span className="lp-vitrin-bar-fill" key={`${active}-${cycle}`} />
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
