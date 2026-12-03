export type HaloFlareMode = 'yellow' | 'chromatic' | 'prism' | 'custom';

export interface HaloConfig {
  /** Total transition duration in ms */
  duration: number;
  /** Wavefront ring width in px */
  width: number;
  /** Visual flare palette mode */
  flareMode: HaloFlareMode;
  /** Custom primary RGB when flareMode === 'custom' (hex string like #ecd84c) */
  flareColor: string;
  /** Flare opacity intensity (0..1) */
  tint: number;
  /** Optical lens refraction & chromatic dispersion settings */
  bend: {
    on: boolean;
    /** Radial lens push strength */
    push: number;
    /** RGB channel chromatic dispersion split factor */
    split: number;
    /** Viewport border bevel refraction */
    bevel: number;
    /** Viewport border edge shimmer light intensity (0..1) */
    edgeLight: number;
    /** Displacement BMP pixel stride (lower = finer mesh, higher = faster) */
    res: number;
  };
  /** Mask edge & initial focus blur */
  focus: {
    /** Peak entry Gaussian blur in px */
    in: number;
    /** Radial reveal mask feather in px */
    feather: number;
  };
}

export const DEFAULT_HALO_CONFIG: HaloConfig = {
  duration: 960,
  width: 220,
  flareMode: 'chromatic',
  flareColor: '#f5e35a',
  tint: 0.36,
  bend: {
    on: false,
    push: 16,
    split: 0.30,
    bevel: 26,
    edgeLight: 0.42,
    res: 12,
  },
  focus: {
    in: 1.5,
    feather: 145,
  },
};

export const YELLOW_FLARE_PRESET: HaloConfig = {
  duration: 1000,
  width: 110,
  flareMode: 'yellow',
  flareColor: '#ecd84c',
  tint: 0.6,
  bend: {
    on: true,
    push: 7,
    split: 0.08,
    bevel: 22,
    edgeLight: 0.6,
    res: 8,
  },
  focus: {
    in: 3,
    feather: 60,
  },
};

export const CHROMATIC_LENS_PRESET: HaloConfig = {
  duration: 1050,
  width: 125,
  flareMode: 'chromatic',
  flareColor: '#f5e35a',
  tint: 0.58,
  bend: {
    on: true,
    push: 12,
    split: 0.24,
    bevel: 26,
    edgeLight: 0.72,
    res: 8,
  },
  focus: {
    in: 3.5,
    feather: 68,
  },
};

export const PRISM_BURST_PRESET: HaloConfig = {
  duration: 1150,
  width: 140,
  flareMode: 'prism',
  flareColor: '#ffd447',
  tint: 0.68,
  bend: {
    on: true,
    push: 15,
    split: 0.36,
    bevel: 30,
    edgeLight: 0.85,
    res: 8,
  },
  focus: {
    in: 4,
    feather: 75,
  },
};

const YELLOW_STOPS: Array<[number, number, number]> = [
  [236, 216, 76],
  [245, 227, 90],
  [254, 249, 145],
  [255, 250, 156],
];

// Subtle yellow-gold core + optical cyan/violet dispersion fringes
const CHROMATIC_STOPS: Array<[number, number, number]> = [
  [92, 184, 255],
  [252, 232, 118],
  [255, 248, 184],
  [214, 132, 255],
];

// Full spectral dispersion caustics
const PRISM_STOPS: Array<[number, number, number]> = [
  [76, 172, 255],
  [124, 244, 198],
  [255, 236, 110],
  [255, 118, 178],
];

function hexToRgb(hex: string): [number, number, number] {
  const clean = hex.replace('#', '').trim();
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  if (full.length !== 6) return [236, 216, 76];
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b) ? [236, 216, 76] : [r, g, b];
}

function getPaletteStops(mode: HaloFlareMode, customHex: string): Array<[number, number, number]> {
  if (mode === 'chromatic') return CHROMATIC_STOPS;
  if (mode === 'prism') return PRISM_STOPS;
  if (mode === 'custom') {
    const [r, g, b] = hexToRgb(customHex);
    const lift = (v: number, t: number) => Math.round(v + (255 - v) * t);
    return [
      [Math.round(r * 0.92), Math.round(g * 0.92), Math.round(b * 0.92)],
      [r, g, b],
      [lift(r, 0.4), lift(g, 0.4), lift(b, 0.4)],
      [lift(r, 0.65), lift(g, 0.65), lift(b, 0.65)],
    ];
  }
  return YELLOW_STOPS;
}

/** Exact portfolios.here exponential wipe radius curve: n * (1 - 2^(-9t)) / 0.998046875 */
export function haloRadiusAt(t: number, maxRadius: number): number {
  const u = Math.min(1, Math.max(0, t));
  return (maxRadius * (1 - Math.pow(2, -9 * u))) / 0.998046875;
}

/** Exact portfolios.here envelope fade-in / fade-out curve */
export function haloIntensityAt(t: number): number {
  const u = Math.min(1, Math.max(0, t));
  return Math.min(1, u / 0.03) * (1 - Math.pow(u, 2.2));
}

function gaussianFalloff(q: number): number {
  return Math.exp(-1.1 * (q / 2) ** 2);
}

function createSampleColorFn(stops: Array<[number, number, number]>) {
  return (x: number): [number, number, number] => {
    let wSum = 0;
    const rgb: [number, number, number] = [0, 0, 0];
    for (let i = 0; i < 4; i++) {
      const w = Math.exp(-(((x - (i - 1.5)) / 0.8) ** 2));
      wSum += w;
      for (let c = 0; c < 3; c++) rgb[c] += stops[i][c] * w;
    }
    return [rgb[0] / wSum, rgb[1] / wSum, rgb[2] / wSum];
  };
}

export interface HaloCanvasPainter {
  paint: (radiusPx: number, opacityMul?: number) => void;
}

/** Creates the 2D canvas flare & viewport edge-light painter */
export function createHaloCanvasPainter(
  canvas: HTMLCanvasElement,
  w: number,
  h: number,
  ox: number,
  oy: number,
  config: HaloConfig
): HaloCanvasPainter {
  canvas.width = Math.max(1, Math.ceil(0.5 * w));
  canvas.height = Math.max(1, Math.ceil(0.5 * h));
  const ctx = canvas.getContext('2d');
  if (!ctx) return { paint: () => {} };
  ctx.scale(0.5, 0.5);

  const stops = getPaletteStops(config.flareMode, config.flareColor);
  const sampleColor = createSampleColorFn(stops);
  const ringWidth = Math.max(12, config.width);

  const ringSteps = Array.from({ length: 25 }, (_, i) => {
    const x = -3 + i / 4;
    const rgb = sampleColor(x).map(Math.round).join(',');
    const alpha = Math.min(1, gaussianFalloff(x) * config.tint).toFixed(3);
    return { x, color: `rgba(${rgb},${alpha})` };
  });

  const edgeColor = (q: number) =>
    sampleColor(q)
      .map((v) => Math.round(v + (255 - v) * 0.45))
      .join(',');

  const edgeStrips = Array.from({ length: 7 }, (_, i) => {
    const c = 3 * i + 1.5;
    return {
      d: 3 * i,
      a: c < 7 ? 1 - (0.63 * c) / 7 : 0.37 * (1 - (c - 7) / 14),
    };
  });

  return {
    paint(radiusPx: number, opacityMul = 1) {
      ctx.clearRect(0, 0, w, h);
      ctx.globalAlpha = opacityMul;
      const r0 = Math.max(0, radiusPx - 3 * ringWidth);
      const r1 = Math.max(r0 + 1, radiusPx + 3 * ringWidth);
      const grad = ctx.createRadialGradient(ox, oy, r0, ox, oy, r1);
      let carry = '';
      for (const step of ringSteps) {
        const stop = (radiusPx + step.x * ringWidth - r0) / (r1 - r0);
        if (stop < 0) {
          carry = step.color;
        } else {
          if (carry) {
            grad.addColorStop(0, carry);
            carry = '';
          }
          grad.addColorStop(Math.min(1, stop), step.color);
        }
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      if (config.bend.edgeLight > 0) {
        const edges: Array<[number, number, number, number, number, number]> = [
          [0, 0, 0, h, 1, 0],
          [w, 0, w, h, -1, 0],
          [0, h, w, h, 0, -1],
        ];
        for (const [x0, y0, x1, y1, nx, ny] of edges) {
          const eg = ctx.createLinearGradient(x0, y0, x1, y1);
          for (let s = 0; s <= 16; s++) {
            const q =
              (Math.hypot(x0 + ((x1 - x0) * s) / 16 - ox, y0 + ((y1 - y0) * s) / 16 - oy) -
                radiusPx) /
              ringWidth;
            const alpha = Math.min(1, config.bend.edgeLight * gaussianFalloff(q)).toFixed(3);
            eg.addColorStop(s / 16, `rgba(${edgeColor(q)},${alpha})`);
          }
          ctx.fillStyle = eg;
          for (const strip of edgeStrips) {
            ctx.globalAlpha = strip.a * opacityMul;
            const rx = nx > 0 ? strip.d : nx < 0 ? w - strip.d - 3 : x0;
            const ry = ny < 0 ? h - strip.d - 3 : y0;
            ctx.fillRect(rx, ry, nx ? 3 : x1 - x0, ny ? 3 : y1 - y0);
          }
          ctx.globalAlpha = opacityMul;
        }
      }
      ctx.globalAlpha = 1;
    },
  };
}

export interface HaloBendController {
  filterCss: string;
  update: (radiusPx: number, intensity: number) => void;
  destroy: () => void;
}

/** Creates real-time SVG <feDisplacementMap> + RGB chromatic split controller using dynamic 24-bit BMP maps */
export function createHaloBendController(
  w: number,
  h: number,
  ox: number,
  oy: number,
  config: HaloConfig,
  idSuffix = 'full'
): HaloBendController | null {
  const isChromium = typeof navigator !== 'undefined' && /Chrome\//.test(navigator.userAgent);
  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  if (!config.bend.on || !isChromium || 2 * w * dpr > 16384 || w <= 0 || h <= 0) {
    return null;
  }

  const bendId = `halo-bend-${idSuffix}`;

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.setAttribute('aria-hidden', 'true');
  svg.style.cssText =
    'position:fixed;top:0;left:0;width:0;height:0;pointer-events:none;overflow:hidden;';

  const fullRect = `x="0" y="0" width="${w}" height="${h}"`;
  const makeChannelSplit = (scaleMul: number, ch: 0 | 1 | 2) => {
    const colVec = (idx: number) =>
      idx === ch ? ['1 0 0 0 0', '0 1 0 0 0', '0 0 1 0 0'][idx] : '0 0 0 0 0';
    return (
      `<feDisplacementMap ${fullRect} in="SourceGraphic" in2="map" scale="${64 * scaleMul}" xChannelSelector="R" yChannelSelector="G" result="d${ch}"/>` +
      `<feColorMatrix ${fullRect} in="d${ch}" type="matrix" values="${colVec(0)} ${colVec(1)} ${colVec(2)} 0 0 0 1 0" result="c${ch}"/>`
    );
  };

  const split = config.bend.split;
  svg.innerHTML =
    `<filter id="${bendId}" ${fullRect} filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB" primitiveUnits="userSpaceOnUse">` +
    `<feImage ${fullRect} preserveAspectRatio="none" href="data:image/bmp;base64,Qk06AAAAAAAAADYAAAAoAAAAAQAAAAEAAAABABgAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAgICAAA==" result="rawmap"/>` +
    `<feGaussianBlur ${fullRect} in="rawmap" stdDeviation="3" result="map"/>` +
    makeChannelSplit(1 + split, 0) +
    makeChannelSplit(1, 1) +
    makeChannelSplit(1 - split, 2) +
    `<feComposite ${fullRect} in="c0" in2="c1" operator="arithmetic" k2="1" k3="1" result="c01"/>` +
    `<feComposite ${fullRect} in="c01" in2="c2" operator="arithmetic" k2="1" k3="1"/></filter>`;

  (document.body ?? document.documentElement).appendChild(svg);
  const feImage = svg.querySelector('feImage');

  const res = Math.max(dpr > 1 ? 14 : 10, Math.round(config.bend.res));
  const mapW = Math.ceil(w / res);
  const mapH = Math.ceil(h / res);
  const stride = (3 * mapW + 3) & -4;
  const bmp = new Uint8ClampedArray(54 + stride * mapH);
  bmp.fill(128, 54);
  const dv = new DataView(bmp.buffer);
  dv.setUint16(0, 19778, true);
  dv.setUint32(2, bmp.length, true);
  dv.setUint32(10, 54, true);
  dv.setUint32(14, 40, true);
  dv.setInt32(18, mapW, true);
  dv.setInt32(22, mapH, true);
  dv.setUint16(26, 1, true);
  dv.setUint16(28, 24, true);
  dv.setUint32(34, stride * mapH, true);

  let decoding = false;
  let destroyed = false;
  let clearedToNeutral = false;
  let lastUpdateMs = 0;
  const ringWidth = Math.max(12, config.width);
  const bandRadius = 3 * ringWidth;

  return {
    filterCss: `url(#${bendId})`,
    update(radiusPx: number, intensity: number) {
      if (destroyed || !feImage || decoding) return;
      const now = performance.now();
      if (intensity > 0.015 && now - lastUpdateMs < 28) return;
      lastUpdateMs = now;

      if (intensity <= 0.015) {
        if (!clearedToNeutral) {
          clearedToNeutral = true;
          feImage.setAttribute(
            'href',
            'data:image/bmp;base64,Qk06AAAAAAAAADYAAAAoAAAAAQAAAAEAAAABABgAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAgICAAA=='
          );
        }
        return;
      }
      clearedToNeutral = false;

      const minDist = Math.max(0, radiusPx - bandRadius);
      const maxDist = radiusPx + bandRadius;
      const minDistSq = minDist * minDist;
      const maxDistSq = maxDist * maxDist;

      for (let py = 0; py < mapH; py++) {
        const wy = (py + 0.5) * res;
        const dy = wy - oy;
        const dySq = dy * dy;
        const rowBase = 54 + (mapH - 1 - py) * stride;
        for (let px = 0; px < mapW; px++) {
          const wx = (px + 0.5) * res;
          const dx = wx - ox;
          const distSq = dx * dx + dySq;
          const off = rowBase + 3 * px;
          if (distSq <= minDistSq || distSq >= maxDistSq) {
            bmp[off] = 128;
            bmp[off + 1] = 128;
            bmp[off + 2] = 128;
            continue;
          }
          const dist = Math.sqrt(distSq) || 1;
          const q = (dist - radiusPx) / ringWidth;
          const a = 0.75 * q;
          const edgeFade = Math.max(0, Math.min(1, Math.min(wx, w - wx, h - wy, wy) / 56));
          const mag = 2.33 * config.bend.push * a * Math.exp(-a * a) * intensity * edgeFade;
          let sx = (-mag * dx) / dist;
          let sy = (-mag * dy) / dist;
          const bevelEnv = intensity * gaussianFalloff(q);
          const bevel = (d: number) =>
            d < 60 ? config.bend.bevel * (1 - d / 60) ** 2 * bevelEnv : 0;
          sx += bevel(wx) - bevel(w - wx);
          sy -= bevel(h - wy);
          bmp[off] = 128;
          bmp[off + 1] = 128 + (sy / 64) * 255;
          bmp[off + 2] = 128 + (sx / 64) * 255;
        }
      }

      const bytes = new Uint8Array(bmp.buffer);
      let bin = '';
      for (let i = 0; i < bytes.length; i += 32768) {
        bin += String.fromCharCode(...bytes.subarray(i, i + 32768));
      }
      const dataUrl = 'data:image/bmp;base64,' + btoa(bin);
      const img = new Image();
      img.src = dataUrl;
      decoding = true;
      img
        .decode()
        .then(
          () => {
            if (!destroyed) feImage.setAttribute('href', dataUrl);
          },
          () => {}
        )
        .finally(() => {
          decoding = false;
        });
    },
    destroy() {
      destroyed = true;
      svg.remove();
    },
  };
}

const VIEW_TRANSITION_STYLE_ID = 'halo-view-transition-styles';

function ensureGlobalViewTransitionCss() {
  if (typeof document === 'undefined' || document.getElementById(VIEW_TRANSITION_STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = VIEW_TRANSITION_STYLE_ID;
  style.textContent = `
@property --halo-r { syntax: "<length>"; inherits: true; initial-value: 0px; }
@property --halo-blur { syntax: "<length>"; inherits: false; initial-value: 0px; }
@property --halo-ox { syntax: "<length>"; inherits: true; initial-value: 0px; }
@property --halo-oy { syntax: "<length>"; inherits: true; initial-value: 0px; }
@property --halo-feather { syntax: "<length>"; inherits: true; initial-value: 60px; }
@keyframes halo-hold { 0% { translate: 0; } to { translate: 0; } }
::view-transition,
::view-transition-group(*),
::view-transition-image-pair(*),
::view-transition-old(*),
::view-transition-new(*) {
  pointer-events: none;
}
@media (prefers-reduced-motion: no-preference) {
  :root[data-halo-vt="active"] header[data-sticky-nav="true"] {
    view-transition-name: site-nav;
  }
  :root[data-halo-vt="active"] .halo-vt-canvas {
    pointer-events: none;
    view-transition-name: halo;
    position: fixed;
    inset: 0;
    z-index: 9999;
  }
  :root[data-halo-vt="active"]::view-transition-group(root) { animation: none; }
  :root[data-halo-vt="active"]::view-transition-image-pair(root) { filter: var(--halo-bend,) blur(var(--halo-blur, 0px)); }
  :root[data-halo-vt="active"]::view-transition-old(root) { animation: halo-hold var(--halo-dur, 680ms) linear both; }
  :root[data-halo-vt="active"]::view-transition-new(root) {
    animation: halo-hold var(--halo-dur, 680ms) linear both;
    -webkit-mask-image: radial-gradient(circle at var(--halo-ox, 0px) var(--halo-oy, 0px), #000 calc(var(--halo-r, 0px) - var(--halo-feather, 60px)), transparent var(--halo-r, 0px));
    mask-image: radial-gradient(circle at var(--halo-ox, 0px) var(--halo-oy, 0px), #000 calc(var(--halo-r, 0px) - var(--halo-feather, 60px)), transparent var(--halo-r, 0px));
  }
  :root[data-halo-vt="active"]::view-transition-group(halo) { z-index: 9999; animation: none; }
  :root[data-halo-vt="active"]::view-transition-old(halo),
  :root[data-halo-vt="active"]::view-transition-new(halo) { animation: none; opacity: 0; }
  :root[data-halo-vt="active"]::view-transition-group(site-nav) { z-index: 10000; animation: none; }
  :root[data-halo-vt="active"]::view-transition-old(site-nav) { display: none; }
  :root[data-halo-vt="active"]::view-transition-new(site-nav) { animation: none; }
}
`;
  document.head.appendChild(style);
}

interface ViewTransitionLike {
  ready: Promise<void>;
  finished: Promise<void>;
  skipTransition?: () => void;
}

const INTERACTIVE_SELECTOR =
  'a[href], button:not(:disabled), [role="button"], [role="menuitem"], [role="menuitemradio"], summary, label, input, select, textarea';

let activeHaloCleanup: (() => void) | null = null;
let activeViewTransition: ViewTransitionLike | null = null;
let haloRunCounter = 0;

export function isHaloTransitionActive(): boolean {
  return activeViewTransition !== null || activeHaloCleanup !== null;
}

/**
 * Immediately cancels any in-flight Optical Halo View Transition so rapid nav
 * clicks, hovers, or theme switches never block or collide with one another.
 */
export function cancelActiveHaloTransition(): void {
  const prevVt = activeViewTransition;
  activeViewTransition = null;
  activeHaloCleanup?.();
  try {
    prevVt?.skipTransition?.();
  } catch {
    // Ignore if already settled
  }
}

/**
 * When a user taps/clicks while Chromium's ::view-transition layer is active,
 * the initial pointerdown hits <html>. Even after skipTransition() restores
 * live hit-testing synchronously, Chromium routes the synthesized click to the
 * lowest common ancestor of pointerdown (<html>) and pointerup (<a>), which is
 * <html> — swallowing React's onClick on <a>. This lightweight one-shot bridge
 * forwards that first tap cleanly to the real interactive element underneath
 * without ever double-firing.
 */
function armInterruptedClickRecovery(
  interactive: HTMLElement,
  downX: number,
  downY: number
): void {
  let released = false;
  let handled = false;
  let fallbackTimer = 0;

  const cleanup = () => {
    window.removeEventListener('pointerup', onPointerUp, { capture: true });
    window.removeEventListener('pointercancel', onCancel, { capture: true });
    window.removeEventListener('click', onClick, { capture: true });
    window.clearTimeout(fallbackTimer);
  };

  const isInsideInteractive = (x: number, y: number): boolean => {
    const hit = document.elementFromPoint(x, y);
    if (hit && interactive.contains(hit)) return true;
    const rect = interactive.getBoundingClientRect();
    return x >= rect.left - 4 && x <= rect.right + 4 && y >= rect.top - 4 && y <= rect.bottom + 4;
  };

  const triggerInteractive = () => {
    if (handled) return;
    handled = true;
    cleanup();
    if (interactive.isConnected) {
      interactive.click();
    }
  };

  const onCancel = () => {
    handled = true;
    cleanup();
  };

  const onPointerUp = (upEvent: PointerEvent) => {
    if (handled) return;
    const within = isInsideInteractive(upEvent.clientX, upEvent.clientY);
    if (!within) {
      onCancel();
      return;
    }
    released = true;
    // If Chromium skips emitting a click event altogether after LCA collapse,
    // still deliver Tap #1 immediately on the next task tick.
    window.clearTimeout(fallbackTimer);
    fallbackTimer = window.setTimeout(() => {
      if (!handled && released) {
        triggerInteractive();
      }
    }, 32);
  };

  const onClick = (clickEvent: MouseEvent) => {
    if (handled) return;
    const target = clickEvent.target;
    if (target instanceof Node && interactive.contains(target)) {
      // Native click reached the real interactive element directly — do not double-fire.
      handled = true;
      cleanup();
      return;
    }
    // Chromium sent the click to <html> because pointerdown hit the view-transition layer.
    const within =
      (clickEvent.clientX === 0 && clickEvent.clientY === 0)
        ? isInsideInteractive(downX, downY)
        : isInsideInteractive(clickEvent.clientX, clickEvent.clientY);
    if (!within) {
      onCancel();
      return;
    }
    clickEvent.preventDefault();
    clickEvent.stopImmediatePropagation();
    triggerInteractive();
  };

  window.addEventListener('pointerup', onPointerUp, { capture: true });
  window.addEventListener('pointercancel', onCancel, { capture: true });
  window.addEventListener('click', onClick, { capture: true });
  fallbackTimer = window.setTimeout(onCancel, 800);
}

/**
 * Triggers a native full-page View Transition matching portfolios.here
 * (window-wide radial mask + chromatic flare + optical lens bend).
 * Returns true when the native View Transition started, false when falling back synchronously.
 */
export function runFullPageHaloTransition(
  origin: { x: number; y: number },
  updateDom: () => void | Promise<void>,
  config: HaloConfig = DEFAULT_HALO_CONFIG
): boolean {
  if (
    typeof document === 'undefined' ||
    !('startViewTransition' in document) ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    void updateDom();
    return false;
  }

  // Cleanly interrupt any previous in-flight transition so rapid clicks respond immediately
  cancelActiveHaloTransition();
  ensureGlobalViewTransitionCss();

  const root = document.documentElement;
  root.removeAttribute('data-theme-vt');
  root.setAttribute('data-halo-vt', 'active');

  const w = window.innerWidth;
  const h = window.innerHeight;
  const ox = origin.x;
  const oy = origin.y;
  const ringW = Math.max(12, config.width);
  const cornerDist = Math.max(
    Math.hypot(ox, h - oy),
    Math.hypot(w - ox, h - oy),
    Math.hypot(ox, oy),
    Math.hypot(w - ox, oy)
  );
  const maxR = cornerDist + 3 * ringW;

  // Calibrate an unhurried, silky sweep up to visualClearR while releasing
  // hit-testing cleanly as soon as the wavefront clears the screen.
  const visualClearR = Math.min(
    maxR,
    cornerDist + Math.max(config.focus.feather + 40, 1.85 * ringW)
  );
  const targetFrac = Math.min(0.995, visualClearR / maxR);
  const uClear = Math.min(
    1,
    Math.max(0.45, -Math.log2(Math.max(0.002, 1 - targetFrac * 0.998046875)) / 9)
  );
  const effectiveDur = Math.min(
    config.duration,
    Math.max(760, Math.min(1320, Math.round(config.duration * Math.max(0.62, uClear))))
  );

  // Smooth decelerating radial curve so the wavefront takes its time across the hero
  // before feathering out past the far edges.
  const smoothSweepRadius = (s: number, endR: number) =>
    endR * (1 - Math.pow(1 - Math.min(1, Math.max(0, s)), 2.25));

  // Smooth fade-out envelope during the final 30% so the halo settles with zero pop
  const envelopeAt = (s: number): number => {
    const base = Math.min(1, s / 0.08) * (1 - Math.pow(s, 2.1));
    if (s <= 0.7) return base;
    const tail = Math.max(0, 1 - (s - 0.7) / 0.3);
    return base * tail * tail;
  };

  root.style.setProperty('--halo-dur', `${effectiveDur}ms`);

  const canvas = document.createElement('canvas');
  canvas.className = 'halo-vt-canvas';
  canvas.style.cssText = `width:${w}px;height:${h}px;`;
  root.appendChild(canvas);

  const painter = createHaloCanvasPainter(canvas, w, h, ox, oy, config);
  painter.paint(0, 0);

  haloRunCounter += 1;
  const bendCtrl = createHaloBendController(w, h, ox, oy, config, `full-${haloRunCounter}`);
  const pairProps: Record<string, string> = bendCtrl ? { '--halo-bend': bendCtrl.filterCss } : {};
  const maskProps = {
    '--halo-ox': `${ox}px`,
    '--halo-oy': `${oy}px`,
    '--halo-feather': `${config.focus.feather}px`,
  };

  // Apply base Halo properties on :root BEFORE snapshot & WAAPI keyframes so Chrome 158+
  // compositor always resolves (ox, oy), feather, and SVG bend filter cleanly from frame 0.
  root.style.setProperty('--halo-ox', maskProps['--halo-ox']);
  root.style.setProperty('--halo-oy', maskProps['--halo-oy']);
  root.style.setProperty('--halo-feather', maskProps['--halo-feather']);
  root.style.setProperty('--halo-r', '0px');
  root.style.setProperty('--halo-blur', '0px');
  if (bendCtrl) {
    root.style.setProperty('--halo-bend', bendCtrl.filterCss);
  } else {
    root.style.removeProperty('--halo-bend');
  }

  const docWithVT = document as Document & {
    startViewTransition: (cb: () => void | Promise<void>) => ViewTransitionLike;
  };

  let rafId = 0;
  let preReadyTimer = 0;
  let safetyTimer = 0;
  let stopped = false;
  const anims: Animation[] = [];
  const startedAt = performance.now();

  const findInteractiveAtPoint = (x: number, y: number): HTMLElement | null => {
    const directHit = document.elementFromPoint(x, y);
    const matchedDirect = directHit?.closest(INTERACTIVE_SELECTOR) as HTMLElement | null;
    if (matchedDirect) return matchedDirect;

    // Fallback when Chromium defers hit-test cache invalidation right after skipTransition():
    // match live interactive elements inside the sticky header by viewport bounds.
    const navHeader = document.querySelector('header[data-sticky-nav="true"]');
    if (!navHeader) return null;
    const candidates = navHeader.querySelectorAll<HTMLElement>(INTERACTIVE_SELECTOR);
    for (const candidate of candidates) {
      const rect = candidate.getBoundingClientRect();
      if (
        rect.width > 0 &&
        rect.height > 0 &&
        x >= rect.left &&
        x <= rect.right &&
        y >= rect.top &&
        y <= rect.bottom
      ) {
        return candidate;
      }
    }
    return null;
  };

  const handleInterruptPointerDown = (event: PointerEvent) => {
    if (stopped) return;
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    // Interrupt immediately so Tap #1 never drops, even mid-sweep.
    cancelActiveHaloTransition();
    const interactive = findInteractiveAtPoint(event.clientX, event.clientY);
    if (interactive) {
      armInterruptedClickRecovery(interactive, event.clientX, event.clientY);
    }
  };

  const originInteractive = findInteractiveAtPoint(ox, oy);

  const handleInterruptPointerMove = (event: PointerEvent) => {
    if (stopped) return;
    if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
    // Ignore natural post-click cursor drift immediately after starting the transition.
    if (performance.now() - startedAt < 85) return;
    const navHeader = document.querySelector('header[data-sticky-nav="true"]');
    if (!navHeader) return;
    const navRect = navHeader.getBoundingClientRect();
    const insideNav =
      event.clientX >= navRect.left &&
      event.clientX <= navRect.right &&
      event.clientY >= navRect.top &&
      event.clientY <= navRect.bottom;
    if (!insideNav) return;

    const movedDist = Math.hypot(event.clientX - ox, event.clientY - oy);
    if (movedDist < 14) return;

    const hoveredInteractive = findInteractiveAtPoint(event.clientX, event.clientY);
    // Only release early if the user deliberately glided onto a DIFFERENT navbar link/control.
    if (
      !hoveredInteractive ||
      !navHeader.contains(hoveredInteractive) ||
      hoveredInteractive === originInteractive
    ) {
      return;
    }

    cancelActiveHaloTransition();
    hoveredInteractive.dispatchEvent(
      new PointerEvent('pointerover', {
        bubbles: true,
        pointerType: event.pointerType,
        clientX: event.clientX,
        clientY: event.clientY,
      })
    );
  };

  const handleInterruptKeyDown = (event: KeyboardEvent) => {
    if (stopped) return;
    if (
      event.key === 'Tab' ||
      event.key === 'Enter' ||
      event.key === 'Escape' ||
      ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k')
    ) {
      cancelActiveHaloTransition();
    }
  };

  const cleanup = () => {
    if (stopped) return;
    stopped = true;
    window.clearTimeout(preReadyTimer);
    window.clearTimeout(safetyTimer);
    window.removeEventListener('pointerdown', handleInterruptPointerDown, { capture: true });
    window.removeEventListener('pointermove', handleInterruptPointerMove, { capture: true });
    window.removeEventListener('keydown', handleInterruptKeyDown, { capture: true });
    cancelAnimationFrame(rafId);
    anims.forEach((a) => a.cancel());
    canvas.remove();
    bendCtrl?.destroy();
    root.style.removeProperty('--halo-dur');
    root.style.removeProperty('--halo-ox');
    root.style.removeProperty('--halo-oy');
    root.style.removeProperty('--halo-feather');
    root.style.removeProperty('--halo-r');
    root.style.removeProperty('--halo-blur');
    root.style.removeProperty('--halo-bend');
    if (activeHaloCleanup === cleanup) {
      root.removeAttribute('data-halo-vt');
      activeHaloCleanup = null;
    }
  };
  activeHaloCleanup = cleanup;

  window.addEventListener('pointerdown', handleInterruptPointerDown, { capture: true });
  window.addEventListener('pointermove', handleInterruptPointerMove, {
    capture: true,
    passive: true,
  });
  window.addEventListener('keydown', handleInterruptKeyDown, { capture: true });

  const vt = docWithVT.startViewTransition(updateDom);
  activeViewTransition = vt;

  // Pre-ready watchdog only fires if Chromium snapshot / lazy chunk stalls > 3.2s;
  // once vt.ready resolves, safetyTimer gives the full effectiveDur sweep window!
  preReadyTimer = window.setTimeout(() => {
    if (!stopped && activeViewTransition === vt) {
      cancelActiveHaloTransition();
    }
  }, 3200);

  vt.ready
    .then(() => {
      if (stopped) return;
      window.clearTimeout(preReadyTimer);
      safetyTimer = window.setTimeout(() => {
        if (!stopped && activeViewTransition === vt) {
          cancelActiveHaloTransition();
        }
      }, effectiveDur + 260);
      const addAnim = (pseudo: string, keyframes: Keyframe[], easing = 'linear') => {
        const anim = root.animate(keyframes, {
          duration: effectiveDur,
          fill: 'both',
          easing,
          pseudoElement: pseudo,
        });
        anims.push(anim);
        return anim;
      };

      const endR = Math.max(1, visualClearR);
      const curveStr = `linear(${Array.from({ length: 49 }, (_, i) => (smoothSweepRadius(i / 48, 1)).toFixed(4)).join(',')})`;
      const maskAnim = addAnim(
        '::view-transition-new(root)',
        [
          { ...maskProps, '--halo-r': '0px' },
          { ...maskProps, '--halo-r': `${endR}px` },
        ],
        curveStr
      );

      addAnim(
        '::view-transition-new(halo)',
        Array.from({ length: 25 }, (_, i) => ({
          opacity: envelopeAt(i / 24),
          offset: i / 24,
        }))
      );

      addAnim(
        '::view-transition-image-pair(root)',
        [0, 0.06, 0.55, 1].map((offset) => ({
          ...pairProps,
          '--halo-blur': `${config.focus.in * Math.max(0, Math.min(offset / 0.06, 1 - 1.8 * offset))}px`,
          offset,
        }))
      );

      const loop = () => {
        if (stopped) return;
        const s = Math.min(1, Math.max(0, Number(maskAnim.currentTime ?? 0) / effectiveDur));
        const r = smoothSweepRadius(s, endR);
        const inten = envelopeAt(s);
        painter.paint(r, inten);
        const bendIntensity = r - 1.6 * ringW > cornerDist ? 0 : inten;
        bendCtrl?.update(r, bendIntensity);
        if (s < 1) {
          rafId = requestAnimationFrame(loop);
        }
      };
      rafId = requestAnimationFrame(loop);
    })
    .catch(() => {
      cleanup();
    });

  vt.finished.finally(() => {
    if (activeViewTransition === vt) {
      activeViewTransition = null;
    }
    cleanup();
  });
  return true;
}
