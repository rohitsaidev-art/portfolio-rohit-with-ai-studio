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
    /** Displacement resolution divisor (kept for API/config parity) */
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
  duration: 1080,
  width: 180,
  flareMode: 'chromatic',
  flareColor: '#f5e35a',
  tint: 0.44,
  bend: {
    on: true,
    push: 24,
    split: 0.32,
    bevel: 28,
    edgeLight: 0.48,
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
    push: 16,
    split: 0.08,
    bevel: 22,
    edgeLight: 0.6,
    res: 8,
  },
  focus: {
    in: 2.5,
    feather: 68,
  },
};

export const CHROMATIC_LENS_PRESET: HaloConfig = {
  duration: 1050,
  width: 135,
  flareMode: 'chromatic',
  flareColor: '#f5e35a',
  tint: 0.56,
  bend: {
    on: true,
    push: 22,
    split: 0.24,
    bevel: 26,
    edgeLight: 0.68,
    res: 8,
  },
  focus: {
    in: 2.5,
    feather: 84,
  },
};

export const PRISM_BURST_PRESET: HaloConfig = {
  duration: 1150,
  width: 150,
  flareMode: 'prism',
  flareColor: '#ffd447',
  tint: 0.66,
  bend: {
    on: true,
    push: 28,
    split: 0.36,
    bevel: 30,
    edgeLight: 0.82,
    res: 8,
  },
  focus: {
    in: 3.2,
    feather: 92,
  },
};

const YELLOW_STOPS: Array<[number, number, number]> = [
  [236, 216, 76],
  [245, 227, 90],
  [254, 249, 145],
  [255, 250, 156],
];

// Optical cyan -> luminous ivory/gold -> violet dispersion fringes
const CHROMATIC_STOPS: Array<[number, number, number]> = [
  [82, 178, 255],
  [255, 242, 168],
  [255, 252, 232],
  [208, 124, 255],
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

/** Exact exponential wipe radius curve: n * (1 - 2^(-9t)) / 0.998046875 */
export function haloRadiusAt(t: number, maxRadius: number): number {
  const u = Math.min(1, Math.max(0, t));
  return (maxRadius * (1 - Math.pow(2, -9 * u))) / 0.998046875;
}

/** Smooth wavefront intensity envelope fade-in / fade-out */
export function haloIntensityAt(t: number): number {
  const u = Math.min(1, Math.max(0, t));
  return Math.min(1, u / 0.03) * (1 - Math.pow(u, 2.2));
}

function gaussianFalloff(q: number): number {
  return Math.exp(-1.1 * (q / 2) ** 2);
}

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.min(1, Math.max(0, (x - edge0) / (edge1 - edge0 || 1)));
  return t * t * (3 - 2 * t);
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

/**
 * Cross-browser 2D canvas optical water-ripple + prismatic caustic wavefront & edge shimmer.
 * Pairs a crisp specular water meniscus crest with separated chromatic fringes and a
 * delicate trailing capillary ripple so the liquid wave reads cleanly in Chrome, Arc, Safari & Firefox.
 */
export function createHaloCanvasPainter(
  canvas: HTMLCanvasElement,
  w: number,
  h: number,
  ox: number,
  oy: number,
  config: HaloConfig,
): HaloCanvasPainter {
  const scale = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 1.5) : 1;
  canvas.width = Math.max(1, Math.ceil(w * scale));
  canvas.height = Math.max(1, Math.ceil(h * scale));
  const ctx = canvas.getContext('2d');
  if (!ctx) return { paint: () => {} };
  ctx.scale(scale, scale);

  const stops = getPaletteStops(config.flareMode, config.flareColor);
  const sampleColor = createSampleColorFn(stops);
  const ringWidth = Math.max(16, config.width);
  const effectiveBand = Math.min(ringWidth, 140);

  // Calibrated spectral + caustic meniscus stops across normalized band [-2.4 .. +2.4]
  const ringSteps = Array.from({ length: 33 }, (_, i) => {
    const x = -2.4 + (i * 4.8) / 32;
    const rgb = sampleColor(x * 0.72).map(Math.round).join(',');
    // Sharp primary caustic ridge near 0 + subtle secondary capillary ripple near -1.15
    const mainCrest = Math.exp(-Math.pow(x / 0.42, 2));
    const secondaryRipple = 0.42 * Math.exp(-Math.pow((x + 1.15) / 0.28, 2));
    const softHalo = 0.48 * Math.exp(-Math.pow(x / 1.35, 2));
    const envelope = Math.min(1, mainCrest * 0.85 + secondaryRipple + softHalo);
    // Feather cleanly to 0 at both edges so no ring edge ever pops
    const edgeTaper = smoothstep(-2.4, -1.75, x) * smoothstep(2.4, 1.65, x);
    const alpha = Math.min(1, envelope * edgeTaper * config.tint).toFixed(3);
    return { x, color: `rgba(${rgb},${alpha})` };
  });

  const edgeColor = (q: number) =>
    sampleColor(q)
      .map((v) => Math.round(v + (255 - v) * 0.45))
      .join(',');

  const edgeStrips = Array.from({ length: 6 }, (_, i) => {
    const c = 3 * i + 1.5;
    return {
      d: 3 * i,
      a: c < 6 ? 1 - (0.63 * c) / 6 : 0.37 * (1 - (c - 6) / 12),
    };
  });

  return {
    paint(radiusPx: number, opacityMul = 1) {
      ctx.clearRect(0, 0, w, h);
      if (opacityMul <= 0.004 || radiusPx <= 0.5) return;

      ctx.globalAlpha = opacityMul;
      const halfSpan = 2.4 * effectiveBand;
      const r0 = Math.max(0, radiusPx - halfSpan);
      const r1 = Math.max(r0 + 1, radiusPx + halfSpan);
      const grad = ctx.createRadialGradient(ox, oy, r0, ox, oy, r1);
      let carry = '';
      for (const step of ringSteps) {
        const stop = (radiusPx + step.x * effectiveBand - r0) / (r1 - r0);
        if (stop <= 0) {
          carry = step.color;
        } else {
          if (carry) {
            grad.addColorStop(0, carry);
            carry = '';
          }
          grad.addColorStop(Math.min(1, Math.max(0, stop)), step.color);
        }
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      // Translucent optical meniscus + frosted caustic crest right along clip-path radius r
      // so the boundary between old and new pages dissolves smoothly inside the liquid wave
      if (radiusPx > 10) {
        ctx.save();
        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.52 * Math.min(1, config.tint * 1.3) * opacityMul).toFixed(3)})`;
        ctx.lineWidth = Math.max(4, effectiveBand * 0.14);
        ctx.beginPath();
        ctx.arc(ox, oy, radiusPx, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(255, 255, 255, ${(0.45 * config.tint * opacityMul).toFixed(3)})`;
        ctx.lineWidth = 2.4;
        ctx.beginPath();
        ctx.arc(ox, oy, radiusPx, 0, Math.PI * 2);
        ctx.stroke();

        const secR = radiusPx - 0.72 * effectiveBand;
        if (secR > 10) {
          ctx.strokeStyle = `rgba(140, 212, 255, ${(0.28 * config.tint * opacityMul).toFixed(3)})`;
          ctx.lineWidth = 1.6;
          ctx.beginPath();
          ctx.arc(ox, oy, secR, 0, Math.PI * 2);
          ctx.stroke();
        }
        ctx.restore();
      }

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

const RIPPLE_WAVE_PRIMARY_U = 0.72;
let cachedRippleNormalMapUrl: string | null = null;

/**
 * Generates and caches a single 512x512 radial water-ripple displacement PNG once.
 * Encodes radial unit normals * concentric water-wave packet (primary + 2 trailing ripples)
 * with smooth inner & outer clamping to exact neutral (128, 128) so there are zero
 * box seams, zero jagged artifacts, and zero per-frame base64 / img.decode() stalls.
 */
function getRadialRippleMapUrl(): string | null {
  if (cachedRippleNormalMapUrl) return cachedRippleNormalMapUrl;
  if (typeof document === 'undefined') return null;

  const size = 512;
  const half = size / 2;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  const img = ctx.createImageData(size, size);
  const d = img.data;

  for (let y = 0; y < size; y++) {
    const ny = (y + 0.5) / half - 1;
    for (let x = 0; x < size; x++) {
      const nx = (x + 0.5) / half - 1;
      const dist = Math.hypot(nx, ny);
      const p = (y * size + x) * 4;

      if (dist <= 0.0005 || dist >= 0.98) {
        d[p] = 128;
        d[p + 1] = 128;
        d[p + 2] = 128;
        d[p + 3] = 255;
        continue;
      }

      // Multi-crest liquid water-ripple packet
      const q0 = (dist - RIPPLE_WAVE_PRIMARY_U) / 0.125;
      const w0 = -1.78 * q0 * Math.exp(-q0 * q0);

      const q1 = (dist - 0.45) / 0.095;
      const w1 = -0.82 * q1 * Math.exp(-q1 * q1);

      const q2 = (dist - 0.24) / 0.075;
      const w2 = -0.36 * q2 * Math.exp(-q2 * q2);

      // Taper smoothly to 0 at both center (avoid pinch) and outer circle (avoid box edge)
      const taper = smoothstep(0.0, 0.08, dist) * smoothstep(0.98, 0.86, dist);
      const wave = Math.max(-1, Math.min(1, (w0 + w1 + w2) * taper));

      const ux = nx / dist;
      const uy = ny / dist;

      d[p] = Math.max(0, Math.min(255, Math.round(128 + 127 * wave * ux)));
      d[p + 1] = Math.max(0, Math.min(255, Math.round(128 + 127 * wave * uy)));
      d[p + 2] = 128;
      d[p + 3] = 255;
    }
  }

  ctx.putImageData(img, 0, 0);
  cachedRippleNormalMapUrl = canvas.toDataURL('image/png');
  return cachedRippleNormalMapUrl;
}

/**
 * Zero-allocation real-time optical water-ripple controller.
 * Uses a single cached normal map PNG backed by an exact neutral (128,128,128) feFlood
 * and updates SVG geometry + scale synchronously each animation frame at 60-120 FPS.
 */
export function createHaloBendController(
  w: number,
  h: number,
  ox: number,
  oy: number,
  config: HaloConfig,
  idSuffix = 'full',
  yOffset = 0,
): HaloBendController | null {
  if (typeof navigator === 'undefined' || typeof document === 'undefined') return null;
  if (!config.bend.on || w <= 0 || h <= 0) return null;

  // Safari WebKit can drop SVG url(#) displacement filters on large GPU layers,
  // whereas Chromium (Chrome/Arc/Edge) & Gecko (Firefox) accelerate them at 60 FPS on DOM elements.
  const ua = navigator.userAgent;
  const isSafariOnly = /Safari\//.test(ua) && !/Chrome\/|Chromium\/|Edg\//.test(ua);
  const dpr = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  if (isSafariOnly || 2 * w * dpr > 16384) {
    return null;
  }

  const mapUrl = getRadialRippleMapUrl();
  if (!mapUrl) return null;

  const localOy = oy - yOffset;
  const filterH = Math.max(h, h + 160);
  const bendId = `halo-bend-${idSuffix}`;
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.setAttribute('aria-hidden', 'true');
  svg.style.cssText =
    'position:fixed;top:0;left:0;width:0;height:0;pointer-events:none;overflow:hidden;';

  // Fill filter region (with generous 64px horizontal & 80px vertical overscan) with exact
  // 50% neutral displacement first (feFlood) so ripples never clip near viewport edges.
  const filterW = w + 128;
  svg.innerHTML =
    `<filter id="${bendId}" x="-64" y="-80" width="${filterW}" height="${filterH}" filterUnits="userSpaceOnUse" color-interpolation-filters="sRGB" primitiveUnits="userSpaceOnUse">` +
    `<feFlood x="-64" y="-80" width="${filterW}" height="${filterH}" flood-color="rgb(128,128,128)" flood-opacity="1" result="neutral"/>` +
    `<feImage x="${ox - 1}" y="${localOy - 1}" width="2" height="2" preserveAspectRatio="none" href="${mapUrl}" result="ripple"/>` +
    `<feComposite in="ripple" in2="neutral" operator="over" result="map"/>` +
    `<feDisplacementMap x="-64" y="-80" width="${filterW}" height="${filterH}" in="SourceGraphic" in2="map" scale="0" xChannelSelector="R" yChannelSelector="G"/>` +
    `</filter>`;

  (document.body ?? document.documentElement).appendChild(svg);
  const feImage = svg.querySelector('feImage');
  const feDisp = svg.querySelector('feDisplacementMap');

  let destroyed = false;
  const maxScale = Math.max(16, config.bend.push * 2.45);

  return {
    filterCss: `url(#${bendId})`,
    update(radiusPx: number, intensity: number) {
      if (destroyed || !feImage || !feDisp) return;
      if (intensity <= 0.008 || radiusPx <= 2) {
        feDisp.setAttribute('scale', '0');
        return;
      }

      const outerR = Math.max(36, radiusPx / RIPPLE_WAVE_PRIMARY_U);
      const left = ox - outerR;
      const top = localOy - outerR;
      const diam = outerR * 2;

      feImage.setAttribute('x', left.toFixed(1));
      feImage.setAttribute('y', top.toFixed(1));
      feImage.setAttribute('width', diam.toFixed(1));
      feImage.setAttribute('height', diam.toFixed(1));
      feDisp.setAttribute('scale', (maxScale * intensity).toFixed(2));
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
  :root[data-halo-vt="active"]::view-transition-image-pair(root) {
    filter: blur(var(--halo-blur, 0px));
  }
  :root[data-halo-vt="active"]::view-transition-old(root) {
    animation: halo-hold var(--halo-dur, 680ms) linear both;
    mix-blend-mode: normal;
  }
  :root[data-halo-vt="active"]::view-transition-new(root) {
    animation: halo-hold var(--halo-dur, 680ms) linear both;
    mix-blend-mode: normal;
    -webkit-mask-image: radial-gradient(circle at var(--halo-ox, 0px) var(--halo-oy, 0px), #000 calc(var(--halo-r, 0px) - var(--halo-feather, 120px)), transparent var(--halo-r, 0px));
    mask-image: radial-gradient(circle at var(--halo-ox, 0px) var(--halo-oy, 0px), #000 calc(var(--halo-r, 0px) - var(--halo-feather, 120px)), transparent var(--halo-r, 0px));
  }
  :root[data-halo-vt="active"]::view-transition-group(halo) { z-index: 9999; animation: none; }
  :root[data-halo-vt="active"]::view-transition-old(halo) { display: none; }
  :root[data-halo-vt="active"]::view-transition-new(halo) { animation: none; opacity: 1; mix-blend-mode: normal; }
  :root[data-halo-vt="active"]::view-transition-group(site-nav) { z-index: 10000; animation: none; }
  :root[data-halo-vt="active"]::view-transition-old(site-nav) { display: none; }
  :root[data-halo-vt="active"]::view-transition-new(site-nav) { animation: none; mix-blend-mode: normal; }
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
 * Immediately cancels any in-flight Optical Halo View Transition so rapid clicks
 * or theme switches never block or collide with one another.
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

function armInterruptedClickRecovery(
  interactive: HTMLElement,
  downX: number,
  downY: number,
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
      handled = true;
      cleanup();
      return;
    }
    const within =
      clickEvent.clientX === 0 && clickEvent.clientY === 0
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
 * Fallback non-View-Transition liquid ripple sweep for browsers without startViewTransition
 * (e.g. legacy Firefox / privacy mode). Renders the full chromatic water-ripple wavefront
 * alongside a clean soft page fade so navigation never snaps abruptly.
 */
function runNonVtFallbackRipple(
  origin: { x: number; y: number },
  updateDom: () => void | Promise<void>,
  config: HaloConfig,
): void {
  const root = document.documentElement;
  const w = window.innerWidth;
  const h = window.innerHeight;
  const ox = origin.x;
  const oy = origin.y;
  const cornerDist = Math.max(
    Math.hypot(ox, h - oy),
    Math.hypot(w - ox, h - oy),
    Math.hypot(ox, oy),
    Math.hypot(w - ox, oy),
  );
  const endR = cornerDist + 1.4 * Math.max(12, config.width);
  const dur = Math.min(720, Math.max(460, config.duration * 0.62));

  const mainEl = document.getElementById('main-content');
  if (mainEl) {
    mainEl.style.transition = 'opacity 220ms cubic-bezier(0.22, 1, 0.36, 1)';
    mainEl.style.opacity = '0.92';
  }
  void updateDom();
  if (mainEl) {
    requestAnimationFrame(() => {
      mainEl.style.opacity = '1';
      window.setTimeout(() => {
        mainEl.style.transition = '';
        mainEl.style.opacity = '';
      }, 260);
    });
  }

  const canvas = document.createElement('canvas');
  canvas.style.cssText = `position:fixed;inset:0;width:${w}px;height:${h}px;pointer-events:none;z-index:9999;`;
  root.appendChild(canvas);
  const painter = createHaloCanvasPainter(canvas, w, h, ox, oy, config);
  const t0 = performance.now();
  let stopped = false;
  let rafId = 0;

  const cleanup = () => {
    if (stopped) return;
    stopped = true;
    cancelAnimationFrame(rafId);
    canvas.remove();
    if (activeHaloCleanup === cleanup) {
      activeHaloCleanup = null;
    }
  };
  activeHaloCleanup = cleanup;

  const tick = () => {
    if (stopped) return;
    const s = Math.min(1, (performance.now() - t0) / dur);
    const r = endR * (1 - Math.pow(1 - s, 2.25));
    const inten = Math.min(1, s / 0.08) * (1 - Math.pow(s, 2.1));
    painter.paint(r, inten);
    if (s < 1) {
      rafId = requestAnimationFrame(tick);
    } else {
      cleanup();
    }
  };
  rafId = requestAnimationFrame(tick);
}

/**
 * Triggers a cross-browser optical water-ripple View Transition
 * (radial mask + physical lens push + chromatic caustic wavefront + viewport edge bevel).
 */
export function runFullPageHaloTransition(
  origin: { x: number; y: number },
  updateDom: () => void | Promise<void>,
  config: HaloConfig = DEFAULT_HALO_CONFIG,
): boolean {
  if (
    typeof document === 'undefined' ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    void updateDom();
    return false;
  }

  cancelActiveHaloTransition();

  if (!('startViewTransition' in document)) {
    runNonVtFallbackRipple(origin, updateDom, config);
    return false;
  }

  ensureGlobalViewTransitionCss();

  const root = document.documentElement;
  root.removeAttribute('data-theme-vt');
  root.setAttribute('data-halo-vt', 'active');

  const w = window.innerWidth;
  const h = window.innerHeight;
  const ox = origin.x;
  const oy = origin.y;
  const ringW = Math.max(16, config.width);
  const cornerDist = Math.max(
    Math.hypot(ox, h - oy),
    Math.hypot(w - ox, h - oy),
    Math.hypot(ox, oy),
    Math.hypot(w - ox, oy),
  );
  const maxR = cornerDist + 2.2 * ringW;
  const visualClearR = Math.min(
    maxR,
    cornerDist + Math.max(config.focus.feather + 48, 1.5 * ringW),
  );
  const targetFrac = Math.min(0.995, visualClearR / maxR);
  const uClear = Math.min(
    1,
    Math.max(0.55, -Math.log2(Math.max(0.002, 1 - targetFrac * 0.998046875)) / 9),
  );
  const effectiveDur = Math.min(
    config.duration,
    Math.max(760, Math.min(1250, Math.round(config.duration * Math.max(0.68, uClear)))),
  );

  const smoothSweepRadius = (s: number, endR: number) =>
    endR * (1 - Math.pow(1 - Math.min(1, Math.max(0, s)), 2.2));

  const envelopeAt = (s: number): number => {
    const base = Math.min(1, s / 0.07) * (1 - Math.pow(s, 2.15));
    if (s <= 0.72) return base;
    const tail = Math.max(0, 1 - (s - 0.72) / 0.28);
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
  const mainContentEl = document.getElementById('main-content');
  const mainTop = mainContentEl ? mainContentEl.getBoundingClientRect().top : 0;
  const bendCtrl = createHaloBendController(
    w,
    h,
    ox,
    oy,
    config,
    `full-${haloRunCounter}`,
    mainTop,
  );
  const prevMainFilter = mainContentEl?.style.filter ?? '';
  const pairProps: Record<string, string> = {};
  const maskProps = {
    '--halo-ox': `${ox}px`,
    '--halo-oy': `${oy}px`,
    '--halo-feather': `${config.focus.feather}px`,
  };

  root.style.setProperty('--halo-ox', maskProps['--halo-ox']);
  root.style.setProperty('--halo-oy', maskProps['--halo-oy']);
  root.style.setProperty('--halo-feather', maskProps['--halo-feather']);
  root.style.setProperty('--halo-r', '0px');
  root.style.setProperty('--halo-blur', '0px');
  if (mainContentEl && bendCtrl) {
    mainContentEl.style.filter = bendCtrl.filterCss;
  }

  const docWithVT = document as Document & {
    startViewTransition: (cb: () => void | Promise<void>) => ViewTransitionLike;
  };

  let rafId = 0;
  let preReadyTimer = 0;
  let safetyTimer = 0;
  let stopped = false;
  const anims: Animation[] = [];

  const findInteractiveAtPoint = (x: number, y: number): HTMLElement | null => {
    const directHit = document.elementFromPoint(x, y);
    const matchedDirect = directHit?.closest(INTERACTIVE_SELECTOR) as HTMLElement | null;
    if (matchedDirect) return matchedDirect;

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
    cancelActiveHaloTransition();
    const interactive = findInteractiveAtPoint(event.clientX, event.clientY);
    if (interactive) {
      armInterruptedClickRecovery(interactive, event.clientX, event.clientY);
    }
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
    window.removeEventListener('keydown', handleInterruptKeyDown, { capture: true });
    cancelAnimationFrame(rafId);
    anims.forEach((a) => a.cancel());
    canvas.remove();
    if (mainContentEl) {
      mainContentEl.style.filter = prevMainFilter;
    }
    bendCtrl?.destroy();
    root.style.removeProperty('--halo-dur');
    root.style.removeProperty('--halo-ox');
    root.style.removeProperty('--halo-oy');
    root.style.removeProperty('--halo-feather');
    root.style.removeProperty('--halo-r');
    root.style.removeProperty('--halo-blur');
    if (activeHaloCleanup === cleanup) {
      root.removeAttribute('data-halo-vt');
      activeHaloCleanup = null;
    }
  };
  activeHaloCleanup = cleanup;

  window.addEventListener('pointerdown', handleInterruptPointerDown, { capture: true });
  window.addEventListener('keydown', handleInterruptKeyDown, { capture: true });

  const vt = docWithVT.startViewTransition(updateDom);
  activeViewTransition = vt;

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
        try {
          const anim = root.animate(keyframes, {
            duration: effectiveDur,
            fill: 'both',
            easing,
            pseudoElement: pseudo,
          });
          anims.push(anim);
          return anim;
        } catch {
          return null;
        }
      };

      const endR = Math.max(1, visualClearR);
      const maskFrames = Array.from({ length: 25 }, (_, i) => {
        const s = i / 24;
        return {
          ...maskProps,
          '--halo-r': `${smoothSweepRadius(s, endR).toFixed(2)}px`,
          offset: s,
        };
      });
      const maskAnim = addAnim('::view-transition-new(root)', maskFrames, 'linear');

      // Subtle universal radial lens breathe on incoming & outgoing layers (works across Chrome, Safari, Firefox)
      const originCss = `${ox}px ${oy}px`;
      addAnim(
        '::view-transition-new(root)',
        [
          { transformOrigin: originCss, transform: 'scale(1.018)', offset: 0 },
          { transformOrigin: originCss, transform: 'scale(1.006)', offset: 0.45 },
          { transformOrigin: originCss, transform: 'scale(1)', offset: 1 },
        ],
        'cubic-bezier(0.22, 1, 0.36, 1)',
      );
      addAnim(
        '::view-transition-old(root)',
        [
          { transformOrigin: originCss, transform: 'scale(1)', offset: 0 },
          { transformOrigin: originCss, transform: 'scale(0.992)', offset: 1 },
        ],
        'cubic-bezier(0.22, 1, 0.36, 1)',
      );

      addAnim(
        '::view-transition-new(halo)',
        Array.from({ length: 25 }, (_, i) => ({
          opacity: envelopeAt(i / 24),
          offset: i / 24,
        })),
      );

      addAnim(
        '::view-transition-image-pair(root)',
        [0, 0.08, 0.55, 1].map((offset) => ({
          ...pairProps,
          '--halo-blur': `${(config.focus.in * Math.max(0, Math.min(offset / 0.08, 1 - 1.8 * offset))).toFixed(2)}px`,
          offset,
        })),
      );

      const animStart = performance.now();
      const loop = () => {
        if (stopped) return;
        const elapsed =
          maskAnim && maskAnim.currentTime !== null
            ? Number(maskAnim.currentTime)
            : performance.now() - animStart;
        const s = Math.min(1, Math.max(0, elapsed / effectiveDur));
        const r = smoothSweepRadius(s, endR);
        const inten = envelopeAt(s);

        // Keep root CSS vars in sync so engines that don't interpolate @property inside pseudo WAAPI still wipe cleanly
        root.style.setProperty('--halo-r', `${r.toFixed(1)}px`);
        const waveR = Math.max(0, r - config.focus.feather * 0.35);
        painter.paint(waveR, inten);
        const bendIntensity = waveR - 1.3 * ringW > cornerDist ? 0 : inten;
        bendCtrl?.update(waveR, bendIntensity);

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
