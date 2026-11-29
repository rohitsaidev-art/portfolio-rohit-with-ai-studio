import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { CREASE_FALLBACK_DATA_URL } from './crumpleData';
import { DEFAULT_CRUMPLED_LETTER_DATA_URL } from './defaultLetterArtwork';
import {
  acquireSharedContext,
  animateProgress,
  parseColorRgba,
  releaseSharedContext,
  seededRand,
  type CrumpleSceneOptions,
  type SharedWebGLContext,
  type TweenTransition,
} from './crumpleEngine';

export type CrumpleFoldMode = 'none' | 'half' | 'thirds';
export type CrumpleTriggerMode = 'hover' | 'click' | 'inView' | 'scroll';
export type CrumpleStartState = 'crumpled' | 'flat';
export type CrumpleRatioPreset = '4:5' | '3:4' | '2:3' | '1:1' | '4:3' | '3:2';
export type CrumpleFinishPreset = 'matte' | 'satin' | 'gloss';

export interface CrumpledPaperImage {
  src: string;
  srcSet?: string;
  alt?: string;
  positionX?: string;
  positionY?: string;
}

export interface CrumpledPaperProps {
  /** Sheet image source string or responsive image object */
  image?: string | CrumpledPaperImage;
  /** Accessible description for the sheet */
  alt?: string;
  /** Pre-crumple letter fold crease pattern */
  fold?: CrumpleFoldMode;
  /** Optional link URL (when unfolding by hover or click navigation) */
  link?: string;
  /** Open link in new tab */
  newTab?: boolean;
  /** Interaction trigger mode */
  trigger?: CrumpleTriggerMode;
  /** Re-crumple when leaving viewport (inView trigger only) */
  replay?: boolean;
  /** Initial state when trigger === 'click' */
  startState?: CrumpleStartState;
  /** Animation timing / easing configuration */
  transition?: TweenTransition;
  /** Crumple shape seed (1 to 12) */
  shape?: number;
  /** Aspect ratio when height is auto */
  ratio?: CrumpleRatioPreset;
  /** Back of the sheet & border paper color */
  paper?: string;
  /** CSS-style padding border around the printed image (e.g. "0px", "14px") */
  border?: string | number;
  /** CSS-style corner radius (e.g. "0px", "12px") */
  radius?: string | number;
  /** How much the unfolded sheet remembers the crumple (0 to 100%) */
  creases?: number;
  /** Paper surface finish */
  finish?: CrumpleFinishPreset;
  /** Cursor raking light intensity (0 to 100%) */
  light?: number;
  /** Crumpled ball scale percentage (60 to 200%) */
  ballSize?: number;
  /** Cast drop-shadow RGBA color */
  shadow?: string;
  /** Keyboard focus ring color */
  focusColor?: string;
  /** Optional controlled normalized crumple progress (0 = flat, 1 = crumpled ball) */
  manualProgress?: number;
  /** Callback when paper unfolds */
  onUnfold?: () => void;
  /** Callback when paper crumples */
  onCrumple?: () => void;
  /** Custom wrapper style (width/height, etc.) */
  style?: React.CSSProperties;
}

export const DEFAULT_CRUMPLED_IMAGE = DEFAULT_CRUMPLED_LETTER_DATA_URL;
export const DEFAULT_CRUMPLED_ALT = 'Handwritten letter on ivory paper';

export const CRUMPLE_DEFAULT_TRANSITION: TweenTransition = {
  type: 'tween',
  duration: 1.2,
  ease: [0.3, 0, 0.2, 1],
  delay: 0,
};

const FINISH_GLOSS: Record<CrumpleFinishPreset, number> = {
  matte: 0.06,
  satin: 0.35,
  gloss: 0.8,
};

const FOLD_COUNT: Record<CrumpleFoldMode, number> = {
  none: 0,
  half: 1,
  thirds: 2,
};

const RATIO_VALUES: Record<CrumpleRatioPreset, number> = {
  '4:5': 0.8,
  '3:4': 0.75,
  '2:3': 2 / 3,
  '1:1': 1,
  '4:3': 4 / 3,
  '3:2': 1.5,
};

const DEFAULT_RAKE_ANGLE = 2.35;
const activeTouchSheets = new Set<() => void>();
const frameBudget = { frame: -1, spent: 0 };

function parseBoxValues(val: string | number | undefined): [number, number, number, number] {
  if (typeof val === 'number') return [val, val, val, val];
  if (typeof val !== 'string' || !val.trim()) return [0, 0, 0, 0];
  const nums = val
    .trim()
    .split(/\s+/)
    .map((s) => parseFloat(s) || 0);
  if (nums.length === 1) return [nums[0], nums[0], nums[0], nums[0]];
  if (nums.length === 2) return [nums[0], nums[1], nums[0], nums[1]];
  if (nums.length === 3) return [nums[0], nums[1], nums[2], nums[1]];
  return [nums[0], nums[1], nums[2], nums[3]];
}

function parsePercent(val: string | undefined, fallback: number): number {
  if (typeof val !== 'string') return fallback;
  const n = parseFloat(val);
  return Number.isFinite(n) ? Math.min(1, Math.max(0, n / 100)) : fallback;
}

function nextPow2Bucket(size: number): number {
  if (size <= 512) return 512;
  if (size <= 1024) return 1024;
  if (size <= 2048) return 2048;
  return 4096;
}

function resolveImageProp(
  image: CrumpledPaperProps['image'],
  altProp: string | undefined,
  targetSize: number
) {
  let src = DEFAULT_CRUMPLED_IMAGE;
  let alt = altProp || '';
  let focus: [number, number] = [0.5, 0.5];

  if (typeof image === 'string' && image) {
    src = image;
  } else if (image && typeof image === 'object' && image.src) {
    src = image.src;
    if (image.srcSet) {
      const candidate = image.srcSet
        .split(',')
        .map((part) => part.trim().split(/\s+/))
        .map(([url, w]) => ({ url, w: parseInt(w, 10) || 0 }))
        .filter((entry) => entry.url && entry.w > 0)
        .sort((a, b) => a.w - b.w)
        .find((entry) => entry.w >= targetSize);
      if (candidate) src = candidate.url;
    }
    focus = [parsePercent(image.positionX, 0.5), parsePercent(image.positionY, 0.5)];
    if (!alt && image.alt) alt = image.alt;
  } else {
    alt ||= DEFAULT_CRUMPLED_ALT;
  }

  return { src, alt, focus };
}

function foldGradient(foldCount: number): string {
  if (foldCount !== 1 && foldCount !== 2) return '';
  const top = 'rgba(0, 0, 0, 0.2)';
  const light = 'rgba(255, 255, 255, 0.16)';
  const clear = 'rgba(0, 0, 0, 0)';
  const groove = 'rgba(0, 0, 0, 0.85)';
  return foldCount === 1
    ? `linear-gradient(180deg, ${top} 0%, ${top} calc(50% - 1.5px), ${groove} 50%, ${light} calc(50% + 1.5px), ${light} 100%)`
    : `linear-gradient(180deg, ${top} 0%, ${top} calc(33.333% - 1.5px), ${groove} 33.333%, ${clear} calc(33.333% + 1.5px), ${clear} calc(66.667% - 1.5px), ${groove} 66.667%, ${light} calc(66.667% + 1.5px), ${light} 100%)`;
}

function shadowCss(shadow: string, height: number): string {
  const c = parseColorRgba(shadow, [0.1, 0.08, 0.05, 0.4]);
  const rgb = `${Math.round(c[0] * 255)}, ${Math.round(c[1] * 255)}, ${Math.round(c[2] * 255)}`;
  return `0 1px 2px rgba(${rgb}, ${(c[3] * 0.55).toFixed(3)}), 0 ${Math.round(height * 0.012) + 2}px ${Math.round(height * 0.05) + 6}px rgba(${rgb}, ${(c[3] * 0.45).toFixed(3)})`;
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(false);
  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);
  return reduced;
}

function useElementSize(ref: React.RefObject<HTMLDivElement | null>) {
  const [size, setSize] = useState({ w: 0, h: 0 });
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => {
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      setSize((prev) => (prev.w === w && prev.h === h ? prev : { w, h }));
    };
    measure();
    if (typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, [ref]);
  return size;
}

const SHEET_SCOPED_CSS = `.crumple-reveal-sheet{position:absolute;inset:0;display:block;outline:none;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none}.crumple-reveal-sheet:focus-visible{outline:2px solid var(--crumple-focus,#0A84FF);outline-offset:4px}`;

interface FallbackSheetProps {
  paper: string;
  radiusCss: string;
  shadowStyle: string;
  sides: [number, number, number, number];
  seed: number;
  src: string;
  focus: [number, number];
  creaseAmt: number;
  foldN: number;
}

function FallbackSheet({
  paper,
  radiusCss,
  shadowStyle,
  sides,
  seed,
  src,
  focus,
  creaseAmt,
  foldN,
}: FallbackSheetProps) {
  const flipX = seededRand(seed, 12) < 0.5 ? 1 : -1;
  const flipY = seededRand(seed, 13) < 0.5 ? 1 : -1;
  const grad = foldGradient(foldN);
  return (
    <div
      aria-hidden="true"
      style={{
        position: 'absolute',
        inset: 0,
        background: paper,
        borderRadius: radiusCss,
        boxShadow: shadowStyle,
        paddingTop: sides[0],
        paddingRight: sides[1],
        paddingBottom: sides[2],
        paddingLeft: sides[3],
        boxSizing: 'border-box',
        overflow: 'hidden',
        transform: `rotate(${(((seededRand(seed, 5) - 0.5) * 0.03 * 180) / Math.PI).toFixed(2)}deg)`,
      }}
    >
      <img
        src={src}
        alt=""
        draggable={false}
        style={{
          display: 'block',
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: `${focus[0] * 100}% ${focus[1] * 100}%`,
          pointerEvents: 'none',
        }}
      />
      {creaseAmt > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: grad
              ? `${grad}, url(${CREASE_FALLBACK_DATA_URL})`
              : `url(${CREASE_FALLBACK_DATA_URL})`,
            backgroundSize: '100% 100%',
            mixBlendMode: 'soft-light',
            opacity: creaseAmt,
            transform: foldN ? `scaleX(${flipX})` : `scale(${flipX}, ${flipY})`,
            pointerEvents: 'none',
          }}
        />
      )}
    </div>
  );
}

function ReducedFallbackView(props: CrumpledPaperProps) {
  const {
    image,
    alt,
    fold = 'thirds',
    link,
    newTab = false,
    shape = 1,
    ratio = '4:5',
    paper = '#F4F0E7',
    border = '0px',
    radius = '0px',
    creases = 60,
    shadow = 'rgba(28, 22, 14, 0.42)',
    focusColor = '#0A84FF',
    style,
  } = props;

  const containerRef = useRef<HTMLDivElement>(null);
  const measured = useElementSize(containerRef);
  const autoHeight = !style || style.height === undefined || style.height === 'auto';
  const ratioVal = RATIO_VALUES[ratio] || 0.8;
  const W = Math.max(1, measured.w || 300);
  const H = Math.max(1, autoHeight ? W / ratioVal : measured.h || W / ratioVal);
  const dpr = typeof window === 'undefined' ? 1 : Math.min(2, window.devicePixelRatio || 1);
  const resolved = resolveImageProp(image, alt, Math.round(Math.max(W, H) * dpr));
  const radiusCss = parseBoxValues(radius)
    .map((v) => `${v}px`)
    .join(' ');
  const trimmedLink = typeof link === 'string' ? link.trim() : '';

  const fallbackEl = (
    <FallbackSheet
      paper={paper}
      radiusCss={radiusCss}
      shadowStyle={shadowCss(shadow, H)}
      sides={parseBoxValues(border)}
      seed={Math.max(0, Math.round(shape) - 1)}
      src={resolved.src}
      focus={resolved.focus}
      creaseAmt={Math.max(0, Math.min(100, creases)) / 100}
      foldN={FOLD_COUNT[fold] || 0}
    />
  );

  return (
    <div
      ref={containerRef}
      style={
        {
          position: 'relative',
          width: 300,
          ...style,
          height: autoHeight ? H : style?.height,
          '--crumple-focus': focusColor,
        } as React.CSSProperties
      }
    >
      <style>{SHEET_SCOPED_CSS}</style>
      {trimmedLink ? (
        <a
          className="crumple-reveal-sheet"
          style={{ cursor: 'pointer', borderRadius: radiusCss }}
          href={trimmedLink}
          target={newTab ? '_blank' : undefined}
          rel={newTab ? 'noopener noreferrer' : undefined}
          aria-label={resolved.alt || undefined}
        >
          {fallbackEl}
        </a>
      ) : (
        <div
          className="crumple-reveal-sheet"
          style={{ cursor: 'default', borderRadius: radiusCss }}
          role="img"
          aria-label={resolved.alt || undefined}
        >
          {fallbackEl}
        </div>
      )}
    </div>
  );
}

let sheetCounter = 0;

function WebGLCrumpledPaper(props: CrumpledPaperProps) {
  const {
    image,
    alt,
    fold = 'thirds',
    link,
    newTab = false,
    trigger = 'hover',
    replay = true,
    startState = 'crumpled',
    transition = CRUMPLE_DEFAULT_TRANSITION,
    shape = 1,
    ratio = '4:5',
    paper = '#F4F0E7',
    border = '0px',
    radius = '0px',
    creases = 60,
    finish = 'satin',
    light = 60,
    ballSize = 140,
    shadow = 'rgba(28, 22, 14, 0.42)',
    focusColor = '#0A84FF',
    manualProgress,
    onUnfold,
    onCrumple,
    style,
  } = props;

  const autoHeight = !style || style.height === undefined || style.height === 'auto';
  const containerRef = useRef<HTMLDivElement>(null);
  const measured = useElementSize(containerRef);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const ctxRef = useRef<SharedWebGLContext | null>(null);
  const keyRef = useRef('');
  const loadedSrcRef = useRef('');
  if (!keyRef.current) keyRef.current = `sheet${++sheetCounter}`;

  const [revealed, setRevealed] = useState(false);
  const [fallbackActive, setFallbackActive] = useState(false);
  const [isFlatState, setIsFlatState] = useState(() => trigger === 'click' && startState === 'flat');
  const [ctxEpoch, setCtxEpoch] = useState(0);

  const initialP =
    manualProgress !== undefined
      ? Math.max(0, Math.min(1, manualProgress))
      : trigger === 'click' && startState === 'flat'
        ? 0
        : 1;

  const animRef = useRef<{
    p: number;
    target: number;
    anim: { stop: () => void } | null;
    rake: number;
    rakeAngle: number;
    lift: number;
  }>({
    p: initialP,
    target: initialP,
    anim: null,
    rake: 0,
    rakeAngle: DEFAULT_RAKE_ANGLE,
    lift: 0,
  });

  const loopRef = useRef({
    raf: 0,
    last: 0,
    visible: typeof IntersectionObserver === 'undefined',
    waiting: false,
    revealed: false,
    dirty: false,
    animating: false,
    px: 0,
    py: 0,
    near: false,
    hovered: false,
  });

  const ratioVal = RATIO_VALUES[ratio] || 0.8;
  const W = Math.max(1, measured.w || 300);
  const H = Math.max(1, autoHeight ? W / ratioVal : measured.h || W / ratioVal);
  const margin = Math.round(Math.max(W, H) * 0.35);
  const dpr = typeof window === 'undefined' ? 1 : Math.min(2, window.devicePixelRatio || 1);
  const resolved = resolveImageProp(image, alt, Math.round(Math.max(W, H) * dpr));
  const sides = parseBoxValues(border);
  const radii = parseBoxValues(radius);
  const lightAmt = Math.max(0, Math.min(100, light)) / 100;
  const creaseAmt = Math.max(0, Math.min(100, creases)) / 100;
  const foldN = FOLD_COUNT[fold] || 0;
  const seed = Math.max(0, Math.round(shape) - 1);

  const sceneOpts: CrumpleSceneOptions = {
    width: W,
    height: H,
    margin,
    dpr,
    creases: creaseAmt,
    creaseAngle: 48,
    lift: 0.004,
    ballSize: Math.max(60, Math.min(200, ballSize)) / 100,
    paper,
    gloss: FINISH_GLOSS[finish] ?? 0.35,
    grain: 1,
    rakeElev: 0.32,
    inset: sides,
    radii,
    shadow: shadow || 'rgba(0,0,0,0)',
    shadowAmt: 1.25,
    ao: 1,
    show: 0.5,
    keyDir: [-0.2635, 0.3387, 0.9033],
    fillDir: [0.722, -0.309, 0.619],
    seed: 7,
  };

  const stateSnapshotRef = useRef({
    sceneOpts,
    resolved,
    lightAmt,
    trigger,
    foldN,
    seed,
    W,
    H,
    manualProgress,
  });
  stateSnapshotRef.current = {
    sceneOpts,
    resolved,
    lightAmt,
    trigger,
    foldN,
    seed,
    W,
    H,
    manualProgress,
  };

  const buildRenderItem = () => {
    const { resolved: res, foldN: fn, seed: sd, W: w, H: h } = stateSnapshotRef.current;
    const st = animRef.current;
    return {
      key: keyRef.current,
      x: 0,
      y: 0,
      w,
      h,
      progress: st.p,
      tiltAxis: seededRand(sd, 1) * Math.PI * 2,
      tilt: (0.3 + 0.55 * seededRand(sd, 2)) * (seededRand(sd, 3) < 0.5 ? -1 : 1),
      spin: seededRand(sd, 4) * Math.PI * 2,
      flatRot: (seededRand(sd, 5) - 0.5) * 0.03,
      offX: (seededRand(sd, 6) - 0.5) * 0.08,
      offY: (seededRand(sd, 7) - 0.5) * 0.06,
      curl: [
        seededRand(sd, 8),
        seededRand(sd, 9),
        seededRand(sd, 10),
        seededRand(sd, 11),
      ].map((v) => v * v),
      rake: st.rake,
      rakeAngle: st.rakeAngle,
      focus: res.focus,
      flip: [seededRand(sd, 12) < 0.5 ? 0 : 1, seededRand(sd, 13) < 0.5 ? 0 : 1] as [number, number],
      hoverLift: st.lift,
      fold: fn,
      foldJitter: [
        seededRand(sd, 14) * 2 - 1,
        seededRand(sd, 15) * 2 - 1,
        seededRand(sd, 16) * 2 - 1,
      ] as [number, number, number],
    };
  };

  const drawFrame = () => {
    const ctx = ctxRef.current;
    const canvas = canvasRef.current;
    if (ctx && !ctx.lost && canvas && measured.w && loopRef.current.visible) {
      try {
        const { pw, ph } = ctx.scene.render(stateSnapshotRef.current.sceneOpts, [buildRenderItem()]);
        if (canvas.width !== pw || canvas.height !== ph) {
          canvas.width = pw;
          canvas.height = ph;
        }
        const ctx2d = canvas.getContext('2d');
        if (!ctx2d) return;
        ctx2d.clearRect(0, 0, pw, ph);
        ctx2d.drawImage(ctx.canvas, 0, ctx.canvas.height - ph, pw, ph, 0, 0, pw, ph);
      } catch {
        setFallbackActive(true);
      }
    }
  };
  const drawFrameRef = useRef(drawFrame);
  drawFrameRef.current = drawFrame;

  const scheduleDraw = () => {
    const loop = loopRef.current;
    loop.dirty = true;
    if (loop.raf || typeof window === 'undefined' || !loop.visible) return;
    loop.last = performance.now();

    const tick = (now: number) => {
      if (!loop.visible) {
        loop.raf = 0;
        return;
      }
      const dt = Math.min(0.05, (now - loop.last) / 1000);
      loop.last = now;

      const { lightAmt: la, trigger: trig, W: w, H: h, manualProgress: mp } = stateSnapshotRef.current;
      const animState = animRef.current;
      const rakeBlend = 1 - Math.exp(-dt * 7);
      let active = false;

      let targetAngle = DEFAULT_RAKE_ANGLE;
      let targetRake = la * 0.45;
      if (loop.near) {
        const dx = loop.px - w / 2;
        const dy = loop.py - h / 2;
        targetAngle = Math.atan2(-dy, dx);
        const distNorm = Math.hypot(dx, dy) / Math.hypot(w, h);
        targetRake = la * (0.45 + 0.55 * Math.max(0, 1 - distNorm));
      }
      let dAngle = targetAngle - animState.rakeAngle;
      dAngle = Math.atan2(Math.sin(dAngle), Math.cos(dAngle));
      animState.rakeAngle += dAngle * rakeBlend;
      animState.rake += (targetRake - animState.rake) * rakeBlend;
      if (Math.abs(dAngle) > 0.002 || Math.abs(targetRake - animState.rake) > 0.002) active = true;

      const targetLift = loop.hovered && (trig === 'hover' || trig === 'click') ? 1 : 0;
      animState.lift += (targetLift - animState.lift) * (1 - Math.exp(-dt * 6));
      if (Math.abs(targetLift - animState.lift) > 0.002) active = true;
      else animState.lift = targetLift;

      if (animState.anim) active = true;

      if (mp !== undefined) {
        animState.p = Math.max(0, Math.min(1, mp));
      } else if (trig === 'scroll') {
        const diff = animState.target - animState.p;
        animState.p += diff * (1 - Math.exp(-dt * 9));
        if (Math.abs(diff) > 5e-4) active = true;
        else animState.p = animState.target;
      }

      const scene = ctxRef.current?.scene;
      let pendingCrease = false;
      if (scene && (loop.waiting || loop.revealed)) {
        const opts = stateSnapshotRef.current.sceneOpts;
        if (!scene.creaseReady(w, h, opts.dpr, opts.seed)) {
          scene.pumpCrease(8, now);
          if (scene.creaseReady(w, h, opts.dpr, opts.seed)) loop.dirty = true;
          else pendingCrease = true;
        }
      }

      const isFading = !!scene && scene.fading(keyRef.current);
      if (loop.waiting) {
        if (frameBudget.frame !== now) {
          frameBudget.frame = now;
          frameBudget.spent = 0;
        }
        if (scene && !pendingCrease && frameBudget.spent < 12) {
          const tStart = performance.now();
          loop.waiting = false;
          loop.revealed = true;
          drawFrameRef.current();
          setRevealed(true);
          frameBudget.spent += performance.now() - tStart;
        }
      } else if (loop.revealed && (active || isFading || loop.animating || loop.dirty)) {
        drawFrameRef.current();
      }

      loop.dirty = false;
      loop.animating = active || isFading;
      if ((loop.animating || pendingCrease || (loop.waiting && !!scene)) && loop.visible) {
        loop.raf = requestAnimationFrame(tick);
      } else {
        loop.raf = 0;
      }
    };

    loop.raf = requestAnimationFrame(tick);
  };
  const scheduleDrawRef = useRef(scheduleDraw);
  scheduleDrawRef.current = scheduleDraw;

  // Acquire WebGL2 shared context
  useEffect(() => {
    let cancelled = false;
    let acquired: SharedWebGLContext | null = null;
    const onLost = () => setFallbackActive(true);

    acquireSharedContext()
      .then((ctx) => {
        if (cancelled) {
          releaseSharedContext(ctx);
          return;
        }
        acquired = ctx;
        ctxRef.current = ctx;
        ctx.listeners.add(onLost);
        animRef.current.rake = stateSnapshotRef.current.lightAmt * 0.45;
        setCtxEpoch((v) => v + 1);
      })
      .catch(() => {
        if (!cancelled) setFallbackActive(true);
      });

    return () => {
      cancelled = true;
      const loop = loopRef.current;
      if (loop.raf) cancelAnimationFrame(loop.raf);
      loop.raf = 0;
      animRef.current.anim?.stop();
      if (acquired) {
        acquired.listeners.delete(onLost);
        if (!acquired.lost) acquired.scene.removeItem(keyRef.current);
        releaseSharedContext(acquired);
      }
      ctxRef.current = null;
      loop.waiting = false;
      loop.revealed = false;
      loadedSrcRef.current = '';
      setRevealed(false);
    };
  }, []);

  // Load / resize printed paper image texture
  const texBucket = nextPow2Bucket(Math.round(Math.max(W, H) * dpr));
  useEffect(() => {
    if (fallbackActive || !ctxEpoch || !ctxRef.current) return;
    let cancelled = false;
    let applied = false;
    const src = resolved.src;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    img.src = src;

    const markReady = () => {
      if (cancelled || applied) return;
      applied = true;
      if (!loopRef.current.revealed) loopRef.current.waiting = true;
      scheduleDrawRef.current();
    };

    const upload = (source: TexImageSource) => {
      if (cancelled || !ctxRef.current) return;
      const sameImage = loadedSrcRef.current === src.split('?')[0];
      try {
        ctxRef.current.scene.setImage(keyRef.current, source, !sameImage);
        loadedSrcRef.current = src.split('?')[0];
      } catch {
        setFallbackActive(true);
      }
      applied = false;
      markReady();
    };

    const handleLoaded = () => {
      if (cancelled || !ctxRef.current) return;
      const nw = img.naturalWidth || 1;
      const nh = img.naturalHeight || 1;
      const maxTex = ctxRef.current.scene.maxTexture;
      const ratioFit = Math.min(texBucket, maxTex) / Math.max(nw, nh);
      if (ratioFit >= 0.8 && Math.max(nw, nh) <= maxTex) {
        upload(img);
        return;
      }
      const dw = Math.max(1, Math.round(nw * ratioFit));
      const dh = Math.max(1, Math.round(nh * ratioFit));
      const drawCanvasFallback = () => {
        if (cancelled) return;
        const c = document.createElement('canvas');
        c.width = dw;
        c.height = dh;
        const c2 = c.getContext('2d');
        if (!c2) {
          upload(img);
          return;
        }
        c2.imageSmoothingQuality = 'high';
        c2.drawImage(img, 0, 0, dw, dh);
        upload(c);
      };

      if (typeof createImageBitmap !== 'function') {
        drawCanvasFallback();
        return;
      }

      const resizeOpts: ImageBitmapOptions = {
        resizeWidth: dw,
        resizeHeight: dh,
        resizeQuality: 'high',
        premultiplyAlpha: 'none',
      };
      const checkBitmap = (bm: ImageBitmap) => {
        const ok = bm.width <= dw + 1;
        if (ok) upload(bm);
        bm.close();
        if (!ok) throw new Error('resize unsupported');
      };

      fetch(src)
        .then((res) => (res.ok ? res.blob() : Promise.reject(new Error('fetch failed'))))
        .then((blob) => (cancelled ? undefined : createImageBitmap(blob, resizeOpts).then(checkBitmap)))
        .catch(() => (cancelled ? undefined : createImageBitmap(img, resizeOpts).then(checkBitmap)))
        .catch(drawCanvasFallback);
    };

    if (img.decode) img.decode().then(handleLoaded, () => (cancelled ? null : markReady()));
    else img.onload = handleLoaded;

    const timeout = window.setTimeout(markReady, 1200);
    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, [resolved.src, texBucket, fallbackActive, ctxEpoch]);

  useEffect(() => {
    scheduleDrawRef.current();
  });

  const animateTo = (target: number, extraDelay = 0) => {
    if (manualProgress !== undefined) return;
    const st = animRef.current;
    if (st.target === target && (st.anim || st.p === target)) return;
    st.target = target;
    st.anim?.stop();
    st.anim = null;
    if (target === 0) onUnfold?.();
    else onCrumple?.();
    setIsFlatState(target === 0);

    const tr = transition && typeof transition === 'object' ? transition : CRUMPLE_DEFAULT_TRANSITION;
    st.anim = animateProgress(st.p, target, {
      ...tr,
      delay: (tr.delay || 0) + extraDelay,
      onUpdate: (v) => {
        st.p = Math.min(1, Math.max(0, v));
      },
      onComplete: () => {
        st.p = target;
        st.anim = null;
        scheduleDrawRef.current();
      },
    });
    scheduleDrawRef.current();
  };

  const snapTo = (target: number) => {
    const st = animRef.current;
    st.anim?.stop();
    st.anim = null;
    st.target = target;
    st.p = target;
    setIsFlatState(target === 0);
  };

  const animateToRef = useRef(animateTo);
  const snapToRef = useRef(snapTo);
  animateToRef.current = animateTo;
  snapToRef.current = snapTo;

  useEffect(() => {
    if (manualProgress !== undefined) {
      snapToRef.current(Math.max(0, Math.min(1, manualProgress)));
    } else if (trigger === 'click') {
      snapToRef.current(startState === 'flat' ? 0 : 1);
    } else if (trigger === 'hover') {
      snapToRef.current(1);
    }
    scheduleDrawRef.current();
  }, [trigger, startState, manualProgress]);

  const onVisibleScrollSyncRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    const el = containerRef.current;
    const loop = loopRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      loop.visible = true;
      scheduleDrawRef.current();
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        const last = entries[entries.length - 1];
        const wasVisible = loop.visible;
        loop.visible = last.isIntersecting;
        if (loop.visible && !wasVisible) {
          onVisibleScrollSyncRef.current?.();
          scheduleDrawRef.current();
        } else if (!loop.visible && loop.raf) {
          cancelAnimationFrame(loop.raf);
          loop.raf = 0;
        }
      },
      { rootMargin: '200px 0px 200px 0px' }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      loop.visible = false;
    };
  }, []);

  useEffect(() => {
    if (trigger !== 'inView' || manualProgress !== undefined) return;
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    let timer = 0;
    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const vh = window.innerHeight || 1;
          if (entry.intersectionRatio >= 0.35 || entry.intersectionRect.height >= vh * 0.45) {
            window.clearTimeout(timer);
            timer = window.setTimeout(() => animateToRef.current(0), 120);
          } else if (!entry.isIntersecting && replay) {
            window.clearTimeout(timer);
            snapToRef.current(1);
          }
        }
      },
      { threshold: [0, 0.2, 0.35, 0.6] }
    );
    io.observe(el);
    return () => {
      window.clearTimeout(timer);
      io.disconnect();
    };
  }, [trigger, replay, manualProgress]);

  useEffect(() => {
    if (trigger !== 'scroll' || manualProgress !== undefined) return;
    const el = containerRef.current;
    if (!el) return;
    const computeScrollTarget = () => {
      const rect = el.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const normY = (rect.top + rect.height / 2) / vh;
      let val = (Math.abs(normY - 0.5) * 2 - 0.2) / 0.7;
      val = val < 0 ? 0 : val > 1 ? 1 : val;
      animRef.current.target = val * val * (3 - 2 * val);
    };
    const onScroll = () => {
      if (loopRef.current.visible) {
        computeScrollTarget();
        scheduleDrawRef.current();
      }
    };
    onVisibleScrollSyncRef.current = () => {
      computeScrollTarget();
      animRef.current.p = animRef.current.target;
    };
    computeScrollTarget();
    animRef.current.p = animRef.current.target;
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      onVisibleScrollSyncRef.current = null;
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [trigger, manualProgress]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      const loop = loopRef.current;
      if (!loop.visible) {
        loop.near = false;
        return;
      }
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const px = e.clientX - rect.left;
      const py = e.clientY - rect.top;
      const reach = Math.max(rect.width, rect.height) * 0.6;
      const near = px > -reach && py > -reach && px < rect.width + reach && py < rect.height + reach;
      if (near || loop.near) {
        loop.near = near;
        loop.px = px;
        loop.py = py;
        scheduleDrawRef.current();
      }
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });
    return () => window.removeEventListener('pointermove', onPointerMove);
  }, []);

  const recrumpleOnOtherTouchRef = useRef(() => {});
  useEffect(() => {
    const fn = () => {
      if (animRef.current.target === 0) animateToRef.current(1);
    };
    recrumpleOnOtherTouchRef.current = fn;
    activeTouchSheets.add(fn);
    return () => {
      activeTouchSheets.delete(fn);
    };
  }, []);

  const lastPointerTypeRef = useRef('mouse');
  const trimmedLink = typeof link === 'string' ? link.trim() : '';
  const hasLink = trimmedLink.length > 0;
  const isClickTrigger = trigger === 'click';
  const radiusCss = radii.map((v) => `${v}px`).join(' ');

  const interactionHandlers: React.HTMLAttributes<HTMLElement> = {
    onPointerDown: (e) => {
      lastPointerTypeRef.current = e.pointerType;
    },
    onPointerEnter: (e) => {
      if (e.pointerType !== 'touch') {
        loopRef.current.hovered = true;
        if (trigger === 'hover') animateToRef.current(0);
        scheduleDrawRef.current();
      }
    },
    onPointerLeave: (e) => {
      if (e.pointerType === 'touch') return;
      loopRef.current.hovered = false;
      const hasFocusVisible =
        typeof document !== 'undefined' &&
        document.activeElement === e.currentTarget &&
        e.currentTarget.matches(':focus-visible');
      if (trigger === 'hover' && !hasFocusVisible) animateToRef.current(1);
      scheduleDrawRef.current();
    },
    onFocus: (e) => {
      let focusVisible = true;
      try {
        focusVisible = e.currentTarget.matches(':focus-visible');
      } catch {
        focusVisible = lastPointerTypeRef.current !== 'touch';
      }
      if (trigger === 'hover' && focusVisible) animateToRef.current(0);
    },
    onBlur: () => {
      if (trigger === 'hover' && !loopRef.current.hovered) animateToRef.current(1);
    },
    onClick: (e) => {
      const isCrumpled = animRef.current.target === 1;
      const touchHover = trigger === 'hover' && lastPointerTypeRef.current === 'touch';
      if (trigger === 'click' || touchHover) {
        if (hasLink && !isCrumpled) return;
        e.preventDefault();
        if (touchHover && isCrumpled) {
          activeTouchSheets.forEach((cb) => {
            if (cb !== recrumpleOnOtherTouchRef.current) cb();
          });
        }
        animateToRef.current(isCrumpled ? 0 : 1);
      }
    },
    onKeyDown: (e) => {
      if (trigger === 'click' && !hasLink && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        animateToRef.current(animRef.current.target === 1 ? 0 : 1);
      }
    },
  };

  const fallbackView = fallbackActive ? (
    <FallbackSheet
      paper={paper}
      radiusCss={radiusCss}
      shadowStyle={shadowCss(shadow, H)}
      sides={sides}
      seed={seed}
      src={resolved.src}
      focus={resolved.focus}
      creaseAmt={creaseAmt}
      foldN={foldN}
    />
  ) : null;

  return (
    <div
      ref={containerRef}
      style={
        {
          position: 'relative',
          width: 300,
          ...style,
          height: autoHeight ? H : style?.height,
          '--crumple-focus': focusColor,
        } as React.CSSProperties
      }
    >
      <style>{SHEET_SCOPED_CSS}</style>
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        style={{
          position: 'absolute',
          left: -margin,
          top: -margin,
          width: W + margin * 2,
          height: H + margin * 2,
          pointerEvents: 'none',
          opacity: revealed && !fallbackActive ? 1 : 0,
          transition: 'opacity 0.35s ease',
          display: fallbackActive ? 'none' : 'block',
        }}
      />
      {hasLink ? (
        <a
          className="crumple-reveal-sheet"
          style={{ cursor: 'pointer', borderRadius: radiusCss }}
          href={trimmedLink}
          target={newTab ? '_blank' : undefined}
          rel={newTab ? 'noopener noreferrer' : undefined}
          aria-label={resolved.alt || undefined}
          {...(interactionHandlers as React.AnchorHTMLAttributes<HTMLAnchorElement>)}
        >
          {fallbackView}
        </a>
      ) : isClickTrigger ? (
        <div
          className="crumple-reveal-sheet"
          style={{ cursor: 'pointer', borderRadius: radiusCss }}
          role="button"
          tabIndex={0}
          aria-label={(isFlatState ? 'Crumple' : 'Unfold') + (resolved.alt ? `: ${resolved.alt}` : ' image')}
          {...(interactionHandlers as React.HTMLAttributes<HTMLDivElement>)}
        >
          {fallbackView}
        </div>
      ) : (
        <div
          className="crumple-reveal-sheet"
          style={{ cursor: 'default', borderRadius: radiusCss }}
          role="img"
          aria-label={resolved.alt || undefined}
          tabIndex={trigger === 'hover' ? 0 : undefined}
          {...(interactionHandlers as React.HTMLAttributes<HTMLDivElement>)}
        >
          {fallbackView}
        </div>
      )}
    </div>
  );
}

export function CrumpledPaper(props: CrumpledPaperProps) {
  const reduced = usePrefersReducedMotion();
  return reduced ? <ReducedFallbackView {...props} /> : <WebGLCrumpledPaper {...props} />;
}
