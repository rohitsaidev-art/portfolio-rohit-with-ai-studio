export interface TopMeshGradientConfig {
  presetId: string;
  colors: [string, string, string, string];
  intensity: number;
  chroma: number;
  heightPx: number;
  spread: number;
  fadePoint: number;
  speed: number;
}

export interface TopMeshPreset {
  id: string;
  label: string;
  note: string;
  config: TopMeshGradientConfig;
}

/**
 * Chromatic spectral palettes derived from the portfolio's optical prism and
 * halo dispersion system (src/transition/haloTransition.ts). Colors are ordered
 * along the perimeter of the color wheel so adjacent lobes blend into luminous
 * sky, mint, apricot, and orchid tones rather than crossing the muddy center.
 */
export const TOP_MESH_PRESETS: readonly TopMeshPreset[] = [
  {
    id: 'chromatic-prism',
    label: 'Chromatic Prism',
    note: 'Spectral sky cyan, aqua mint, prism gold, and optical rose ordered cleanly to stay luminous on white.',
    config: {
      presetId: 'chromatic-prism',
      colors: ['#4CACFF', '#7CF4C6', '#FFEC6E', '#FF76B2'],
      intensity: 0.24,
      chroma: 1.12,
      heightPx: 340,
      spread: 1.0,
      fadePoint: 0.72,
      speed: 0.75,
    },
  },
  {
    id: 'chromatic-lens',
    label: 'Chromatic Lens',
    note: 'Matches the page-transition optical dispersion palette: violet, sky cyan, aqua, and sunlit gold.',
    config: {
      presetId: 'chromatic-lens',
      colors: ['#D684FF', '#5CB8FF', '#8EEAD8', '#FCE876'],
      intensity: 0.24,
      chroma: 1.1,
      heightPx: 340,
      spread: 1.0,
      fadePoint: 0.72,
      speed: 0.75,
    },
  },
  {
    id: 'sunlit-halo',
    label: 'Sunlit Halo',
    note: 'Held-back prism canary yellow, apricot gold, rose magenta, and orchid haze.',
    config: {
      presetId: 'sunlit-halo',
      colors: ['#FFF078', '#FFD166', '#FF85A1', '#C88CFF'],
      intensity: 0.24,
      chroma: 1.08,
      heightPx: 350,
      spread: 1.02,
      fadePoint: 0.74,
      speed: 0.75,
    },
  },
  {
    id: 'leica-glass',
    label: 'Leica Glass',
    note: 'Cool architectural dispersion in optical cyan, seafoam, periwinkle, and violet glass.',
    config: {
      presetId: 'leica-glass',
      colors: ['#5CB8FF', '#8CE8DC', '#9DB8FF', '#DF9BFF'],
      intensity: 0.22,
      chroma: 1.08,
      heightPx: 320,
      spread: 0.98,
      fadePoint: 0.7,
      speed: 0.65,
    },
  },
  {
    id: 'peach-prism',
    label: 'Peach & Sky',
    note: 'Warm rose quartz, sunlit apricot, lemon cream, and clear horizon cyan.',
    config: {
      presetId: 'peach-prism',
      colors: ['#FF8AB8', '#FFBE78', '#FFF08A', '#7AD4FF'],
      intensity: 0.24,
      chroma: 1.1,
      heightPx: 350,
      spread: 1.02,
      fadePoint: 0.72,
      speed: 0.75,
    },
  },
] as const;

export const DEFAULT_TOP_MESH_CONFIG: TopMeshGradientConfig = TOP_MESH_PRESETS[0].config;

const HEX_COLOR_RE = /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/;

export function clampMeshNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, value));
}

function normalizeHex(input: unknown, fallback: string): string {
  if (typeof input !== 'string') return fallback;
  const trimmed = input.trim();
  if (!HEX_COLOR_RE.test(trimmed)) return fallback;
  if (trimmed.length === 4) {
    const r = trimmed[1];
    const g = trimmed[2];
    const b = trimmed[3];
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return trimmed.toUpperCase();
}

function rgbToHsl(r: number, g: number, b: number): [number, number, number] {
  const rn = r / 255;
  const gn = g / 255;
  const bn = b / 255;
  const max = Math.max(rn, gn, bn);
  const min = Math.min(rn, gn, bn);
  const l = (max + min) / 2;
  if (max === min) return [0, 0, l];
  const d = max - min;
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
  let h = 0;
  if (max === rn) h = (gn - bn) / d + (gn < bn ? 6 : 0);
  else if (max === gn) h = (bn - rn) / d + 2;
  else h = (rn - gn) / d + 4;
  return [h / 6, s, l];
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  if (s === 0) {
    const v = Math.round(l * 255);
    return [v, v, v];
  }
  const hue2rgb = (p: number, q: number, t: number) => {
    let tt = t;
    if (tt < 0) tt += 1;
    if (tt > 1) tt -= 1;
    if (tt < 1 / 6) return p + (q - p) * 6 * tt;
    if (tt < 1 / 2) return q;
    if (tt < 2 / 3) return p + (q - p) * (2 / 3 - tt) * 6;
    return p;
  };
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
  const p = 2 * l - q;
  return [
    Math.round(hue2rgb(p, q, h + 1 / 3) * 255),
    Math.round(hue2rgb(p, q, h) * 255),
    Math.round(hue2rgb(p, q, h - 1 / 3) * 255),
  ];
}

export function hexToRgba(hex: string, alpha: number, chroma = 1): string {
  const safeHex = normalizeHex(hex, '#4CACFF');
  let r = parseInt(safeHex.slice(1, 3), 16);
  let g = parseInt(safeHex.slice(3, 5), 16);
  let b = parseInt(safeHex.slice(5, 7), 16);

  const safeChroma = clampMeshNumber(chroma, 0.5, 1.5);
  if (Math.abs(safeChroma - 1) > 0.01) {
    const [h, s, l] = rgbToHsl(r, g, b);
    const boostedS = clampMeshNumber(s * safeChroma, 0, 1);
    const liftedL = safeChroma > 1 ? clampMeshNumber(l + (safeChroma - 1) * 0.04, 0, 0.92) : l;
    [r, g, b] = hslToRgb(h, boostedS, liftedL);
  }

  const safeAlpha = clampMeshNumber(alpha, 0, 1);
  return `rgba(${r}, ${g}, ${b}, ${safeAlpha.toFixed(3)})`;
}

export function normalizeTopMeshConfig(
  partial?: Partial<TopMeshGradientConfig> | null,
): TopMeshGradientConfig {
  const fallback = DEFAULT_TOP_MESH_CONFIG;
  const rawColors = Array.isArray(partial?.colors) ? partial.colors : fallback.colors;

  return {
    presetId:
      typeof partial?.presetId === 'string' && partial.presetId.trim().length > 0
        ? partial.presetId.trim()
        : fallback.presetId,
    colors: [
      normalizeHex(rawColors[0], fallback.colors[0]),
      normalizeHex(rawColors[1], fallback.colors[1]),
      normalizeHex(rawColors[2], fallback.colors[2]),
      normalizeHex(rawColors[3], fallback.colors[3]),
    ],
    intensity: Number(
      clampMeshNumber(partial?.intensity ?? fallback.intensity, 0.06, 0.55).toFixed(2),
    ),
    chroma: Number(
      clampMeshNumber(partial?.chroma ?? fallback.chroma, 0.6, 1.4).toFixed(2),
    ),
    heightPx: Math.round(clampMeshNumber(partial?.heightPx ?? fallback.heightPx, 180, 560)),
    spread: Number(clampMeshNumber(partial?.spread ?? fallback.spread, 0.7, 1.45).toFixed(2)),
    fadePoint: Number(
      clampMeshNumber(partial?.fadePoint ?? fallback.fadePoint, 0.4, 0.95).toFixed(2),
    ),
    speed: Number(clampMeshNumber(partial?.speed ?? fallback.speed, 0, 2).toFixed(2)),
  };
}
