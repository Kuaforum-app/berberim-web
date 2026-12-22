import { cizimKur } from './ipekCizim';
import type { IpekCizim, Kare } from './ipekCizim';

export type IpekFoto = {
  src: string;
  odakGenis: [number, number];
  odakDar: [number, number];
  bantGenis: [number, number];
  bantDar: [number, number];
};

export type Ipek = {
  goster(i: number): void;
  topla(i: number): void;
  salin(acik: boolean): void;
  kapat(): void;
};

function makeCubicBezier(p1x: number, p1y: number, p2x: number, p2y: number): (x: number) => number {
  const cx = 3 * p1x;
  const bx = 3 * (p2x - p1x) - cx;
  const ax = 1 - cx - bx;
  const cy = 3 * p1y;
  const by = 3 * (p2y - p1y) - cy;
  const ay = 1 - cy - by;

  function sampleX(t: number): number {
    return ((ax * t + bx) * t + cx) * t;
  }
  function sampleY(t: number): number {
    return ((ay * t + by) * t + cy) * t;
  }
  function sampleDX(t: number): number {
    return (3 * ax * t + 2 * bx) * t + cx;
  }

  return function (x: number): number {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const err = sampleX(t) - x;
      if (Math.abs(err) < 1e-5) break;
      const d = sampleDX(t);
      if (Math.abs(d) < 1e-5) break;
      t -= err / d;
    }
    if (t < 0) t = 0;
    if (t > 1) t = 1;
    return sampleY(t);
  };
}

const easeSilk = makeCubicBezier(0.76, 0, 0.24, 1);

export function ipekBaslat(o: {
  tuval: HTMLCanvasElement;
  sahne: HTMLElement;
  fotolar: IpekFoto[];
  hazir(acik: boolean): void;
}): Ipek | null {
  const { tuval, sahne, fotolar, hazir } = o;
  const canvas = tuval;
  const genisEkran = window.matchMedia('(min-width: 900px)');

  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null;

  let cizim: IpekCizim | null = cizimKur(canvas);
  if (!cizim) return null;

  let destroyed = false;
  let contextLost = false;

  const resimler: HTMLImageElement[] = [];
  const yuklenen: boolean[] = [];
  for (let i = 0; i < fotolar.length; i++) {
    const img = new Image();
    img.src = fotolar[i].src;
    resimler[i] = img;
    yuklenen[i] = false;
    img.onload = () => {
      if (destroyed) return;
      yuklenen[i] = true;
      cizim?.yukle(i, img);
      if (i === 0) {
        hazir(true);
        revealStart = performance.now();
        revealActive = true;
        revealProgress = 0;
        requestRender();
      }
      if (istenen === i && toIndex !== i) {
        startTransition(i);
      }
    };
  }

  let istenen = 0;
  let activeIndex = 0;
  let fromIndex = 0;
  let toIndex = 0;
  let transActive = false;
  let transStart = 0;
  let transDuration = 1400;
  let transProgress = 1;
  let transDir = 1;
  let transSeed = 0.7;

  let revealActive = false;
  let revealStart = 0;
  const revealDuration = 1350;
  let revealProgress = 0;

  let salinimAcik = true;

  let bandActive = false;
  let bandStart = 0;
  const bandDuration = 900;
  let bandFrom = 0;
  let bandTo = 0;
  let bandMix = 0;

  let swayAmp = 0;
  let swayTarget = 0;
  let lastFrameTime = 0;
  let silkClock = 0;

  const MAX_TRAIL = 6;
  const TRAIL_LIFE = 0.58;
  const trailData = new Float32Array(MAX_TRAIL * 4);
  let trailCursor = 0;
  let lastPointerX = -1;
  let lastPointerY = -1;
  let lastPointerAdd = 0;

  let cachedBandRatio = 0.45;

  let rafId: number | null = null;

  function getBandRatio(): number {
    const value = getComputedStyle(sahne).getPropertyValue('--band-h');
    let raw = parseFloat(value);
    if (!Number.isFinite(raw)) raw = 260;
    const h = Math.max(sahne.clientHeight, 1);
    let ratio = raw / h;
    ratio = Math.min(1, Math.max(0.2, ratio));
    return ratio;
  }

  function resizeCanvas(): void {
    if (!cizim) return;
    const rect = sahne.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const canvasW = Math.max(1, Math.round(rect.width * dpr));
    const canvasH = Math.max(1, Math.round(rect.height * dpr));
    cachedBandRatio = getBandRatio();
    cizim.boyut(canvasW, canvasH);
  }

  function hasActiveTrail(): boolean {
    let any = false;
    for (let i = 0; i < MAX_TRAIL; i++) {
      const strength = trailData[i * 4 + 3];
      if (strength > 0.001) {
        const age = (silkClock - trailData[i * 4 + 2]) / TRAIL_LIFE;
        if (age >= 0 && age < 1.0) {
          any = true;
        } else {
          trailData[i * 4 + 3] = 0;
        }
      }
    }
    return any;
  }

  function computeSwayTarget(): number {
    return salinimAcik && !document.hidden ? 1 : 0;
  }

  function requestRender(): void {
    if (contextLost || document.hidden || destroyed || !cizim) return;
    if (rafId === null) {
      lastFrameTime = 0;
      rafId = window.requestAnimationFrame(renderFrame);
    }
  }

  function stopRenderLoop(): void {
    if (rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
    }
    lastFrameTime = 0;
  }

  function kareOlustur(): Kare | null {
    if (!yuklenen[fromIndex] || !yuklenen[toIndex]) return null;
    const imgF = resimler[fromIndex];
    const imgT = resimler[toIndex];
    const f = fotolar[fromIndex];
    const t = fotolar[toIndex];
    const genis = genisEkran.matches;
    return {
      kaynak: fromIndex,
      hedef: toIndex,
      kaynakBoy: [imgF.naturalWidth, imgF.naturalHeight],
      hedefBoy: [imgT.naturalWidth, imgT.naturalHeight],
      kaynakOdak: genis ? f.odakGenis : f.odakDar,
      hedefOdak: genis ? t.odakGenis : t.odakDar,
      kaynakBant: genis ? f.bantGenis : f.bantDar,
      hedefBant: genis ? t.bantGenis : t.bantDar,
      ilerleme: transProgress,
      yon: transDir,
      tohum: transSeed,
      acilis: revealProgress,
      bant: bandMix,
      bantOrani: cachedBandRatio,
      zaman: silkClock,
      salinim: swayAmp,
      iz: trailData,
    };
  }

  function startTransition(targetIndex: number, sure = 1400): void {
    const prevDisplay = transActive && transProgress < 0.5 ? fromIndex : toIndex;
    activeIndex = targetIndex;
    if (!contextLost && yuklenen[targetIndex] && cizim) {
      fromIndex = prevDisplay;
      toIndex = targetIndex;
      transDir = 1;
      transDuration = sure;
      transStart = performance.now();
      transProgress = 0;
      transSeed = (targetIndex + 1) * 1.37 + (transStart % 1000) * 0.001;
      transActive = true;
      requestRender();
    }
  }

  function renderFrame(now: number): void {
    if (contextLost || destroyed || !cizim) {
      rafId = null;
      return;
    }

    if (!lastFrameTime) lastFrameTime = now;
    const dt = Math.min((now - lastFrameTime) / 1000, 0.05);
    lastFrameTime = now;
    silkClock += dt;

    swayTarget = computeSwayTarget();
    const swayRate = dt * 2.4;
    if (swayAmp < swayTarget) {
      swayAmp = Math.min(swayTarget, swayAmp + swayRate);
    } else if (swayAmp > swayTarget) {
      swayAmp = Math.max(swayTarget, swayAmp - swayRate);
    }

    if (revealActive) {
      const rRaw = (now - revealStart) / revealDuration;
      if (rRaw >= 1) {
        revealProgress = 1;
        revealActive = false;
      } else {
        revealProgress = easeSilk(Math.max(0, rRaw));
      }
    }

    if (transActive) {
      const tRaw = (now - transStart) / transDuration;
      if (tRaw >= 1) {
        transProgress = 1;
        transActive = false;
        fromIndex = toIndex;
      } else {
        transProgress = easeSilk(Math.max(0, tRaw));
      }
    }

    if (bandActive) {
      const bRaw = (now - bandStart) / bandDuration;
      if (bRaw >= 1) {
        bandMix = bandTo;
        bandActive = false;
      } else {
        bandMix = bandFrom + (bandTo - bandFrom) * easeSilk(Math.max(0, bRaw));
      }
    }

    const k = kareOlustur();
    if (k) {
      cizim.ciz(k);
    }

    const stillMoving =
      transActive ||
      revealActive ||
      bandActive ||
      swayAmp > 0.001 ||
      swayTarget > 0.001 ||
      hasActiveTrail();
    if (stillMoving && !document.hidden) {
      rafId = window.requestAnimationFrame(renderFrame);
    } else {
      rafId = null;
      lastFrameTime = 0;
    }
  }

  function goster(i: number): void {
    if (destroyed) return;
    if (i === istenen) return;
    istenen = i;
    activeIndex = i;
    if (yuklenen[i]) {
      startTransition(i);
    }
  }

  function topla(i: number): void {
    if (destroyed) return;
    istenen = i;
    activeIndex = i;
    startTransition(i, 1150);
    bandFrom = bandMix;
    bandTo = 1;
    bandStart = performance.now();
    bandActive = true;
    salin(false);
    requestRender();
  }

  function salin(acik: boolean): void {
    if (destroyed) return;
    salinimAcik = acik;
    requestRender();
  }

  const pointerMoveListener = (e: PointerEvent): void => {
    if (contextLost || destroyed || !cizim) return;
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    if (document.hidden) return;

    const rect = sahne.getBoundingClientRect();
    if (
      e.clientY < rect.top ||
      e.clientY > rect.bottom ||
      e.clientX < rect.left ||
      e.clientX > rect.right
    ) {
      return;
    }

    const nx = (e.clientX - rect.left) / Math.max(rect.width, 1);
    const ny = (e.clientY - rect.top) / Math.max(rect.height, 1);

    const now = performance.now();
    if (lastPointerX < 0) {
      lastPointerX = nx;
      lastPointerY = ny;
      lastPointerAdd = now;
      return;
    }

    const dx = nx - lastPointerX;
    const dy = ny - lastPointerY;
    const dist = Math.sqrt(dx * dx + dy * dy);
    if (dist < 0.012 || now - lastPointerAdd < 32) return;

    lastPointerX = nx;
    lastPointerY = ny;
    lastPointerAdd = now;

    const strength = Math.min(1.0, Math.max(0.28, dist * 9.0));
    const base = trailCursor * 4;
    trailData[base] = nx;
    trailData[base + 1] = ny;
    trailData[base + 2] = silkClock;
    trailData[base + 3] = strength;
    trailCursor = (trailCursor + 1) % MAX_TRAIL;

    requestRender();
  };

  const visibilityListener = (): void => {
    if (document.hidden) {
      stopRenderLoop();
    } else {
      requestRender();
    }
  };

  const contextLostListener = (e: Event): void => {
    e.preventDefault();
    contextLost = true;
    stopRenderLoop();
    hazir(false);
  };

  const contextRestoredListener = (): void => {
    const yeni = cizimKur(canvas);
    if (!yeni) return;
    cizim = yeni;
    contextLost = false;
    for (let i = 0; i < resimler.length; i++) {
      if (yuklenen[i] && resimler[i]) {
        cizim.yukle(i, resimler[i]);
      }
    }
    revealProgress = 1;
    transProgress = 1;
    transActive = false;
    fromIndex = activeIndex;
    toIndex = activeIndex;
    hazir(true);
    requestRender();
  };

  const mediaChangeListener = (): void => {
    requestRender();
  };
  genisEkran.addEventListener('change', mediaChangeListener);

  const ro = new ResizeObserver(() => {
    resizeCanvas();
    if (!destroyed && cizim) {
      const k = kareOlustur();
      if (k) cizim.ciz(k);
    }
  });
  ro.observe(sahne);

  const pointerTarget = sahne.parentElement ?? sahne;
  pointerTarget.addEventListener('pointermove', pointerMoveListener, { passive: true });
  canvas.addEventListener('webglcontextlost', contextLostListener, false);
  canvas.addEventListener('webglcontextrestored', contextRestoredListener, false);
  document.addEventListener('visibilitychange', visibilityListener);

  function kapat(): void {
    destroyed = true;
    stopRenderLoop();
    ro.disconnect();
    document.removeEventListener('visibilitychange', visibilityListener);
    genisEkran.removeEventListener('change', mediaChangeListener);
    pointerTarget.removeEventListener('pointermove', pointerMoveListener);
    canvas.removeEventListener('webglcontextlost', contextLostListener);
    canvas.removeEventListener('webglcontextrestored', contextRestoredListener);
    if (cizim) {
      cizim.sil();
      cizim = null;
    }
  }

  return {
    goster,
    topla,
    salin,
    kapat,
  };
}
