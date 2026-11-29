# Optical Halo & Chromatic Dispersion Page Transition — Complete Standalone Guide & Code

A zero-dependency React + TypeScript page transition system combining click-origin View Transitions (`::view-transition-new(root)` radial mask wipe), a dynamic spectral/halo flare canvas with edge-bevel perimeter lighting, and real-time SVG `<feDisplacementMap>` optical lens refraction + RGB chromatic dispersion.

Configured with your saved **Chromatic Lens** default preset:
```json
{
  "duration": 1750,
  "width": 200,
  "flareMode": "chromatic",
  "flareColor": "#f5e35a",
  "tint": 0.22,
  "bend": {
    "on": true,
    "push": 13,
    "split": 0.24,
    "bevel": 26,
    "edgeLight": 0.35,
    "res": 8
  },
  "focus": {
    "in": 1,
    "feather": 140
  }
}
```

---

## 1. Prerequisites & Files

- **React 18+** (`react`, `react-dom` — uses native `document.startViewTransition` for full-page route transitions, or pure DOM/Canvas inside `<HaloPageTransition />`)
- **Browser Support Note:** The radial mask wipe + chromatic flare canvas works across modern Chromium/Safari/Firefox browsers; the real-time SVG `<feDisplacementMap>` chromatic lens refraction activates automatically on Chromium (`Chrome/`).
- **Files to add to your project:**
  1. `src/transition/haloTransition.ts`
  2. `src/transition/HaloPageTransition.tsx` (optional, if you want a scoped tab/page switcher container)

---

## 2. Usage Recipes

### Option A — Full-Window Route Transition (Next.js / React Router / Portfolio Nav Links)

Call `runFullPageHaloTransition(origin, updateDom)` whenever a nav link or button is clicked (wrap synchronous React state updates in `flushSync`, or resolve a Promise when your router pathname changes):

```tsx
import { flushSync } from "react-dom";
import { runFullPageHaloTransition, DEFAULT_HALO_CONFIG } from "./transition/haloTransition";

function NavButton({ onNavigate, children }: { onNavigate: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        runFullPageHaloTransition(
          { x: rect.left + rect.width / 2, y: rect.bottom },
          () => flushSync(() => onNavigate()),
          DEFAULT_HALO_CONFIG
        );
      }}
    >
      {children}
    </button>
  );
}
```

#### Automatic Global `<a href>` Interception (Next.js App Router Drop-In)

```tsx
"use client";
import { useEffect, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { runFullPageHaloTransition, DEFAULT_HALO_CONFIG } from "./transition/haloTransition";

export function GlobalHaloNav() {
  const router = useRouter();
  const pathname = usePathname();
  const resolveRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    resolveRef.current?.();
    resolveRef.current = null;
  }, [pathname]);

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const anchor = e.target instanceof Element ? e.target.closest("a[href]") as HTMLAnchorElement | null : null;
      if (!anchor || (anchor.target && anchor.target !== "_self") || anchor.hasAttribute("download")) return;
      const url = new URL(anchor.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname) return;

      e.preventDefault();
      const rect = anchor.getBoundingClientRect();
      runFullPageHaloTransition(
        { x: rect.left + rect.width / 2, y: rect.bottom },
        () =>
          new Promise<void>((resolve) => {
            const fallback = setTimeout(resolve, 2500);
            resolveRef.current = () => {
              clearTimeout(fallback);
              resolve();
            };
            router.push(url.pathname + url.search + url.hash);
          }),
        DEFAULT_HALO_CONFIG
      );
    };

    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, [router]);

  return null;
}
```

### Option B — Scoped Multi-Page Showcase Container

```tsx
import { HaloPageTransition, SAMPLE_HALO_PAGES } from "./transition/HaloPageTransition";
import { DEFAULT_HALO_CONFIG } from "./transition/haloTransition";

export function TransitionDemo() {
  return <HaloPageTransition pages={SAMPLE_HALO_PAGES} config={DEFAULT_HALO_CONFIG} />;
}
```

---

## 3. Tunable Variables Reference (`HaloConfig`)

| Property | Default (Saved) | Description |
| --- | --- | --- |
| `duration` | `1750` (ms) | Total expansion & refraction duration |
| `width` | `200` (px) | Width of the flare ring & lens wavefront |
| `flareMode` | `"chromatic"` | `"yellow"` \| `"chromatic"` \| `"prism"` \| `"custom"` |
| `flareColor` | `"#f5e35a"` | Custom primary flare hex when `flareMode === "custom"` |
| `tint` | `0.22` (`0..1`) | Wavefront flare opacity |
| `bend.on` | `true` | Enables SVG `<feDisplacementMap>` refraction + RGB split |
| `bend.push` | `13` | Radial optical lens displacement strength |
| `bend.split` | `0.24` | RGB chromatic dispersion channel separation |
| `bend.bevel` | `26` | Edge glass bevel warp strength near container borders |
| `bend.edgeLight` | `0.35` (`0..1`) | Perimeter edge shimmer intensity |
| `bend.res` | `8` (px) | Displacement BMP grid stride (`4–12`) |
| `focus.in` | `1` (px) | Brief peak Gaussian motion blur on entry |
| `focus.feather` | `140` (px) | Radial reveal mask edge softness |

---

## 4. File 1: `src/transition/haloTransition.ts`

```ts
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
  duration: 1750,
  width: 200,
  flareMode: 'chromatic',
  flareColor: '#f5e35a',
  tint: 0.22,
  bend: {
    on: true,
    push: 13,
    split: 0.24,
    bevel: 26,
    edgeLight: 0.35,
    res: 8,
  },
  focus: {
    in: 1,
    feather: 140,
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
            const q = (Math.hypot(x0 + ((x1 - x0) * s) / 16 - ox, y0 + ((y1 - y0) * s) / 16 - oy) - radiusPx) / ringWidth;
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

  const packId = `halo-pack-${idSuffix}`;
  const bendId = `halo-bend-${idSuffix}`;

  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.style.position = 'absolute';
  svg.style.pointerEvents = 'none';

  const leftRect = `x="0" y="0" width="${w}" height="${h}"`;
  const rightRect = `x="${w}" y="0" width="${w}" height="${h}"`;
  const openFilter = (id: string) =>
    `<filter id="${id}" x="0" y="0" width="200%" height="100%" color-interpolation-filters="sRGB" primitiveUnits="userSpaceOnUse">`;
  const makeChannelSplit = (scaleMul: number, ch: 0 | 1 | 2) => {
    const colVec = (idx: number) =>
      idx === ch ? ['1 0 0 0 0', '0 1 0 0 0', '0 0 1 0 0'][idx] : '0 0 0 0 0';
    return (
      `<feDisplacementMap ${leftRect} in="SourceGraphic" in2="map" scale="${64 * scaleMul}" xChannelSelector="R" yChannelSelector="G" result="d${ch}"/>` +
      `<feColorMatrix ${leftRect} in="d${ch}" type="matrix" values="${colVec(0)} ${colVec(1)} ${colVec(2)} 0 0 0 1 0" result="c${ch}"/>`
    );
  };

  const split = config.bend.split;
  svg.innerHTML =
    openFilter(packId) +
    `<feImage ${rightRect} preserveAspectRatio="none" href="data:image/bmp;base64,Qk06AAAAAAAAADYAAAAoAAAAAQAAAAEAAAABABgAAAAAAAQAAAAAAAAAAAAAAAAAAAAAAAAAgICAAA=="/>` +
    `<feGaussianBlur ${rightRect} stdDeviation="8" result="map"/>` +
    '<feMerge><feMergeNode in="SourceGraphic"/><feMergeNode in="map"/></feMerge></filter>' +
    openFilter(bendId) +
    `<feOffset ${leftRect} in="SourceGraphic" dx="${-w}" result="map"/>` +
    makeChannelSplit(1 + split, 0) +
    makeChannelSplit(1, 1) +
    makeChannelSplit(1 - split, 2) +
    `<feComposite ${leftRect} in="c0" in2="c1" operator="arithmetic" k2="1" k3="1" result="c01"/>` +
    `<feComposite ${leftRect} in="c01" in2="c2" operator="arithmetic" k2="1" k3="1"/></filter>`;

  document.documentElement.appendChild(svg);
  const feImage = svg.querySelector('feImage');

  const res = Math.max(4, Math.round(config.bend.res));
  const mapW = Math.ceil(w / res);
  const mapH = Math.ceil(h / res);
  const stride = (3 * mapW + 3) & -4;
  const bmp = new Uint8ClampedArray(54 + stride * mapH);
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
  const ringWidth = Math.max(12, config.width);

  return {
    filterCss: `url(#${packId}) url(#${bendId})`,
    update(radiusPx: number, intensity: number) {
      if (destroyed || !feImage || decoding) return;
      for (let py = 0; py < mapH; py++) {
        const wy = (py + 0.5) * res;
        const rowBase = 54 + (mapH - 1 - py) * stride;
        for (let px = 0; px < mapW; px++) {
          const wx = (px + 0.5) * res;
          const dx = wx - ox;
          const dy = wy - oy;
          const dist = Math.hypot(dx, dy) || 1;
          const q = (dist - radiusPx) / ringWidth;
          let sx = 0;
          let sy = 0;
          if (q > -3 && q < 3) {
            const a = 0.75 * q;
            const edgeFade = Math.max(0, Math.min(1, Math.min(wx, w - wx, h - wy, wy) / 56));
            const mag = 2.33 * config.bend.push * a * Math.exp(-a * a) * intensity * edgeFade;
            sx = (-mag * dx) / dist;
            sy = (-mag * dy) / dist;
            const bevelEnv = intensity * gaussianFalloff(q);
            const bevel = (d: number) => (d < 60 ? config.bend.bevel * (1 - d / 60) ** 2 * bevelEnv : 0);
            sx += bevel(wx) - bevel(w - wx);
            sy -= bevel(h - wy);
          }
          const off = rowBase + 3 * px;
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
@media (prefers-reduced-motion: no-preference) {
  .halo-vt-canvas { pointer-events: none; view-transition-name: halo; position: fixed; inset: 0; z-index: 9999; }
  ::view-transition-group(root) { animation: none; }
  ::view-transition-image-pair(root) { filter: var(--halo-bend,) blur(var(--halo-blur, 0px)); }
  ::view-transition-old(root) { animation: halo-hold var(--halo-dur, 1s) linear both; }
  ::view-transition-new(root) {
    animation: halo-hold var(--halo-dur, 1s) linear both;
    -webkit-mask-image: radial-gradient(circle at var(--halo-ox, 0px) var(--halo-oy, 0px), #000 calc(var(--halo-r, 0px) - var(--halo-feather, 60px)), transparent var(--halo-r, 0px));
    mask-image: radial-gradient(circle at var(--halo-ox, 0px) var(--halo-oy, 0px), #000 calc(var(--halo-r, 0px) - var(--halo-feather, 60px)), transparent var(--halo-r, 0px));
  }
  ::view-transition-group(halo) { z-index: 9999; animation: none; }
  ::view-transition-old(halo), ::view-transition-new(halo) { animation: none; opacity: 0; }
}
`;
  document.head.appendChild(style);
}

/**
 * Triggers a native full-page View Transition matching portfolios.here (window-wide radial mask + flare + chromatic lens bend).
 */
export function runFullPageHaloTransition(
  origin: { x: number; y: number },
  updateDom: () => void | Promise<void>,
  config: HaloConfig = DEFAULT_HALO_CONFIG
) {
  if (
    typeof document === 'undefined' ||
    !('startViewTransition' in document) ||
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  ) {
    updateDom();
    return;
  }

  ensureGlobalViewTransitionCss();

  const root = document.documentElement;
  const w = window.innerWidth;
  const h = window.innerHeight;
  const ox = origin.x;
  const oy = origin.y;
  const ringW = Math.max(12, config.width);
  const maxR = Math.max(Math.hypot(ox, h - oy), Math.hypot(w - ox, h - oy), Math.hypot(ox, oy), Math.hypot(w - ox, oy)) + 3 * ringW;
  const dur = config.duration;

  const canvas = document.createElement('canvas');
  canvas.className = 'halo-vt-canvas';
  canvas.style.cssText = `width:${w}px;height:${h}px;`;
  root.appendChild(canvas);

  const painter = createHaloCanvasPainter(canvas, w, h, ox, oy, config);
  painter.paint(0, 0);

  const bendCtrl = createHaloBendController(w, h, ox, oy, config, 'full');
  const pairProps: Record<string, string> = bendCtrl ? { '--halo-bend': bendCtrl.filterCss } : {};
  const maskProps = {
    '--halo-ox': `${ox}px`,
    '--halo-oy': `${oy}px`,
    '--halo-feather': `${config.focus.feather}px`,
  };

  const docWithVT = document as Document & {
    startViewTransition: (cb: () => void | Promise<void>) => {
      ready: Promise<void>;
      finished: Promise<void>;
    };
  };

  const vt = docWithVT.startViewTransition(updateDom);
  let rafId = 0;
  let stopped = false;
  const anims: Animation[] = [];

  vt.ready
    .then(() => {
      const addAnim = (pseudo: string, keyframes: Keyframe[], easing = 'linear') => {
        const anim = root.animate(keyframes, {
          duration: dur,
          fill: 'both',
          easing,
          pseudoElement: pseudo,
        });
        anims.push(anim);
        return anim;
      };

      const curveStr = `linear(${Array.from({ length: 61 }, (_, i) => (haloRadiusAt(i / 60, maxR) / maxR).toFixed(4)).join(',')})`;
      const maskAnim = addAnim(
        '::view-transition-new(root)',
        [
          { ...maskProps, '--halo-r': '0px' },
          { ...maskProps, '--halo-r': `${maxR}px` },
        ],
        curveStr
      );

      addAnim(
        '::view-transition-new(halo)',
        Array.from({ length: 31 }, (_, i) => ({
          opacity: haloIntensityAt(i / 30),
          offset: i / 30,
        }))
      );

      addAnim(
        '::view-transition-image-pair(root)',
        [0, 0.03, 0.5, 1].map((offset) => ({
          ...pairProps,
          '--halo-blur': `${config.focus.in * Math.max(0, Math.min(offset / 0.03, 1 - 2 * offset))}px`,
          offset,
        }))
      );

      const loop = () => {
        if (stopped) return;
        const u = Math.min(1, Math.max(0, Number(maskAnim.currentTime ?? 0) / dur));
        const r = haloRadiusAt(u, maxR);
        const inten = haloIntensityAt(u);
        painter.paint(r, inten);
        bendCtrl?.update(r, inten);
        rafId = requestAnimationFrame(loop);
      };
      rafId = requestAnimationFrame(loop);
    })
    .catch(() => {});

  vt.finished.finally(() => {
    stopped = true;
    cancelAnimationFrame(rafId);
    anims.forEach((a) => a.cancel());
    canvas.remove();
    bendCtrl?.destroy();
  });
}
```

---

## 5. File 2: `src/transition/HaloPageTransition.tsx`

```tsx
import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import {
  createHaloBendController,
  createHaloCanvasPainter,
  DEFAULT_HALO_CONFIG,
  haloIntensityAt,
  haloRadiusAt,
  type HaloBendController,
  type HaloConfig,
} from './haloTransition';

export interface HaloTransitionPage {
  id: string;
  label: string;
  eyebrow: string;
  title: string;
  lead: string;
  accent: string;
  bg: string;
  ink: string;
  mutedInk: string;
  cardBg: string;
  border: string;
  entries: Array<{ title: string; role: string; url: string }>;
}

export const SAMPLE_HALO_PAGES: HaloTransitionPage[] = [
  {
    id: 'why',
    label: 'Why',
    eyebrow: '01 · MANIFESTO',
    title: 'People who built their own corner of the web.',
    lead: 'Personal websites carry texture that hosted profiles strip away — typography choices, optical experiments, and quiet details that feel unmistakably authored.',
    accent: '#b8860b',
    bg: '#f7f5ef',
    ink: '#171715',
    mutedInk: '#6b685f',
    cardBg: '#ffffff',
    border: 'rgba(23, 23, 21, 0.1)',
    entries: [
      { title: 'Handcrafted Navigation', role: 'Spatial origin wipes', url: 'origin.local' },
      { title: 'Optical Wavefront', role: 'Radial refraction & dispersion', url: 'prism.site' },
      { title: 'Tactile Interfaces', role: 'Physical paper & light', url: 'paper.studio' },
    ],
  },
  {
    id: 'directory',
    label: 'Directory',
    eyebrow: '02 · ARCHIVE INDEX',
    title: 'Independent portfolios worth clicking slowly.',
    lead: 'Every navigation event radiates cleanly from the exact link you pressed, refracting underlying text and borders across an expanding optical halo.',
    accent: '#2563eb',
    bg: '#eef2f6',
    ink: '#0f172a',
    mutedInk: '#475569',
    cardBg: '#ffffff',
    border: 'rgba(15, 23, 42, 0.1)',
    entries: [
      { title: 'Zihan — Desk Objects', role: 'WebGL2 & Tri-Fold Paper', url: 'z1han.com' },
      { title: 'Studio Airo', role: 'Crumpled Shader & Copier', url: 'studioairo.framer' },
      { title: 'Shreyas Patil', role: 'Watercolor Journal 3D Book', url: 'shreyaspatil.net' },
    ],
  },
  {
    id: 'optics',
    label: 'Optics',
    eyebrow: '03 · CHROMATIC STUDY',
    title: 'Dispersion, bevel light, and soft edge feathering.',
    lead: 'Tune the wavefront width, radial push, RGB split, edge bevel lighting, and flare spectrum live on the right panel — then click any tab to fire from your cursor.',
    accent: '#7c3aed',
    bg: '#161618',
    ink: '#f5f5f2',
    mutedInk: '#a1a1aa',
    cardBg: '#202024',
    border: 'rgba(255, 255, 255, 0.12)',
    entries: [
      { title: 'R / G / B Split', role: 'Triple feDisplacementMap pass', url: 'dispersion.fx' },
      { title: '24-Bit Normal BMP', role: '60fps edge-bevel displacement', url: 'normalmap.svg' },
      { title: 'Edge Caustics', role: 'Perimeter shimmer strip highlight', url: 'caustics.gl' },
    ],
  },
  {
    id: 'submit',
    label: 'Submit',
    eyebrow: '04 · OPEN CALL',
    title: 'Built something tactile? Drop your domain.',
    lead: 'Notice how dark-to-light and light-to-dark page transitions feel completely effortless when the new surface grows seamlessly out of your pointer.',
    accent: '#059669',
    bg: '#fdf7ec',
    ink: '#1f1c16',
    mutedInk: '#6e6556',
    cardBg: '#fffdf9',
    border: 'rgba(31, 28, 22, 0.11)',
    entries: [
      { title: 'View Transitions Ready', role: 'Works across routes or tabs', url: 'startViewTransition' },
      { title: 'Reduced Motion Safe', role: 'Honors prefers-reduced-motion', url: 'a11y.matchMedia' },
      { title: 'Customizable Props', role: 'Yellow flare to full prism', url: 'halo-dials.ts' },
    ],
  },
];

export interface HaloPageTransitionProps {
  /** Pages to navigate between inside the scoped viewport */
  pages?: HaloTransitionPage[];
  /** Halo transition tuning configuration */
  config?: HaloConfig;
  /** Controlled active page id */
  activePageId?: string;
  /** Callback when navigation occurs, receiving destination id and exact click origin */
  onNavigate?: (pageId: string, origin: { x: number; y: number }) => void;
}

export function HaloPageTransition({
  pages = SAMPLE_HALO_PAGES,
  config = DEFAULT_HALO_CONFIG,
  activePageId: controlledId,
  onNavigate,
}: HaloPageTransitionProps) {
  const uid = useId().replace(/[^\w-]/g, '');
  const [internalId, setInternalId] = useState(pages[0]?.id ?? 'why');
  const activeId = controlledId ?? internalId;

  const [outgoingPage, setOutgoingPage] = useState<HaloTransitionPage | null>(null);
  const [isTransitioning, setIsTransitioning] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const pairRef = useRef<HTMLDivElement>(null);
  const newLayerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const rafRef = useRef<number>(0);
  const bendRef = useRef<HaloBendController | null>(null);
  const originRef = useRef<{ ox: number; oy: number; feather: number }>({ ox: 200, oy: 24, feather: 60 });

  const activePage = pages.find((p) => p.id === activeId) ?? pages[0];

  const stopActiveAnimation = useCallback(() => {
    if (rafRef.current) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = 0;
    }
    bendRef.current?.destroy();
    bendRef.current = null;
    if (pairRef.current) {
      pairRef.current.style.filter = '';
    }
    if (newLayerRef.current) {
      newLayerRef.current.style.maskImage = '';
      newLayerRef.current.style.webkitMaskImage = '';
    }
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx?.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
  }, []);

  useEffect(() => stopActiveAnimation, [stopActiveAnimation]);

  const startTransition = useCallback(
    (nextPage: HaloTransitionPage, clientX?: number, clientY?: number, triggerEl?: HTMLElement | null) => {
      if (nextPage.id === activeId) return;

      const stage = stageRef.current;
      if (!stage) {
        if (controlledId === undefined) setInternalId(nextPage.id);
        return;
      }

      const rect = stage.getBoundingClientRect();
      let ox = rect.width / 2;
      let oy = 24;
      if (clientX !== undefined && clientY !== undefined && (clientX !== 0 || clientY !== 0)) {
        ox = clientX - rect.left;
        oy = clientY - rect.top;
      } else if (triggerEl) {
        const er = triggerEl.getBoundingClientRect();
        ox = er.left + er.width / 2 - rect.left;
        oy = er.bottom - rect.top;
      }

      onNavigate?.(nextPage.id, { x: ox, y: oy });

      const reduced =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (reduced) {
        if (controlledId === undefined) setInternalId(nextPage.id);
        setOutgoingPage(null);
        setIsTransitioning(false);
        return;
      }

      stopActiveAnimation();
      setOutgoingPage(activePage);
      if (controlledId === undefined) setInternalId(nextPage.id);
      setIsTransitioning(true);

      const w = Math.max(1, Math.round(rect.width));
      const h = Math.max(1, Math.round(rect.height));
      const ringW = Math.max(12, config.width);
      const maxR =
        Math.max(
          Math.hypot(ox, oy),
          Math.hypot(w - ox, oy),
          Math.hypot(ox, h - oy),
          Math.hypot(w - ox, h - oy)
        ) +
        3 * ringW;
      const dur = Math.max(150, config.duration);
      const feather = config.focus.feather;

      const canvas = canvasRef.current;
      const painter = canvas ? createHaloCanvasPainter(canvas, w, h, ox, oy, config) : null;
      const bend = createHaloBendController(w, h, ox, oy, config, `scope-${uid}`);
      bendRef.current = bend;

      const startAt = performance.now();
      originRef.current = { ox, oy, feather };

      const tick = (now: number) => {
        const u = Math.min(1, Math.max(0, (now - startAt) / dur));
        const r = haloRadiusAt(u, maxR);
        const inten = haloIntensityAt(u);

        const blurPx = config.focus.in * Math.max(0, Math.min(u / 0.03, 1 - 2 * u));
        if (pairRef.current) {
          const filters: string[] = [];
          if (bend) filters.push(bend.filterCss);
          if (blurPx > 0.05) filters.push(`blur(${blurPx.toFixed(2)}px)`);
          pairRef.current.style.filter = filters.join(' ');
        }

        if (newLayerRef.current) {
          const inner = (r - feather).toFixed(1);
          const outer = r.toFixed(1);
          const mask = `radial-gradient(circle at ${ox.toFixed(1)}px ${oy.toFixed(1)}px, #000 ${inner}px, transparent ${outer}px)`;
          newLayerRef.current.style.webkitMaskImage = mask;
          newLayerRef.current.style.maskImage = mask;
        }

        painter?.paint(r, inten);
        bend?.update(r, inten);

        if (u < 1) {
          rafRef.current = requestAnimationFrame(tick);
        } else {
          stopActiveAnimation();
          setOutgoingPage(null);
          setIsTransitioning(false);
        }
      };

      // Paint initial frame synchronously cleanly
      painter?.paint(0, 0);
      rafRef.current = requestAnimationFrame(tick);
    },
    [activeId, activePage, config, controlledId, onNavigate, stopActiveAnimation, uid]
  );

  // Use layout effect to avoid 1-frame flash before initial mask applies
  useLayoutEffect(() => {
    if (isTransitioning && newLayerRef.current && !newLayerRef.current.style.maskImage) {
      const { ox, oy, feather } = originRef.current;
      const zeroMask = `radial-gradient(circle at ${ox.toFixed(1)}px ${oy.toFixed(1)}px, #000 -${feather}px, transparent 0px)`;
      newLayerRef.current.style.webkitMaskImage = zeroMask;
      newLayerRef.current.style.maskImage = zeroMask;
    }
  }, [isTransitioning]);

  const renderPageBody = (page: HaloTransitionPage, isInteractiveLayer: boolean) => (
    <div
      style={{
        backgroundColor: page.bg,
        color: page.ink,
        minHeight: '100%',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      {/* Top Browser/Site Bar — clicks start the radial ripple from exact nav button coordinates */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '14px 20px',
          borderBottom: `1px solid ${page.border}`,
        }}
      >
        <div className="flex items-center gap-2 text-xs font-semibold tracking-tight">
          <span
            className="inline-flex size-4 items-center justify-center rounded-full text-[9px] font-bold"
            style={{ backgroundColor: page.ink, color: page.bg }}
          >
            p
          </span>
          <span>portfolios.here</span>
        </div>

        <nav className="flex items-center gap-1" aria-label="Demo site navigation">
          {pages.map((p) => {
            const current = p.id === page.id;
            return (
              <button
                key={p.id}
                type="button"
                tabIndex={isInteractiveLayer ? 0 : -1}
                onClick={(e) => startTransition(p, e.clientX, e.clientY, e.currentTarget)}
                className="cursor-pointer rounded-full px-3 py-1 text-xs font-medium transition-colors"
                style={{
                  backgroundColor: current ? page.ink : 'transparent',
                  color: current ? page.bg : page.mutedInk,
                }}
              >
                {p.label}
              </button>
            );
          })}
        </nav>
      </div>

      {/* Page Editorial Body */}
      <div className="flex flex-1 flex-col justify-between p-6 sm:p-8">
        <div>
          <span
            className="inline-block font-mono text-[10px] font-semibold tracking-widest uppercase"
            style={{ color: page.accent }}
          >
            {page.eyebrow}
          </span>
          <h3 className="mt-2 font-serif text-2xl leading-tight font-medium tracking-tight sm:text-[28px]">
            {page.title}
          </h3>
          <p className="mt-3 max-w-lg text-[13px] leading-relaxed" style={{ color: page.mutedInk }}>
            {page.lead}
          </p>
        </div>

        {/* Bottom Index Cards */}
        <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {page.entries.map((entry, idx) => {
            const nextTarget = pages[(pages.findIndex((x) => x.id === page.id) + idx + 1) % pages.length];
            return (
              <button
                key={entry.title}
                type="button"
                tabIndex={isInteractiveLayer ? 0 : -1}
                onClick={(e) => startTransition(nextTarget, e.clientX, e.clientY, e.currentTarget)}
                className="flex cursor-pointer flex-col items-start rounded-xl p-3.5 text-left transition hover:scale-[1.015]"
                style={{
                  backgroundColor: page.cardBg,
                  border: `1px solid ${page.border}`,
                }}
              >
                <span className="text-xs font-semibold">{entry.title}</span>
                <span className="mt-0.5 text-[11px]" style={{ color: page.mutedInk }}>
                  {entry.role}
                </span>
                <span
                  className="mt-2.5 font-mono text-[10px]"
                  style={{ color: page.accent }}
                >
                  {entry.url} →
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <div
      ref={stageRef}
      className="relative w-full overflow-hidden rounded-2xl border border-stone-200/90 shadow-sm select-none"
      style={{ minHeight: 410 }}
    >
      {/* Image-pair container receives SVG #halo-pack + #halo-bend chromatic lens distortion + blur */}
      <div ref={pairRef} className="relative h-full w-full" style={{ minHeight: 410 }}>
        {/* Outgoing page underneath during active ripple */}
        {isTransitioning && outgoingPage && (
          <div aria-hidden="true" className="absolute inset-0">
            {renderPageBody(outgoingPage, false)}
          </div>
        )}

        {/* Active / Incoming page masked by expanding radial halo */}
        <div
          ref={newLayerRef}
          className={isTransitioning ? 'absolute inset-0' : 'relative h-full w-full'}
          style={{ minHeight: 410 }}
        >
          {renderPageBody(activePage, true)}
        </div>
      </div>

      {/* Floating Gaussian Flare & Perimeter Edge-Light Canvas */}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 h-full w-full"
        style={{ zIndex: 20 }}
      />
    </div>
  );
}
```
