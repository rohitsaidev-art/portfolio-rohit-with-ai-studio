import { PROJECTS } from '../data/projects';

export type PreloaderVariantId =
  | 'optical-focus'
  | 'typographic-aperture'
  | 'horizon-silk'
  | 'squircle-morph'
  | 'atmospheric-wash';

export type PreloaderEasingId = 'apple-decel' | 'expo-silk' | 'drawer-soft';

export type PreloaderNetworkSim = 'cached' | 'typical' | 'slow-3g';

export interface PreloaderConfig {
  variant: PreloaderVariantId;
  easing: PreloaderEasingId;
  minDurationMs: number;
  exitDurationMs: number;
  maxTimeoutMs: number;
  showProgressReadout: boolean;
  warmupRoutes: boolean;
  warmupHeroMedia: boolean;
  wordmarkText: string;
  subtitleText: string;
}

export interface PreloaderVariantMeta {
  id: PreloaderVariantId;
  name: string;
  tagline: string;
  philosophy: string;
  recommendedFloorMs: number;
  recommendedExitMs: number;
  recommendedEasing: PreloaderEasingId;
}

export interface PreloaderEasingMeta {
  id: PreloaderEasingId;
  label: string;
  cssValue: string;
  tuple: [number, number, number, number];
  note: string;
}

export type WarmupTaskId = 'fonts' | 'hero-media' | 'routes' | 'compositor';
export type WarmupTaskState = 'pending' | 'running' | 'done' | 'timeout' | 'skipped';

export interface WarmupTaskStatus {
  id: WarmupTaskId;
  label: string;
  detail: string;
  state: WarmupTaskState;
  durationMs: number | null;
}

export interface PreloaderWarmupSnapshot {
  progress: number;
  settled: boolean;
  timedOut: boolean;
  elapsedMs: number;
  tasks: WarmupTaskStatus[];
}

export const PRELOADER_VARIANTS: readonly PreloaderVariantMeta[] = [
  {
    id: 'optical-focus',
    name: 'Optical Lens Focus',
    tagline: 'Depth & Frost',
    philosophy:
      'Begins softly diffused beneath an Apple-grade optical glass veil while the page rests at scale(1.018), then locks crisp focus onto the hero typography.',
    recommendedFloorMs: 920,
    recommendedExitMs: 520,
    recommendedEasing: 'apple-decel',
  },
  {
    id: 'typographic-aperture',
    name: 'Typographic Aperture',
    tagline: 'Editorial Reveal',
    philosophy:
      'Lifts your wordmark out of a clean baseline clip-mask with gentle optical tracking settle, then parts upward as the hero rises seamlessly below.',
    recommendedFloorMs: 1020,
    recommendedExitMs: 480,
    recommendedEasing: 'expo-silk',
  },
  {
    id: 'horizon-silk',
    name: 'Horizon Silk Hairline',
    tagline: 'Precision Datum',
    philosophy:
      'Draws a whisper-thin 1px datum hairline across center synchronized with real warmup telemetry, then glides open as dual architectural planes.',
    recommendedFloorMs: 980,
    recommendedExitMs: 500,
    recommendedEasing: 'apple-decel',
  },
  {
    id: 'squircle-morph',
    name: 'Squircle Continuity',
    tagline: 'Hardware-to-UI',
    philosophy:
      'Echoes macOS squircle proportions and your inline hero reel pill with a hairline specular seal that expands cleanly into the workspace grid.',
    recommendedFloorMs: 960,
    recommendedExitMs: 460,
    recommendedEasing: 'drawer-soft',
  },
  {
    id: 'atmospheric-wash',
    name: 'Luminous Wash',
    tagline: 'Lights-Up Stage',
    philosophy:
      'Envelopes the viewport in a subtle tonal glow aligned to Light/Dark and GradientASCII/SoftAurora palettes, dim-sweeping upward like stage lights.',
    recommendedFloorMs: 900,
    recommendedExitMs: 560,
    recommendedEasing: 'expo-silk',
  },
] as const;

export const PRELOADER_EASINGS: readonly PreloaderEasingMeta[] = [
  {
    id: 'apple-decel',
    label: 'Apple Decel · (0.22, 1, 0.36, 1)',
    cssValue: 'cubic-bezier(0.22, 1, 0.36, 1)',
    tuple: [0.22, 1, 0.36, 1],
    note: 'Signature portfolio deceleration with zero overshoot.',
  },
  {
    id: 'expo-silk',
    label: 'Expo Silk · (0.16, 1, 0.3, 1)',
    cssValue: 'cubic-bezier(0.16, 1, 0.3, 1)',
    tuple: [0.16, 1, 0.3, 1],
    note: 'Long feathered settlement tail for editorial typography & veils.',
  },
  {
    id: 'drawer-soft',
    label: 'macOS Curtain · (0.32, 0.72, 0, 1)',
    cssValue: 'cubic-bezier(0.32, 0.72, 0, 1)',
    tuple: [0.32, 0.72, 0, 1],
    note: 'Balanced tactile sheet velocity modeled on iOS/macOS transitions.',
  },
] as const;

export const DEFAULT_PRELOADER_CONFIG: PreloaderConfig = {
  variant: 'optical-focus',
  easing: 'apple-decel',
  minDurationMs: 940,
  exitDurationMs: 520,
  maxTimeoutMs: 2400,
  showProgressReadout: true,
  warmupRoutes: true,
  warmupHeroMedia: true,
  wordmarkText: 'Rohit Sai',
  subtitleText: 'UX & Product Design',
};

const VALID_VARIANT_IDS = new Set<PreloaderVariantId>(
  PRELOADER_VARIANTS.map((v) => v.id),
);
const VALID_EASING_IDS = new Set<PreloaderEasingId>(
  PRELOADER_EASINGS.map((e) => e.id),
);

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, Math.round(value)));
}

/**
 * Normalizes partial or untrusted preloader settings into safe, deterministic bounds
 * so neither sliders nor live deployment config can stall user entry.
 */
export function normalizePreloaderConfig(
  input?: Partial<PreloaderConfig> | null,
): PreloaderConfig {
  if (!input) return { ...DEFAULT_PRELOADER_CONFIG };
  const variant = VALID_VARIANT_IDS.has(input.variant as PreloaderVariantId)
    ? (input.variant as PreloaderVariantId)
    : DEFAULT_PRELOADER_CONFIG.variant;
  const easing = VALID_EASING_IDS.has(input.easing as PreloaderEasingId)
    ? (input.easing as PreloaderEasingId)
    : DEFAULT_PRELOADER_CONFIG.easing;
  const minDurationMs = clampNumber(
    input.minDurationMs,
    400,
    2200,
    DEFAULT_PRELOADER_CONFIG.minDurationMs,
  );
  const exitDurationMs = clampNumber(
    input.exitDurationMs,
    220,
    900,
    DEFAULT_PRELOADER_CONFIG.exitDurationMs,
  );
  const maxTimeoutMs = clampNumber(
    input.maxTimeoutMs,
    Math.max(1200, minDurationMs + 300),
    5000,
    DEFAULT_PRELOADER_CONFIG.maxTimeoutMs,
  );

  return {
    variant,
    easing,
    minDurationMs,
    exitDurationMs,
    maxTimeoutMs,
    showProgressReadout:
      typeof input.showProgressReadout === 'boolean'
        ? input.showProgressReadout
        : DEFAULT_PRELOADER_CONFIG.showProgressReadout,
    warmupRoutes:
      typeof input.warmupRoutes === 'boolean'
        ? input.warmupRoutes
        : DEFAULT_PRELOADER_CONFIG.warmupRoutes,
    warmupHeroMedia:
      typeof input.warmupHeroMedia === 'boolean'
        ? input.warmupHeroMedia
        : DEFAULT_PRELOADER_CONFIG.warmupHeroMedia,
    wordmarkText:
      typeof input.wordmarkText === 'string' && input.wordmarkText.trim().length > 0
        ? input.wordmarkText.trim().slice(0, 36)
        : DEFAULT_PRELOADER_CONFIG.wordmarkText,
    subtitleText:
      typeof input.subtitleText === 'string'
        ? input.subtitleText.trim().slice(0, 48)
        : DEFAULT_PRELOADER_CONFIG.subtitleText,
  };
}

export function getPreloaderEasingMeta(id: PreloaderEasingId): PreloaderEasingMeta {
  return (
    PRELOADER_EASINGS.find((entry) => entry.id === id) ?? PRELOADER_EASINGS[0]
  );
}

export function getPreloaderVariantMeta(id: PreloaderVariantId): PreloaderVariantMeta {
  return (
    PRELOADER_VARIANTS.find((entry) => entry.id === id) ?? PRELOADER_VARIANTS[0]
  );
}

/**
 * Evaluates a cubic-bezier(x1, y1, x2, y2) timing function at normalized progress x ∈ [0, 1]
 * using Newton-Raphson with bisection fallback for deterministic timeline scrubbing.
 */
export function evaluateCubicBezier(
  x: number,
  tuple: readonly [number, number, number, number],
): number {
  const clampedX = Math.min(1, Math.max(0, x));
  if (clampedX <= 0) return 0;
  if (clampedX >= 1) return 1;

  const [x1, y1, x2, y2] = tuple;
  const cx = 3 * x1;
  const bx = 3 * (x2 - x1) - cx;
  const ax = 1 - cx - bx;

  const cy = 3 * y1;
  const by = 3 * (y2 - y1) - cy;
  const ay = 1 - cy - by;

  const sampleX = (u: number) => ((ax * u + bx) * u + cx) * u;
  const sampleDX = (u: number) => (3 * ax * u + 2 * bx) * u + cx;
  const sampleY = (u: number) => ((ay * u + by) * u + cy) * u;

  let t = clampedX;
  for (let i = 0; i < 6; i += 1) {
    const err = sampleX(t) - clampedX;
    if (Math.abs(err) < 1e-5) return sampleY(t);
    const slope = sampleDX(t);
    if (Math.abs(slope) < 1e-6) break;
    t -= err / slope;
  }

  let lo = 0;
  let hi = 1;
  t = clampedX;
  for (let i = 0; i < 12; i += 1) {
    const cur = sampleX(t);
    if (Math.abs(cur - clampedX) < 1e-5) break;
    if (clampedX > cur) {
      lo = t;
    } else {
      hi = t;
    }
    t = 0.5 * (lo + hi);
  }
  return sampleY(t);
}

export interface PreloaderFrameState {
  /** Normalized progress across complete lifecycle [0..1]. */
  timelineProgress: number;
  /** Warmup progress [0..1] during active stage. */
  warmupProgress: number;
  /** Overall overlay container opacity [0..1]. */
  overlayOpacity: number;
  /** Backdrop glass blur in px (kept <= 18px for compositor speed). */
  backdropBlurPx: number;
  /** Backdrop subtle scale underneath [1..1.02]. */
  underlayScale: number;
  /** Underlay vertical settle offset in px. */
  underlayTranslateYPx: number;
  /** Underlay opacity [0.75..1]. */
  underlayOpacity: number;
  /** Center wordmark / seal opacity [0..1]. */
  markOpacity: number;
  /** Center mark vertical offset in px. */
  markTranslateYPx: number;
  /** Center mark scale [0.935..1.08]. */
  markScale: number;
  /** Optical letter-spacing in em for wordmark settle. */
  markTrackingEm: number;
  /** CSS clip-path inset for wordmark reveal. */
  markClipBottomPct: number;
  /** Center 1px hairline width factor [0.04..1]. */
  hairlineScaleX: number;
  /** Outer curtain bottom clip percentage [0..100] (typographic-aperture). */
  curtainClipBottomPct: number;
  /** Split-plane vertical separation percentage [0..100] (horizon-silk). */
  splitPlaneOffsetPct: number;
  /** Atmospheric wash vertical drift percentage [0..-18]. */
  washTranslateYPct: number;
  /** True once reveal has fully completed (t >= 0.999). */
  completed: boolean;
}

/**
 * Pure frame calculator shared identically by live playback, manual slow-mo,
 * and interactive timeline scrubbing in the Preloader Playground.
 */
export function computePreloaderFrameState(params: {
  variant: PreloaderVariantId;
  easing: PreloaderEasingId;
  timelineRatio: number;
  splitRatio: number;
  reducedMotion?: boolean;
}): PreloaderFrameState {
  const { variant, easing, timelineRatio, splitRatio, reducedMotion = false } = params;
  const tuple = getPreloaderEasingMeta(easing).tuple;
  const clampedRatio = Math.min(1, Math.max(0, timelineRatio));
  const safeSplit = Math.min(0.85, Math.max(0.35, splitRatio));

  const warmupProgress = Math.min(1, clampedRatio / safeSplit);
  const rawExit =
    clampedRatio <= safeSplit
      ? 0
      : Math.min(1, (clampedRatio - safeSplit) / (1 - safeSplit));

  const easedEnter = evaluateCubicBezier(Math.min(1, warmupProgress * 1.45), tuple);
  const easedHairline = evaluateCubicBezier(warmupProgress, tuple);
  const easedExit = evaluateCubicBezier(rawExit, tuple);
  const markFadeOut = evaluateCubicBezier(Math.min(1, rawExit / 0.62), tuple);

  if (reducedMotion) {
    const reducedMarkIn = Math.min(1, warmupProgress * 3);
    return {
      timelineProgress: clampedRatio,
      warmupProgress,
      overlayOpacity: Number((1 - easedExit).toFixed(4)),
      backdropBlurPx: 0,
      underlayScale: 1,
      underlayTranslateYPx: 0,
      underlayOpacity: Number((0.92 + 0.08 * easedExit).toFixed(4)),
      markOpacity: Number((reducedMarkIn * (1 - markFadeOut)).toFixed(4)),
      markTranslateYPx: 0,
      markScale: 1,
      markTrackingEm: -0.024,
      markClipBottomPct: 0,
      hairlineScaleX: Number((0.25 + 0.75 * warmupProgress).toFixed(4)),
      curtainClipBottomPct: 0,
      splitPlaneOffsetPct: 0,
      washTranslateYPct: 0,
      completed: clampedRatio >= 0.999,
    };
  }

  // Base wordmark envelope across variants
  const markEnterOpacity = Math.min(1, warmupProgress * 2.2);
  const baseMarkOpacity = Number((markEnterOpacity * (1 - markFadeOut)).toFixed(4));

  switch (variant) {
    case 'optical-focus': {
      const blurProgress = 1 - evaluateCubicBezier(Math.min(1, rawExit * 1.05), tuple);
      const scaleSettle = evaluateCubicBezier(
        Math.min(1, Math.max(0, (clampedRatio - safeSplit * 0.45) / (1 - safeSplit * 0.45))),
        tuple,
      );
      return {
        timelineProgress: clampedRatio,
        warmupProgress,
        overlayOpacity: Number((1 - easedExit).toFixed(4)),
        backdropBlurPx: Number((18 * (0.72 + 0.28 * (1 - warmupProgress)) * blurProgress).toFixed(2)),
        underlayScale: Number((1.018 - 0.018 * scaleSettle).toFixed(4)),
        underlayTranslateYPx: 0,
        underlayOpacity: Number((0.88 + 0.12 * easedExit).toFixed(4)),
        markOpacity: baseMarkOpacity,
        markTranslateYPx: Number(((1 - easedEnter) * 8 - 6 * easedExit).toFixed(2)),
        markScale: Number((0.975 + 0.025 * easedEnter + 0.012 * easedExit).toFixed(4)),
        markTrackingEm: Number((-0.012 - 0.014 * easedEnter).toFixed(4)),
        markClipBottomPct: 0,
        hairlineScaleX: 1,
        curtainClipBottomPct: 0,
        splitPlaneOffsetPct: 0,
        washTranslateYPct: 0,
        completed: clampedRatio >= 0.999,
      };
    }

    case 'typographic-aperture': {
      const textReveal = evaluateCubicBezier(Math.min(1, warmupProgress * 1.6), tuple);
      return {
        timelineProgress: clampedRatio,
        warmupProgress,
        overlayOpacity: rawExit >= 0.999 ? 0 : 1,
        backdropBlurPx: 0,
        underlayScale: 1,
        underlayTranslateYPx: Number((14 * (1 - easedExit)).toFixed(2)),
        underlayOpacity: Number((0.84 + 0.16 * easedExit).toFixed(4)),
        markOpacity: Number((1 - markFadeOut * 0.85).toFixed(4)),
        markTranslateYPx: Number(((1 - textReveal) * 14 - 12 * easedExit).toFixed(2)),
        markScale: 1,
        markTrackingEm: Number((-0.014 - 0.014 * textReveal).toFixed(4)),
        markClipBottomPct: Number(((1 - textReveal) * 100).toFixed(2)),
        hairlineScaleX: Number(textReveal.toFixed(4)),
        curtainClipBottomPct: Number((easedExit * 100).toFixed(2)),
        splitPlaneOffsetPct: 0,
        washTranslateYPct: 0,
        completed: clampedRatio >= 0.999,
      };
    }

    case 'horizon-silk': {
      return {
        timelineProgress: clampedRatio,
        warmupProgress,
        overlayOpacity: rawExit >= 0.999 ? 0 : 1,
        backdropBlurPx: 0,
        underlayScale: Number((1.012 - 0.012 * easedExit).toFixed(4)),
        underlayTranslateYPx: 0,
        underlayOpacity: Number((0.85 + 0.15 * easedExit).toFixed(4)),
        markOpacity: baseMarkOpacity,
        markTranslateYPx: Number(((1 - easedEnter) * 6).toFixed(2)),
        markScale: 1,
        markTrackingEm: -0.024,
        markClipBottomPct: 0,
        hairlineScaleX: Number((0.04 + 0.96 * easedHairline).toFixed(4)),
        curtainClipBottomPct: 0,
        splitPlaneOffsetPct: Number((easedExit * 100).toFixed(2)),
        washTranslateYPct: 0,
        completed: clampedRatio >= 0.999,
      };
    }

    case 'squircle-morph': {
      return {
        timelineProgress: clampedRatio,
        warmupProgress,
        overlayOpacity: Number((1 - easedExit).toFixed(4)),
        backdropBlurPx: Number((10 * (1 - easedExit)).toFixed(2)),
        underlayScale: Number((0.985 + 0.015 * easedExit).toFixed(4)),
        underlayTranslateYPx: Number((8 * (1 - easedExit)).toFixed(2)),
        underlayOpacity: Number((0.82 + 0.18 * easedExit).toFixed(4)),
        markOpacity: Number((easedEnter * (1 - easedExit)).toFixed(4)),
        markTranslateYPx: 0,
        markScale: Number((0.935 + 0.065 * easedEnter + 0.08 * easedExit).toFixed(4)),
        markTrackingEm: -0.022,
        markClipBottomPct: 0,
        hairlineScaleX: Number(easedHairline.toFixed(4)),
        curtainClipBottomPct: 0,
        splitPlaneOffsetPct: 0,
        washTranslateYPct: 0,
        completed: clampedRatio >= 0.999,
      };
    }

    case 'atmospheric-wash': {
      return {
        timelineProgress: clampedRatio,
        warmupProgress,
        overlayOpacity: Number((1 - easedExit).toFixed(4)),
        backdropBlurPx: Number((14 * (1 - easedExit)).toFixed(2)),
        underlayScale: 1,
        underlayTranslateYPx: Number((10 * (1 - easedExit)).toFixed(2)),
        underlayOpacity: Number((0.86 + 0.14 * easedExit).toFixed(4)),
        markOpacity: baseMarkOpacity,
        markTranslateYPx: Number(((1 - easedEnter) * 10 - 16 * easedExit).toFixed(2)),
        markScale: Number((0.985 + 0.015 * easedEnter).toFixed(4)),
        markTrackingEm: Number((-0.016 - 0.01 * easedEnter).toFixed(4)),
        markClipBottomPct: 0,
        hairlineScaleX: Number(easedHairline.toFixed(4)),
        curtainClipBottomPct: 0,
        splitPlaneOffsetPct: 0,
        washTranslateYPct: Number((-18 * easedExit).toFixed(2)),
        completed: clampedRatio >= 0.999,
      };
    }
  }
}

// Registered lazy-route preloaders from App.tsx so preloading a site wakes real JS chunks.
const registeredRoutePreloaders: Set<() => Promise<unknown>> = new Set();

export function registerRoutePreloader(loader: () => Promise<unknown>): () => void {
  registeredRoutePreloaders.add(loader);
  return () => {
    registeredRoutePreloaders.delete(loader);
  };
}

export function getRegisteredRoutePreloadersCount(): number {
  return registeredRoutePreloaders.size;
}

function getSimulatedLatencyMs(sim: PreloaderNetworkSim, weight: number): number {
  if (sim === 'slow-3g') return Math.round(920 * weight);
  if (sim === 'typical') return Math.round(280 * weight);
  return 0;
}

function delayMs(ms: number): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  return new Promise((resolve) => {
    setTimeout(resolve, ms);
  });
}

async function warmupBrowserFonts(): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts?.ready) return;
  try {
    await document.fonts.ready;
  } catch {
    // FontFaceSet rejection never blocks entry
  }
}

async function warmupCriticalHeroAssets(): Promise<void> {
  if (typeof window === 'undefined' || typeof Image === 'undefined') return;

  const coverUrls = PROJECTS.slice(0, 3)
    .map((p) => p.coverImage)
    .filter((src): src is string => Boolean(src));

  const imageTasks = coverUrls.map(
    (src) =>
      new Promise<void>((resolve) => {
        const img = new Image();
        img.decoding = 'async';
        const done = () => resolve();
        img.onload = () => {
          if (typeof img.decode === 'function') {
            img.decode().then(done, done);
          } else {
            done();
          }
        };
        img.onerror = done;
        img.src = src;
        setTimeout(done, 1100);
      }),
  );

  // Warm first 128KB (moov atom + initial frame) cleanly without aborting media element streams
  const videoTask =
    typeof fetch === 'function'
      ? fetch('/videos/hero-intro.mp4', {
          headers: { Range: 'bytes=0-131071' },
          cache: 'force-cache',
        })
          .then((res) => res.arrayBuffer())
          .then(
            () => undefined,
            () => undefined,
          )
      : Promise.resolve();

  await Promise.all([...imageTasks, videoTask]);
}

async function warmupLazyRouteBundles(): Promise<void> {
  if (registeredRoutePreloaders.size === 0) return;
  await Promise.allSettled(
    Array.from(registeredRoutePreloaders).map((preloadFn) => {
      try {
        return preloadFn();
      } catch {
        return Promise.resolve();
      }
    }),
  );
}

async function settleCompositorFrames(): Promise<void> {
  if (typeof window === 'undefined' || typeof window.requestAnimationFrame !== 'function') {
    return;
  }
  await new Promise<void>((resolve) => {
    window.requestAnimationFrame(() => {
      window.requestAnimationFrame(() => resolve());
    });
  });
}

export interface WarmupControllerOptions {
  config: PreloaderConfig;
  networkSim?: PreloaderNetworkSim;
  onUpdate: (snapshot: PreloaderWarmupSnapshot) => void;
  routePreloadersOverride?: readonly (() => Promise<unknown>)[];
}

/**
 * Runs real critical asset/route warmup concurrently while emitting deterministic
 * progress snapshots and honoring both the choreographic minimum floor and hard safety ceiling.
 */
export function startPreloaderWarmup(options: WarmupControllerOptions): () => void {
  const { config, networkSim = 'cached', onUpdate, routePreloadersOverride } = options;
  const startedAt = typeof performance !== 'undefined' ? performance.now() : Date.now();
  let cancelled = false;
  let floorMet = false;
  let tasksSettled = false;
  let timedOut = false;

  const initialTasks: WarmupTaskStatus[] = [
    {
      id: 'fonts',
      label: 'Webfonts & optical metrics',
      detail: 'document.fonts.ready (Inter / Newsreader / Mono)',
      state: 'running',
      durationMs: null,
    },
    {
      id: 'hero-media',
      label: 'Hero video & above-fold covers',
      detail: config.warmupHeroMedia
        ? 'hero-intro.mp4 metadata + top 3 project plates'
        : 'Skipped by configuration',
      state: config.warmupHeroMedia ? 'running' : 'skipped',
      durationMs: config.warmupHeroMedia ? null : 0,
    },
    {
      id: 'routes',
      label: 'Primary route bundles',
      detail: config.warmupRoutes
        ? 'Work, About, Play & Case Study chunks'
        : 'Skipped by configuration',
      state: config.warmupRoutes ? 'running' : 'skipped',
      durationMs: config.warmupRoutes ? null : 0,
    },
    {
      id: 'compositor',
      label: 'GPU & atmospheric shader settle',
      detail: 'Dual rAF frame lock (GradientASCII / SoftAurora)',
      state: 'pending',
      durationMs: null,
    },
  ];

  let tasks = initialTasks;

  const nowMs = () =>
    Math.max(
      0,
      Math.round((typeof performance !== 'undefined' ? performance.now() : Date.now()) - startedAt),
    );

  let progressTimer: ReturnType<typeof setInterval> | null = null;
  let floorTimer: ReturnType<typeof setTimeout> | null = null;
  let ceilingTimer: ReturnType<typeof setTimeout> | null = null;

  const stopTimers = () => {
    if (progressTimer !== null) {
      clearInterval(progressTimer);
      progressTimer = null;
    }
    if (floorTimer !== null) {
      clearTimeout(floorTimer);
      floorTimer = null;
    }
    if (ceilingTimer !== null) {
      clearTimeout(ceilingTimer);
      ceilingTimer = null;
    }
  };

  const emit = () => {
    if (cancelled) return;
    const elapsed = nowMs();
    const completedWeight = tasks.reduce((sum, t) => {
      if (t.state === 'done' || t.state === 'skipped' || t.state === 'timeout') return sum + 1;
      if (t.state === 'running') return sum + 0.35;
      return sum;
    }, 0);
    const taskRatio = completedWeight / tasks.length;
    const timeRatio = config.minDurationMs > 0 ? Math.min(1, elapsed / config.minDurationMs) : 1;
    const settled = timedOut || (floorMet && tasksSettled);
    const progress = settled
      ? 1
      : Number(Math.min(0.98, Math.max(timeRatio * 0.65 + taskRatio * 0.35, 0.08)).toFixed(3));

    if (settled) {
      stopTimers();
    }

    onUpdate({
      progress,
      settled,
      timedOut,
      elapsedMs: elapsed,
      tasks: tasks.map((t) => ({ ...t })),
    });
  };

  const markTask = (
    id: WarmupTaskId,
    state: WarmupTaskState,
    durationMs?: number | null,
  ) => {
    tasks = tasks.map((t) =>
      t.id === id
        ? {
            ...t,
            state,
            durationMs: durationMs === undefined ? t.durationMs : durationMs,
          }
        : t,
    );
    emit();
  };

  // Smooth progress ticker so tabular numbers advance monotonically during the floor window
  progressTimer = setInterval(() => {
    if (!cancelled) emit();
  }, 45);

  floorTimer = setTimeout(() => {
    floorMet = true;
    emit();
  }, config.minDurationMs);

  ceilingTimer = setTimeout(() => {
    if (cancelled) return;
    timedOut = true;
    const elapsed = nowMs();
    tasks = tasks.map((t) =>
      t.state === 'pending' || t.state === 'running'
        ? { ...t, state: 'timeout', durationMs: elapsed }
        : t,
    );
    tasksSettled = true;
    floorMet = true;
    emit();
  }, config.maxTimeoutMs);

  emit();

  const runFonts = async () => {
    await Promise.all([
      warmupBrowserFonts(),
      delayMs(getSimulatedLatencyMs(networkSim, 0.55)),
    ]);
    if (!cancelled && !timedOut) {
      markTask('fonts', 'done', nowMs());
    }
  };

  const runHeroMedia = async () => {
    if (!config.warmupHeroMedia) return;
    await Promise.all([
      warmupCriticalHeroAssets(),
      delayMs(getSimulatedLatencyMs(networkSim, 1.05)),
    ]);
    if (!cancelled && !timedOut) {
      markTask('hero-media', 'done', nowMs());
    }
  };

  const runRoutes = async () => {
    if (!config.warmupRoutes) return;
    const runOverride = routePreloadersOverride?.length
      ? Promise.allSettled(routePreloadersOverride.map((fn) => fn()))
      : warmupLazyRouteBundles();
    await Promise.all([
      runOverride,
      delayMs(getSimulatedLatencyMs(networkSim, 0.85)),
    ]);
    if (!cancelled && !timedOut) {
      markTask('routes', 'done', nowMs());
    }
  };

  void (async () => {
    await Promise.all([runFonts(), runHeroMedia(), runRoutes()]);
    if (cancelled || timedOut) return;
    markTask('compositor', 'running');
    await settleCompositorFrames();
    if (cancelled || timedOut) return;
    markTask('compositor', 'done', nowMs());
    tasksSettled = true;
    emit();
  })();

  return () => {
    cancelled = true;
    stopTimers();
  };
}
