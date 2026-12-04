import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type CSSProperties,
} from 'react';
import { Mesh, Program, Renderer, Texture, Triangle } from 'ogl';
import { prefersReducedMotion } from '../utils/scroll';
import { isHaloTransitionActive } from '../transition/haloTransition';
import { TechTextHeading, type TechTextHeadingProps } from './TechTextHeading';

export type WarpTextLensMode = 'bulge' | 'pinch' | 'swirl';

export interface WarpTextConfig {
  presetId: string;
  lens: WarpTextLensMode;
  warpStrength: number;
  warpScale: number;
  speed: number;
  pointerInfluence: number;
  pointerStrength: number;
  refraction: number;
  chromatic: number;
  ripple: boolean;
  clickRipple: boolean;
  idleDrift: number;
  hoverOnly: boolean;
}

export interface WarpTextPreset {
  id: string;
  label: string;
  note: string;
  config: WarpTextConfig;
}

export const DEFAULT_WARP_TEXT_CONFIG: WarpTextConfig = {
  presetId: 'optical-glass',
  lens: 'bulge',
  warpStrength: 0.03,
  warpScale: 1.7,
  speed: 0.55,
  pointerInfluence: 0.56,
  pointerStrength: 0.32,
  refraction: 0.018,
  chromatic: 0.28,
  ripple: true,
  clickRipple: true,
  idleDrift: 0,
  hoverOnly: true,
};

/** Active site-wide WarpText configuration used by portfolio page <h1> headers */
export const SITE_WARP_TEXT_CONFIG: WarpTextConfig = DEFAULT_WARP_TEXT_CONFIG;

export const WARP_TEXT_PRESETS: readonly WarpTextPreset[] = [
  {
    id: 'optical-glass',
    label: 'Optical Glass',
    note: 'Restrained bulge lens with gentle spectral split, crisp static typography at rest',
    config: { ...DEFAULT_WARP_TEXT_CONFIG },
  },
  {
    id: 'chromatic-prism',
    label: 'Chromatic Prism',
    note: 'Richer RGB glass dispersion aligned with the portfolio optical halo language',
    config: {
      presetId: 'chromatic-prism',
      lens: 'bulge',
      warpStrength: 0.04,
      warpScale: 1.85,
      speed: 0.6,
      pointerInfluence: 0.42,
      pointerStrength: 0.36,
      refraction: 0.028,
      chromatic: 0.55,
      ripple: true,
      clickRipple: true,
      idleDrift: 0,
      hoverOnly: true,
    },
  },
  {
    id: 'liquid-swirl',
    label: 'Liquid Swirl',
    note: 'Soft vortex twist under the cursor with subtle fluid drift on hover',
    config: {
      presetId: 'liquid-swirl',
      lens: 'swirl',
      warpStrength: 0.05,
      warpScale: 1.6,
      speed: 0.65,
      pointerInfluence: 0.38,
      pointerStrength: 0.32,
      refraction: 0.02,
      chromatic: 0.24,
      ripple: true,
      clickRipple: true,
      idleDrift: 0,
      hoverOnly: true,
    },
  },
  {
    id: 'precision-pinch',
    label: 'Precision Pinch',
    note: 'Focused concave pull toward the pointer with crisp hairline edge refraction',
    config: {
      presetId: 'precision-pinch',
      lens: 'pinch',
      warpStrength: 0.025,
      warpScale: 1.9,
      speed: 0.5,
      pointerInfluence: 0.36,
      pointerStrength: 0.34,
      refraction: 0.018,
      chromatic: 0.16,
      ripple: false,
      clickRipple: true,
      idleDrift: 0,
      hoverOnly: true,
    },
  },
  {
    id: 'react-bits-default',
    label: 'React Bits Default',
    note: 'Original upstream @react-bits/WarpText-JS-CSS defaults with continuous drift',
    config: {
      presetId: 'react-bits-default',
      lens: 'bulge',
      warpStrength: 0.08,
      warpScale: 1.7,
      speed: 0.55,
      pointerInfluence: 0.42,
      pointerStrength: 0.38,
      refraction: 0.018,
      chromatic: 0,
      ripple: true,
      clickRipple: true,
      idleDrift: 0.2,
      hoverOnly: false,
    },
  },
];

const LENS_MODES: Record<WarpTextLensMode, number> = {
  bulge: 0,
  pinch: 1,
  swirl: 2,
};

const INTRO_MS = 1600;
const RIPPLE_LIFE = 1.6;
const MAX_CLICKS = 4;

const VERTEX_SHADER = `#version 300 es
in vec2 position;
in vec2 uv;
out vec2 vUv;
void main() {
  vUv = uv;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `#version 300 es
precision highp float;

uniform sampler2D uTextTexture;
uniform vec2 uResolution;
uniform vec2 uPointer;
uniform float uPointerActive;
uniform float uAmbientMix;
uniform float uTime;
uniform float uWarpStrength;
uniform float uWarpScale;
uniform float uSpeed;
uniform float uPointerInfluence;
uniform float uPointerStrength;
uniform float uRefraction;
uniform float uChromatic;
uniform float uRipple;
uniform float uMotion;
uniform float uLens;
uniform float uIntro;
uniform float uReveal;
uniform float uBackdrop;
uniform vec4 uClicks[4];

in vec2 vUv;
out vec4 fragColor;

float hash(vec2 p) {
  p = fract(p * vec2(123.34, 456.21));
  p += dot(p, p + 45.32);
  return fract(p.x * p.y);
}

float noise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);

  float a = hash(i);
  float b = hash(i + vec2(1.0, 0.0));
  float c = hash(i + vec2(0.0, 1.0));
  float d = hash(i + vec2(1.0, 1.0));

  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float value = 0.0;
  float amplitude = 0.5;
  for (int i = 0; i < 4; i++) {
    value += amplitude * noise(p);
    p *= 2.02;
    amplitude *= 0.5;
  }
  return value;
}

vec4 sampleText(vec2 uv) {
  if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
    return vec4(0.0);
  }
  return texture(uTextTexture, uv);
}

void main() {
  vec2 uv = vUv;
  float aspect = uResolution.x / max(uResolution.y, 1.0);
  float time = uTime * uSpeed;
  float scale = max(uWarpScale, 0.001);

  vec2 drift = vec2(time * 0.055, -time * 0.045);
  float n1 = fbm(uv * scale * 3.1 + drift);
  float n2 = fbm((uv + 19.17) * scale * 3.4 - drift.yx);
  vec2 ambient = (vec2(n1, n2) - 0.5) * (uWarpStrength * 0.045 * uMotion * uAmbientMix + uIntro * 0.18);

  vec2 pointerDelta = uv - uPointer;
  vec2 aspectDelta = vec2(pointerDelta.x * aspect, pointerDelta.y);
  float dist = length(aspectDelta);
  float radius = max(uPointerInfluence, 0.001);
  float t = clamp(dist / radius, 0.0, 1.0);
  float lens = smoothstep(radius, 0.0, dist) * uPointerActive;
  float bulge = t * (1.0 - t) * (1.0 - t) * 6.75 * uPointerActive;
  vec2 dir = dist > 0.0001 ? vec2(aspectDelta.x / aspect, aspectDelta.y) / dist : vec2(0.0);

  float rippleWave = sin(dist * 28.0 - time * 4.2) * 0.5 + 0.5;
  float rippleRing = (rippleWave - 0.5) * uRipple;
  vec2 pointerWarp = dir * rippleRing * bulge * uPointerStrength * 0.016;

  if (uLens > 1.5) {
    float twist = (1.0 - t) * (1.0 - t) * uPointerActive * uPointerStrength * 2.4;
    float s = sin(twist);
    float c = cos(twist);
    vec2 turned = vec2(aspectDelta.x * c - aspectDelta.y * s, aspectDelta.x * s + aspectDelta.y * c);
    pointerWarp += vec2(turned.x / aspect, turned.y) - pointerDelta;
  } else {
    float side = uLens > 0.5 ? -1.0 : 1.0;
    pointerWarp -= dir * side * bulge * uPointerStrength * 0.045;
  }

  vec2 shock = vec2(0.0);
  float shockLight = 0.0;
  for (int i = 0; i < 4; i++) {
    vec4 click = uClicks[i];
    if (click.w <= 0.0) continue;
    vec2 clickDelta = uv - click.xy;
    vec2 clickAspect = vec2(clickDelta.x * aspect, clickDelta.y);
    float clickDist = length(clickAspect);
    float age = click.z;
    float offset = (clickDist - age * 0.9) / (0.06 + age * 0.06);
    float fade = 1.0 - smoothstep(0.0, 1.6, age);
    float energy = exp(-offset * offset) * fade * smoothstep(0.0, 0.08, age) * click.w;
    vec2 clickDir = clickDist > 0.0001 ? vec2(clickAspect.x / aspect, clickAspect.y) / clickDist : vec2(0.0);
    shock -= clickDir * offset * energy * 0.09;
    shockLight += energy;
  }

  vec2 bend = pointerWarp + shock;
  vec2 rest = uv + ambient;
  vec2 splitDir = ambient + bend;
  float splitLen = length(splitDir);
  splitDir = splitLen > 0.00001 ? splitDir / splitLen : vec2(0.7071, 0.7071);
  vec2 split = splitDir * uRefraction * 0.16 * (0.35 * uAmbientMix + lens * 1.65 + uIntro * 3.0);
  float dispersion = uChromatic * 0.5;

  vec3 ink = vec3(0.0);
  vec3 cover = vec3(0.0);
  vec3 weight = vec3(0.0);
  for (int i = 0; i < 7; i++) {
    float k = 1.0 - float(i) / 3.0;
    vec4 tap = sampleText(rest + bend * (1.0 + dispersion * k) + split * k);
    vec3 band = vec3(max(k, 0.0), 1.0 - abs(k), max(-k, 0.0));
    ink += tap.rgb * band;
    cover += tap.a * band;
    weight += band;
  }
  ink /= weight;
  cover /= weight;
  float a = max(max(cover.r, cover.g), cover.b);
  vec3 color = ink + (a - cover) * uBackdrop;
  color = min(color + (lens + shockLight * 0.5) * cover.g * 0.055, vec3(a));
  fragColor = vec4(color, a) * uReveal;
}
`;

function clampRange(value: number, min: number, max: number, fallback: number): number {
  if (!Number.isFinite(value)) return fallback;
  return Math.min(max, Math.max(min, value));
}

export function normalizeWarpTextConfig(
  input?: Partial<WarpTextConfig> | null,
): WarpTextConfig {
  const base = DEFAULT_WARP_TEXT_CONFIG;
  if (!input) return { ...base };
  const lens: WarpTextLensMode =
    input.lens === 'bulge' || input.lens === 'pinch' || input.lens === 'swirl'
      ? input.lens
      : base.lens;
  return {
    presetId: typeof input.presetId === 'string' && input.presetId.trim() ? input.presetId : 'custom',
    lens,
    warpStrength: Number(clampRange(input.warpStrength ?? base.warpStrength, 0, 0.25, base.warpStrength).toFixed(3)),
    warpScale: Number(clampRange(input.warpScale ?? base.warpScale, 0.5, 4, base.warpScale).toFixed(2)),
    speed: Number(clampRange(input.speed ?? base.speed, 0, 2, base.speed).toFixed(2)),
    pointerInfluence: Number(
      clampRange(input.pointerInfluence ?? base.pointerInfluence, 0.12, 1.2, base.pointerInfluence).toFixed(2),
    ),
    pointerStrength: Number(
      clampRange(input.pointerStrength ?? base.pointerStrength, 0.05, 1, base.pointerStrength).toFixed(2),
    ),
    refraction: Number(clampRange(input.refraction ?? base.refraction, 0, 0.08, base.refraction).toFixed(3)),
    chromatic: Number(clampRange(input.chromatic ?? base.chromatic, 0, 1, base.chromatic).toFixed(2)),
    ripple: typeof input.ripple === 'boolean' ? input.ripple : base.ripple,
    clickRipple: typeof input.clickRipple === 'boolean' ? input.clickRipple : base.clickRipple,
    idleDrift: Number(clampRange(input.idleDrift ?? base.idleDrift, 0, 0.5, base.idleDrift).toFixed(2)),
    hoverOnly: typeof input.hoverOnly === 'boolean' ? input.hoverOnly : base.hoverOnly,
  };
}

function getFontValue(value: number | string): string {
  return typeof value === 'number' ? `${value}px` : value;
}

function smooth(value: number): number {
  return value * value * (3 - 2 * value);
}

function getLuminance(color: string): number {
  const probe = document.createElement('canvas');
  probe.width = 1;
  probe.height = 1;
  const ctx = probe.getContext('2d', { willReadFrequently: true });
  if (!ctx) return 1;
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, 1, 1);
  const [r, g, b] = ctx.getImageData(0, 0, 1, 1).data;
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
}

function splitGraphemes(text: string): Array<{ char: string; start: number; end: number }> {
  const out: Array<{ char: string; start: number; end: number }> = [];
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter(undefined, { granularity: 'grapheme' });
    for (const seg of segmenter.segment(text)) {
      out.push({
        char: seg.segment,
        start: seg.index,
        end: seg.index + seg.segment.length,
      });
    }
    return out;
  }
  let idx = 0;
  for (const ch of Array.from(text)) {
    out.push({ char: ch, start: idx, end: idx + ch.length });
    idx += ch.length;
  }
  return out;
}

function measureLine(ctx: CanvasRenderingContext2D, line: string, letterSpacing: number): number {
  const chars = Array.from(line);
  const textWidth = chars.reduce((width, char) => width + ctx.measureText(char).width, 0);
  return textWidth + Math.max(0, chars.length - 1) * letterSpacing;
}

function drawLine(
  ctx: CanvasRenderingContext2D,
  line: string,
  x: number,
  y: number,
  letterSpacing: number,
  align: 'center' | 'left',
): void {
  const chars = Array.from(line);
  let cursor = align === 'left' ? x : x - measureLine(ctx, line, letterSpacing) / 2;
  chars.forEach((char, index) => {
    ctx.fillText(char, cursor, y);
    cursor += ctx.measureText(char).width + (index === chars.length - 1 ? 0 : letterSpacing);
  });
}

function syncShaderUniforms(program: Program, config: WarpTextConfig): void {
  const uniforms = program.uniforms;
  uniforms.uWarpStrength.value = config.warpStrength;
  uniforms.uWarpScale.value = config.warpScale;
  uniforms.uSpeed.value = config.speed;
  uniforms.uPointerInfluence.value = config.pointerInfluence;
  uniforms.uPointerStrength.value = config.pointerStrength;
  uniforms.uRefraction.value = config.refraction;
  uniforms.uChromatic.value = config.chromatic;
  uniforms.uRipple.value = config.ripple ? 1 : 0;
  uniforms.uLens.value = LENS_MODES[config.lens] ?? 0;
}

function rasterizeStandaloneText({
  container,
  width,
  height,
  dpr,
  text,
  color,
  fontSize,
  fontWeight,
  fontFamily,
  letterSpacing,
  lineHeight,
  align,
}: {
  container: HTMLElement;
  width: number;
  height: number;
  dpr: number;
  text: string;
  color: string;
  fontSize: number | string;
  fontWeight: number | string;
  fontFamily: string;
  letterSpacing: number | string;
  lineHeight: number | string;
  align: 'center' | 'left';
}): { canvas: HTMLCanvasElement; ink: string } {
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.floor(width * dpr));
  canvas.height = Math.max(1, Math.floor(height * dpr));

  const ctx = canvas.getContext('2d');
  if (!ctx) return { canvas, ink: color };

  const probe = document.createElement('span');
  probe.textContent = text;
  Object.assign(probe.style, {
    position: 'absolute',
    visibility: 'hidden',
    pointerEvents: 'none',
    whiteSpace: 'pre',
    inset: '0 auto auto 0',
    color,
    fontFamily,
    fontSize: getFontValue(fontSize),
    fontWeight: String(fontWeight),
    letterSpacing: getFontValue(letterSpacing),
    lineHeight: typeof lineHeight === 'number' ? String(lineHeight) : lineHeight,
  });
  container.appendChild(probe);
  const computed = window.getComputedStyle(probe);
  let fontSizePx = parseFloat(computed.fontSize) || 72;
  const ink = computed.color || color;
  const resolvedFontFamily = computed.fontFamily || 'sans-serif';
  const resolvedFontWeight = computed.fontWeight || String(fontWeight);
  let resolvedLetterSpacing =
    computed.letterSpacing === 'normal' ? 0 : parseFloat(computed.letterSpacing) || 0;
  let resolvedLineHeight = parseFloat(computed.lineHeight);
  if (!Number.isFinite(resolvedLineHeight)) {
    resolvedLineHeight = fontSizePx * (typeof lineHeight === 'number' ? lineHeight : 0.96);
  }
  probe.remove();

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = ink;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const lines = String(text || '').split('\n');
  const applyFont = () => {
    ctx.font = `${resolvedFontWeight} ${fontSizePx}px ${resolvedFontFamily}`;
  };
  applyFont();

  const padX = align === 'left' ? Math.max(24, width * 0.06) : 0;
  const maxWidth = align === 'left' ? width - padX * 2 : width * 0.86;
  const maxHeight = height * 0.78;
  const widest = Math.max(...lines.map((line) => measureLine(ctx, line, resolvedLetterSpacing)), 1);
  const blockHeight = Math.max(resolvedLineHeight * lines.length, 1);
  const fit = Math.min(1, maxWidth / widest, maxHeight / blockHeight);

  if (fit < 1) {
    fontSizePx *= fit;
    resolvedLetterSpacing *= fit;
    resolvedLineHeight *= fit;
    applyFont();
  }

  const startY = height / 2 - (resolvedLineHeight * (lines.length - 1)) / 2;
  const originX = align === 'left' ? padX : width / 2;
  lines.forEach((line, index) => {
    drawLine(ctx, line, originX, startY + index * resolvedLineHeight, resolvedLetterSpacing, align);
  });

  return { canvas, ink };
}

/**
 * Pixel-locked DOM Range rasterizer for multi-line wrapped <h1> headlines.
 * Paints every grapheme at its exact DOM coordinate inside a padded canvas
 * so hover distortion never clips at edges and rest state matches native DOM text 1:1.
 */
function rasterizeHeadingElement({
  headingEl,
  textSpanEl,
  dpr,
}: {
  headingEl: HTMLElement;
  textSpanEl: HTMLElement;
  dpr: number;
}): {
  canvas: HTMLCanvasElement;
  ink: string;
  bleedX: number;
  bleedY: number;
  width: number;
  height: number;
} | null {
  const textNode = textSpanEl.firstChild;
  if (!textNode || textNode.nodeType !== Node.TEXT_NODE) return null;

  const h1Rect = headingEl.getBoundingClientRect();
  if (h1Rect.width < 12 || h1Rect.height < 12) return null;

  const computed = window.getComputedStyle(headingEl);
  const fontSize = parseFloat(computed.fontSize) || 48;
  const fontWeight = computed.fontWeight || '600';
  const fontFamily = computed.fontFamily || 'sans-serif';
  const ink = computed.color || '#1d1d1f';
  const fontString = `${fontWeight} ${fontSize}px ${fontFamily}`;

  const bleedX = Math.round(Math.max(24, fontSize * 0.45));
  const bleedY = Math.round(Math.max(20, fontSize * 0.4));
  const width = Math.ceil(h1Rect.width + bleedX * 2);
  const height = Math.ceil(h1Rect.height + bleedY * 2);

  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width * dpr));
  canvas.height = Math.max(1, Math.round(height * dpr));

  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  ctx.clearRect(0, 0, width, height);
  ctx.font = fontString;
  if ('letterSpacing' in ctx) {
    (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '0px';
  }
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = ink;
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const refMetrics = ctx.measureText('Hxp');
  const capAscent = ctx.measureText('H').actualBoundingBoxAscent || fontSize * 0.72;
  const descDepth = ctx.measureText('p').actualBoundingBoxDescent || fontSize * 0.22;
  const fontAscent =
    typeof refMetrics.fontBoundingBoxAscent === 'number' && refMetrics.fontBoundingBoxAscent > 0
      ? refMetrics.fontBoundingBoxAscent
      : capAscent * 1.18;
  const fontDescent =
    typeof refMetrics.fontBoundingBoxDescent === 'number' && refMetrics.fontBoundingBoxDescent > 0
      ? refMetrics.fontBoundingBoxDescent
      : descDepth * 1.12;
  const fontBoxHeight = fontAscent + fontDescent;

  const range = document.createRange();
  const content = textNode.textContent || '';
  const graphemes = splitGraphemes(content);
  const lineBreakThreshold = fontSize * 0.45;

  interface RawGlyph {
    char: string;
    x: number;
  }

  const lines: Array<{ top: number; rectHeight: number; glyphs: RawGlyph[] }> = [];

  for (const seg of graphemes) {
    if (seg.end > content.length) break;
    range.setStart(textNode, seg.start);
    range.setEnd(textNode, seg.end);
    const rect = range.getClientRects()[0];
    if (!rect || (rect.width === 0 && rect.height === 0)) continue;

    const relTop = rect.top - h1Rect.top + bleedY;
    const relLeft = rect.left - h1Rect.left + bleedX;

    let line = lines[lines.length - 1];
    if (!line || Math.abs(relTop - line.top) > lineBreakThreshold) {
      line = { top: relTop, rectHeight: rect.height, glyphs: [] };
      lines.push(line);
    } else {
      line.top = Math.min(line.top, relTop);
    }

    if (!seg.char.trim()) continue;
    line.glyphs.push({ char: seg.char, x: relLeft });
  }
  range.detach?.();

  if (lines.length === 0) return null;

  for (const line of lines) {
    const halfLeading = (line.rectHeight - fontBoxHeight) / 2;
    const baseline = line.top + halfLeading + fontAscent;
    for (const glyph of line.glyphs) {
      ctx.fillText(glyph.char, glyph.x, baseline);
    }
  }

  return { canvas, ink, bleedX, bleedY, width, height };
}

export interface WarpTextProps {
  text?: string;
  color?: string;
  config?: Partial<WarpTextConfig>;
  intro?: boolean;
  align?: 'center' | 'left';
  fontSize?: number | string;
  fontWeight?: number | string;
  fontFamily?: string;
  letterSpacing?: number | string;
  lineHeight?: number | string;
  className?: string;
  style?: CSSProperties;
}

/**
 * Standalone WebGL2 WarpText display component based on @react-bits/WarpText-JS-CSS.
 */
export function WarpText({
  text = 'Bend the moment',
  color = 'currentColor',
  config,
  intro = false,
  align = 'center',
  fontSize = 'clamp(2.5rem, 6vw, 5.25rem)',
  fontWeight = 600,
  fontFamily = 'inherit',
  letterSpacing = '-0.04em',
  lineHeight = 1.04,
  className = '',
  style,
}: WarpTextProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const normalized = normalizeWarpTextConfig(config);

  const propsRef = useRef({
    text,
    color,
    fontSize,
    fontWeight,
    fontFamily,
    letterSpacing,
    lineHeight,
    align,
    intro,
    config: normalized,
  });

  const contextRef = useRef<{ program: Program; rasterize: () => Promise<void> } | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    propsRef.current = {
      text,
      color,
      fontSize,
      fontWeight,
      fontFamily,
      letterSpacing,
      lineHeight,
      align,
      intro,
      config: normalized,
    };
    if (contextRef.current) {
      syncShaderUniforms(contextRef.current.program, normalized);
    }
  }, [
    text,
    color,
    fontSize,
    fontWeight,
    fontFamily,
    letterSpacing,
    lineHeight,
    align,
    intro,
    normalized.lens,
    normalized.warpStrength,
    normalized.warpScale,
    normalized.speed,
    normalized.pointerInfluence,
    normalized.pointerStrength,
    normalized.refraction,
    normalized.chromatic,
    normalized.ripple,
    normalized.clickRipple,
    normalized.idleDrift,
    normalized.hoverOnly,
  ]);

  useEffect(() => {
    void contextRef.current?.rasterize();
  }, [text, color, fontSize, fontWeight, fontFamily, letterSpacing, lineHeight, align]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || typeof window === 'undefined') return undefined;

    let renderer: Renderer;
    let gl: Renderer['gl'];
    let program: Program;
    let geometry: Triangle;
    let mesh: Mesh;
    let texture: Texture;
    let resizeObserver: ResizeObserver | null = null;
    let intersectionObserver: IntersectionObserver | null = null;
    let themeObserver: MutationObserver | null = null;
    let raf = 0;
    let disposed = false;
    let contextLost = false;
    let visible = true;
    let pageVisible = !document.hidden;
    let reduceMotion = prefersReducedMotion();
    let rasterVersion = 0;
    let textReady = false;
    let introProgress = propsRef.current.intro && !reduceMotion ? 0 : 1;
    let lastFrame = 0;
    let frame = 0;
    let lastInk = '';

    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, active: 0, activeTarget: 0 };
    const clicks = Array.from({ length: MAX_CLICKS }, () => [0.5, 0.5, 0, 0]);
    let clickSlot = 0;
    const startTime = performance.now();

    try {
      renderer = new Renderer({
        webgl: 2,
        alpha: true,
        premultipliedAlpha: true,
        antialias: true,
        dpr: Math.min(window.devicePixelRatio || 1, 2),
      });
      gl = renderer.gl;
    } catch {
      setFailed(true);
      return undefined;
    }

    gl.clearColor(0, 0, 0, 0);
    const canvas = gl.canvas as HTMLCanvasElement;
    canvas.style.position = 'absolute';
    canvas.style.inset = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.setAttribute('aria-hidden', 'true');
    container.appendChild(canvas);

    texture = new Texture(gl, {
      generateMipmaps: false,
      premultiplyAlpha: true,
      minFilter: gl.LINEAR,
      magFilter: gl.LINEAR,
      wrapS: gl.CLAMP_TO_EDGE,
      wrapT: gl.CLAMP_TO_EDGE,
    });

    geometry = new Triangle(gl);
    const initialCfg = propsRef.current.config;
    program = new Program(gl, {
      vertex: VERTEX_SHADER,
      fragment: FRAGMENT_SHADER,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uTextTexture: { value: texture },
        uResolution: { value: new Float32Array([1, 1]) },
        uPointer: { value: new Float32Array([0.5, 0.5]) },
        uPointerActive: { value: 0 },
        uAmbientMix: { value: initialCfg.hoverOnly ? 0 : 1 },
        uTime: { value: 0 },
        uWarpStrength: { value: initialCfg.warpStrength },
        uWarpScale: { value: initialCfg.warpScale },
        uSpeed: { value: initialCfg.speed },
        uPointerInfluence: { value: initialCfg.pointerInfluence },
        uPointerStrength: { value: initialCfg.pointerStrength },
        uRefraction: { value: initialCfg.refraction },
        uChromatic: { value: initialCfg.chromatic },
        uRipple: { value: initialCfg.ripple ? 1 : 0 },
        uMotion: { value: reduceMotion ? 0 : 1 },
        uLens: { value: LENS_MODES[initialCfg.lens] ?? 0 },
        uIntro: { value: 0 },
        uReveal: { value: 0 },
        uBackdrop: { value: 0 },
        uClicks: { value: clicks },
      },
    });
    mesh = new Mesh(gl, { geometry, program });

    const renderOnce = () => {
      if (disposed || contextLost) return;
      renderer.render({ scene: mesh });
    };

    const rasterize = async () => {
      const version = ++rasterVersion;
      if (document.fonts?.ready) {
        try {
          await document.fonts.ready;
        } catch {
          // ignore
        }
      }
      if (disposed || contextLost || version !== rasterVersion) return;

      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      lastInk = window.getComputedStyle(container).color;
      const cur = propsRef.current;
      const raster = rasterizeStandaloneText({
        container,
        width: rect.width,
        height: rect.height,
        dpr,
        text: cur.text,
        color: cur.color,
        fontSize: cur.fontSize,
        fontWeight: cur.fontWeight,
        fontFamily: cur.fontFamily,
        letterSpacing: cur.letterSpacing,
        lineHeight: cur.lineHeight,
        align: cur.align,
      });
      texture.image = raster.canvas;
      texture.needsUpdate = true;
      program.uniforms.uBackdrop.value = getLuminance(raster.ink) < 0.5 ? 1 : 0;
      textReady = true;
      renderOnce();
    };

    const resize = () => {
      if (disposed || contextLost) return;
      const rect = container.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;

      renderer.dpr = Math.min(window.devicePixelRatio || 1, 2);
      renderer.setSize(rect.width, rect.height);
      program.uniforms.uResolution.value[0] = gl.drawingBufferWidth;
      program.uniforms.uResolution.value[1] = gl.drawingBufferHeight;
      renderOnce();
      void rasterize();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointer.tx = (event.clientX - rect.left) / rect.width;
      pointer.ty = 1 - (event.clientY - rect.top) / rect.height;
      pointer.activeTarget = 1;
    };

    const onPointerLeave = () => {
      pointer.activeTarget = 0;
    };

    const onPointerDown = (event: PointerEvent) => {
      if (!propsRef.current.config.clickRipple) return;
      const rect = canvas.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      const click = clicks[clickSlot];
      clickSlot = (clickSlot + 1) % clicks.length;
      click[0] = (event.clientX - rect.left) / rect.width;
      click[1] = 1 - (event.clientY - rect.top) / rect.height;
      click[2] = 0;
      click[3] = reduceMotion ? 0.35 : 1;
    };

    const onContextLost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      setFailed(true);
    };

    const onVisibility = () => {
      pageVisible = !document.hidden;
      if (pageVisible && visible && !raf) raf = requestAnimationFrame(loop);
      if (!pageVisible && raf) {
        cancelAnimationFrame(raf);
        raf = 0;
      }
    };

    const mediaQuery = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const onReducedMotion = (event: MediaQueryListEvent) => {
      reduceMotion = event.matches;
      if (reduceMotion) introProgress = 1;
      program.uniforms.uMotion.value = reduceMotion ? 0 : 1;
      renderOnce();
    };

    const loop = (now: number) => {
      if (disposed || contextLost) return;

      const elapsed = (now - startTime) * 0.001;
      const delta = lastFrame ? Math.min(now - lastFrame, 50) : 16;
      lastFrame = now;
      frame += 1;

      if (textReady && introProgress < 1) {
        introProgress = Math.min(1, introProgress + delta / INTRO_MS);
      }
      const settle = 1 - introProgress;

      if (textReady && frame % 15 === 0 && window.getComputedStyle(container).color !== lastInk) {
        void rasterize();
      }

      const cfg = propsRef.current.config;
      const drift = cfg.hoverOnly ? 0 : Math.min(Math.max(cfg.idleDrift, 0), 1);
      const engaged = pointer.activeTarget > 0;
      const idleX = 0.5 + Math.sin(elapsed * 0.33) * (0.08 + drift * 0.2);
      const idleY = 0.5 + Math.cos(elapsed * 0.27) * (0.06 + drift * 0.2);
      const follow = 1 - Math.exp(-delta / (engaged ? 120 : 420));

      pointer.x += ((engaged ? pointer.tx : idleX) - pointer.x) * follow;
      pointer.y += ((engaged ? pointer.ty : idleY) - pointer.y) * follow;
      pointer.active += ((engaged ? 1 : drift) - pointer.active) * (1 - Math.exp(-delta / 220));

      clicks.forEach((click) => {
        if (click[3] <= 0) return;
        click[2] += delta / 1000;
        if (click[2] > RIPPLE_LIFE) click[3] = 0;
      });

      program.uniforms.uPointer.value[0] = pointer.x;
      program.uniforms.uPointer.value[1] = pointer.y;
      program.uniforms.uPointerActive.value = reduceMotion ? pointer.active * 0.35 : pointer.active;
      program.uniforms.uAmbientMix.value = cfg.hoverOnly ? pointer.active : 1;
      program.uniforms.uTime.value = reduceMotion ? 0 : elapsed;
      program.uniforms.uIntro.value = settle * settle * settle;
      program.uniforms.uReveal.value = textReady ? smooth(Math.min(1, introProgress / 0.45)) : 0;

      renderOnce();
      raf = requestAnimationFrame(loop);
    };

    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(container);

    intersectionObserver = new IntersectionObserver(
      ([entry]) => {
        visible = entry.isIntersecting;
        if (visible && pageVisible && !raf) raf = requestAnimationFrame(loop);
        if (!visible && raf) {
          cancelAnimationFrame(raf);
          raf = 0;
        }
      },
      { threshold: 0 },
    );
    intersectionObserver.observe(container);

    const sandboxAncestor = container.closest('[data-ds-sandbox="true"]');
    themeObserver = new MutationObserver(() => {
      void rasterize();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-color-theme'],
    });
    if (sandboxAncestor) {
      themeObserver.observe(sandboxAncestor, {
        attributes: true,
        attributeFilter: ['data-theme', 'data-palette'],
      });
    }

    canvas.addEventListener('pointermove', onPointerMove);
    canvas.addEventListener('pointerleave', onPointerLeave);
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('webglcontextlost', onContextLost, false);
    document.addEventListener('visibilitychange', onVisibility);
    mediaQuery?.addEventListener('change', onReducedMotion);

    syncShaderUniforms(program, propsRef.current.config);
    contextRef.current = { program, rasterize };
    resize();
    raf = requestAnimationFrame(loop);

    return () => {
      disposed = true;
      contextRef.current = null;
      if (raf) cancelAnimationFrame(raf);
      resizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      themeObserver?.disconnect();
      canvas.removeEventListener('pointermove', onPointerMove);
      canvas.removeEventListener('pointerleave', onPointerLeave);
      canvas.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('webglcontextlost', onContextLost);
      document.removeEventListener('visibilitychange', onVisibility);
      mediaQuery?.removeEventListener('change', onReducedMotion);

      if (!contextLost) {
        try {
          if (texture?.texture) gl.deleteTexture(texture.texture);
          geometry?.remove?.();
          program?.remove?.();
          gl.getExtension('WEBGL_lose_context')?.loseContext();
        } catch {
          // ignore
        }
      }
      if (canvas.parentNode === container) container.removeChild(canvas);
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`warp-text ${className}`.trim()}
      style={style}
      role="img"
      aria-label={text}
    >
      {failed && (
        <span
          className="warp-text__fallback"
          aria-hidden="true"
          style={{
            color,
            fontFamily,
            fontWeight,
            fontSize: getFontValue(fontSize),
            letterSpacing: getFontValue(letterSpacing),
            lineHeight,
          }}
        >
          {text}
        </span>
      )}
    </div>
  );
}

export interface WarpTextHeadingProps extends Omit<TechTextHeadingProps, 'hideNativeText' | 'onElementsReady' | 'overlay'> {
  /** WarpText distortion configuration applied on hover after the TechText appear animation finishes */
  warpConfig?: Partial<WarpTextConfig>;
  /** Optional status callback for the Studio playground indicator */
  onPhaseChange?: (phase: 'appearing' | 'ready' | 'warping') => void;
}

/**
 * Portfolio <h1> headline combining the TechText architectural appear animation
 * with a post-appear pixel-locked WebGL2 WarpText hover lens.
 *
 * At rest (when hoverOnly is true), displays crisp native DOM text with zero
 * active requestAnimationFrame loop. When hovered on fine-pointer devices after
 * appear finishes, seamlessly engages the WebGL2 optical distortion shader and
 * settles smoothly back to native text on pointer leave.
 */
export function WarpTextHeading({
  text,
  as = 'h1',
  className = '',
  style,
  id,
  delayMs,
  duration,
  showLabels = true,
  warpConfig,
  onAppearComplete,
  onPhaseChange,
}: WarpTextHeadingProps) {
  const normalized = normalizeWarpTextConfig(warpConfig);
  const configRef = useRef<WarpTextConfig>(normalized);
  configRef.current = normalized;

  const onPhaseChangeRef = useRef(onPhaseChange);
  onPhaseChangeRef.current = onPhaseChange;

  const elementsRef = useRef<{
    heading: HTMLElement | null;
    textSpan: HTMLSpanElement | null;
  }>({ heading: null, textSpan: null });
  const mountRef = useRef<HTMLDivElement>(null);

  const [appearDone, setAppearDone] = useState<boolean>(
    () => prefersReducedMotion() || isHaloTransitionActive(),
  );
  const [warpVisible, setWarpVisible] = useState(false);
  const [boxStyle, setBoxStyle] = useState<{
    bleedX: number;
    bleedY: number;
    width: number;
    height: number;
  } | null>(null);

  const handleElementsReady = useCallback(
    (els: { heading: HTMLElement | null; textSpan: HTMLSpanElement | null }) => {
      elementsRef.current = els;
    },
    [],
  );

  const handleAppearComplete = useCallback(() => {
    setAppearDone(true);
    onAppearComplete?.();
  }, [onAppearComplete]);

  // Reset appearDone cleanly when headline copy changes
  const prevTextRef = useRef(text);
  useEffect(() => {
    if (prevTextRef.current === text) return;
    prevTextRef.current = text;
    if (!prefersReducedMotion()) {
      setAppearDone(false);
      setWarpVisible(false);
    }
  }, [text]);

  useEffect(() => {
    if (!appearDone) {
      onPhaseChangeRef.current?.('appearing');
    } else if (warpVisible) {
      onPhaseChangeRef.current?.('warping');
    } else {
      onPhaseChangeRef.current?.('ready');
    }
  }, [appearDone, warpVisible]);

  const shaderProgramRef = useRef<{
    program: Program;
    wakeIfContinuous: () => void;
    rerasterize: () => void;
  } | null>(null);

  // Sync live uniform updates without tearing down WebGL context
  useEffect(() => {
    if (!shaderProgramRef.current) return;
    syncShaderUniforms(shaderProgramRef.current.program, normalized);
    shaderProgramRef.current.wakeIfContinuous();
  }, [
    normalized.lens,
    normalized.warpStrength,
    normalized.warpScale,
    normalized.speed,
    normalized.pointerInfluence,
    normalized.pointerStrength,
    normalized.refraction,
    normalized.chromatic,
    normalized.ripple,
    normalized.clickRipple,
    normalized.idleDrift,
    normalized.hoverOnly,
  ]);

  // Initialize pixel-locked WebGL2 hover overlay once appear finishes
  useEffect(() => {
    if (!appearDone) return undefined;
    if (typeof window === 'undefined' || prefersReducedMotion()) return undefined;

    const canHover = window.matchMedia?.('(hover: hover) and (pointer: fine)').matches ?? true;
    if (!canHover) return undefined;

    const headingEl = elementsRef.current.heading;
    const textSpanEl = elementsRef.current.textSpan;
    const mountEl = mountRef.current;
    if (!headingEl || !textSpanEl || !mountEl) return undefined;

    let renderer: Renderer;
    let gl: Renderer['gl'];
    let program: Program;
    let geometry: Triangle;
    let mesh: Mesh;
    let texture: Texture;
    let resizeObserver: ResizeObserver | null = null;
    let themeObserver: MutationObserver | null = null;
    let raf = 0;
    let disposed = false;
    let contextLost = false;
    let lastFrame = 0;
    let overlayShown = false;
    let lastInk = '';

    const pointer = { x: 0.5, y: 0.5, tx: 0.5, ty: 0.5, active: 0, activeTarget: 0 };
    const clicks = Array.from({ length: MAX_CLICKS }, () => [0.5, 0.5, 0, 0]);
    let clickSlot = 0;
    const startTime = performance.now();

    try {
      renderer = new Renderer({
        webgl: 2,
        alpha: true,
        premultipliedAlpha: true,
        antialias: true,
        dpr: Math.min(window.devicePixelRatio || 1, 2),
      });
      gl = renderer.gl;
    } catch {
      return undefined;
    }

    gl.clearColor(0, 0, 0, 0);
    const canvas = gl.canvas as HTMLCanvasElement;
    canvas.style.position = 'absolute';
    canvas.style.inset = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.display = 'block';
    canvas.style.pointerEvents = 'none';
    canvas.setAttribute('aria-hidden', 'true');
    mountEl.appendChild(canvas);

    texture = new Texture(gl, {
      generateMipmaps: false,
      premultiplyAlpha: true,
      minFilter: gl.LINEAR,
      magFilter: gl.LINEAR,
      wrapS: gl.CLAMP_TO_EDGE,
      wrapT: gl.CLAMP_TO_EDGE,
    });

    geometry = new Triangle(gl);
    const initial = configRef.current;
    program = new Program(gl, {
      vertex: VERTEX_SHADER,
      fragment: FRAGMENT_SHADER,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uTextTexture: { value: texture },
        uResolution: { value: new Float32Array([1, 1]) },
        uPointer: { value: new Float32Array([0.5, 0.5]) },
        uPointerActive: { value: 0 },
        uAmbientMix: { value: initial.hoverOnly ? 0 : 1 },
        uTime: { value: 0 },
        uWarpStrength: { value: initial.warpStrength },
        uWarpScale: { value: initial.warpScale },
        uSpeed: { value: initial.speed },
        uPointerInfluence: { value: initial.pointerInfluence },
        uPointerStrength: { value: initial.pointerStrength },
        uRefraction: { value: initial.refraction },
        uChromatic: { value: initial.chromatic },
        uRipple: { value: initial.ripple ? 1 : 0 },
        uMotion: { value: 1 },
        uLens: { value: LENS_MODES[initial.lens] ?? 0 },
        uIntro: { value: 0 },
        uReveal: { value: 1 },
        uBackdrop: { value: 0 },
        uClicks: { value: clicks },
      },
    });
    mesh = new Mesh(gl, { geometry, program });

    const setOverlayShown = (next: boolean) => {
      if (overlayShown === next) return;
      overlayShown = next;
      setWarpVisible(next);
    };

    const renderOnce = () => {
      if (disposed || contextLost) return;
      renderer.render({ scene: mesh });
    };

    const rasterize = () => {
      if (disposed || contextLost) return false;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const raster = rasterizeHeadingElement({ headingEl, textSpanEl, dpr });
      if (!raster) return false;

      lastInk = raster.ink;
      renderer.dpr = dpr;
      renderer.setSize(raster.width, raster.height);
      program.uniforms.uResolution.value[0] = gl.drawingBufferWidth;
      program.uniforms.uResolution.value[1] = gl.drawingBufferHeight;
      texture.image = raster.canvas;
      texture.needsUpdate = true;
      program.uniforms.uBackdrop.value = getLuminance(raster.ink) < 0.5 ? 1 : 0;

      setBoxStyle((prev) => {
        if (
          prev &&
          prev.bleedX === raster.bleedX &&
          prev.bleedY === raster.bleedY &&
          prev.width === raster.width &&
          prev.height === raster.height
        ) {
          return prev;
        }
        return {
          bleedX: raster.bleedX,
          bleedY: raster.bleedY,
          width: raster.width,
          height: raster.height,
        };
      });

      renderOnce();
      return true;
    };

    const hasActiveClicks = () => clicks.some((c) => c[3] > 0);

    const startLoop = () => {
      if (disposed || contextLost || raf) return;
      lastFrame = 0;
      raf = requestAnimationFrame(loop);
    };

    const loop = (now: number) => {
      if (disposed || contextLost) {
        raf = 0;
        return;
      }

      const elapsed = (now - startTime) * 0.001;
      const delta = lastFrame ? Math.min(now - lastFrame, 50) : 16;
      lastFrame = now;

      const cfg = configRef.current;
      const drift = cfg.hoverOnly ? 0 : Math.min(Math.max(cfg.idleDrift, 0), 1);
      const engaged = pointer.activeTarget > 0;
      const idleX = 0.5 + Math.sin(elapsed * 0.33) * (0.08 + drift * 0.2);
      const idleY = 0.5 + Math.cos(elapsed * 0.27) * (0.06 + drift * 0.2);
      const follow = 1 - Math.exp(-delta / (engaged ? 110 : 320));

      pointer.x += ((engaged ? pointer.tx : idleX) - pointer.x) * follow;
      pointer.y += ((engaged ? pointer.ty : idleY) - pointer.y) * follow;
      pointer.active += ((engaged ? 1 : drift) - pointer.active) * (1 - Math.exp(-delta / (engaged ? 170 : 240)));

      clicks.forEach((click) => {
        if (click[3] <= 0) return;
        click[2] += delta / 1000;
        if (click[2] > RIPPLE_LIFE) click[3] = 0;
      });

      program.uniforms.uPointer.value[0] = pointer.x;
      program.uniforms.uPointer.value[1] = pointer.y;
      program.uniforms.uPointerActive.value = pointer.active;
      program.uniforms.uAmbientMix.value = cfg.hoverOnly ? pointer.active : 1;
      program.uniforms.uTime.value = elapsed;

      renderOnce();

      // In hoverOnly mode, hand back cleanly to native DOM text and halt rAF once settled
      if (cfg.hoverOnly && !engaged && pointer.active < 0.004 && !hasActiveClicks()) {
        pointer.active = 0;
        program.uniforms.uPointerActive.value = 0;
        program.uniforms.uAmbientMix.value = 0;
        setOverlayShown(false);
        raf = 0;
        return;
      }

      raf = requestAnimationFrame(loop);
    };

    const mapPointerToUv = (event: PointerEvent): [number, number] | null => {
      const rect = mountEl.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return null;
      return [
        (event.clientX - rect.left) / rect.width,
        1 - (event.clientY - rect.top) / rect.height,
      ];
    };

    const onPointerEnter = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const currentInk = window.getComputedStyle(headingEl).color;
      if (currentInk !== lastInk) {
        rasterize();
      }
      const uv = mapPointerToUv(event);
      if (uv) {
        pointer.tx = uv[0];
        pointer.ty = uv[1];
        if (!overlayShown) {
          pointer.x = uv[0];
          pointer.y = uv[1];
        }
      }
      pointer.activeTarget = 1;
      setOverlayShown(true);
      startLoop();
    };

    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      const uv = mapPointerToUv(event);
      if (!uv) return;
      pointer.tx = uv[0];
      pointer.ty = uv[1];
      if (!overlayShown) {
        pointer.x = uv[0];
        pointer.y = uv[1];
        setOverlayShown(true);
      }
      pointer.activeTarget = 1;
      startLoop();
    };

    const onPointerLeave = () => {
      pointer.activeTarget = 0;
      if (overlayShown) startLoop();
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      if (!configRef.current.clickRipple) return;
      const uv = mapPointerToUv(event);
      if (!uv) return;
      const click = clicks[clickSlot];
      clickSlot = (clickSlot + 1) % clicks.length;
      click[0] = uv[0];
      click[1] = uv[1];
      click[2] = 0;
      click[3] = 1;
      setOverlayShown(true);
      startLoop();
    };

    const onContextLost = (event: Event) => {
      event.preventDefault();
      contextLost = true;
      if (raf) cancelAnimationFrame(raf);
      raf = 0;
      setOverlayShown(false);
    };

    const wakeIfContinuous = () => {
      if (disposed || contextLost) return;
      if (!configRef.current.hoverOnly) {
        setOverlayShown(true);
        startLoop();
      } else if (pointer.activeTarget <= 0 && overlayShown) {
        startLoop();
      }
    };

    // Pre-warm raster texture immediately once appear completes for zero first-hover latency
    rasterize();

    resizeObserver = new ResizeObserver(() => {
      rasterize();
    });
    resizeObserver.observe(headingEl);

    const sandboxAncestor = headingEl.closest('[data-ds-sandbox="true"]');
    themeObserver = new MutationObserver(() => {
      rasterize();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-color-theme'],
    });
    if (sandboxAncestor) {
      themeObserver.observe(sandboxAncestor, {
        attributes: true,
        attributeFilter: ['data-theme', 'data-palette'],
      });
    }

    headingEl.addEventListener('pointerenter', onPointerEnter);
    headingEl.addEventListener('pointermove', onPointerMove);
    headingEl.addEventListener('pointerleave', onPointerLeave);
    headingEl.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('webglcontextlost', onContextLost, false);

    shaderProgramRef.current = {
      program,
      wakeIfContinuous,
      rerasterize: rasterize,
    };

    if (!configRef.current.hoverOnly) {
      setOverlayShown(true);
      startLoop();
    }

    return () => {
      disposed = true;
      shaderProgramRef.current = null;
      if (raf) cancelAnimationFrame(raf);
      resizeObserver?.disconnect();
      themeObserver?.disconnect();
      headingEl.removeEventListener('pointerenter', onPointerEnter);
      headingEl.removeEventListener('pointermove', onPointerMove);
      headingEl.removeEventListener('pointerleave', onPointerLeave);
      headingEl.removeEventListener('pointerdown', onPointerDown);
      canvas.removeEventListener('webglcontextlost', onContextLost);

      if (!contextLost) {
        try {
          if (texture?.texture) gl.deleteTexture(texture.texture);
          geometry?.remove?.();
          program?.remove?.();
          gl.getExtension('WEBGL_lose_context')?.loseContext();
        } catch {
          // ignore
        }
      }
      if (canvas.parentNode === mountEl) mountEl.removeChild(canvas);
      setOverlayShown(false);
    };
  }, [appearDone, text]);

  return (
    <TechTextHeading
      text={text}
      as={as}
      id={id}
      className={className}
      style={style}
      delayMs={delayMs}
      duration={duration}
      showLabels={showLabels}
      onAppearComplete={handleAppearComplete}
      hideNativeText={warpVisible}
      onElementsReady={handleElementsReady}
      overlay={
        <div
          ref={mountRef}
          aria-hidden="true"
          className={`pointer-events-none select-none print:hidden ${
            warpVisible ? 'opacity-100' : 'opacity-0'
          }`}
          style={
            boxStyle
              ? {
                  position: 'absolute',
                  left: `${-boxStyle.bleedX}px`,
                  top: `${-boxStyle.bleedY}px`,
                  width: `${boxStyle.width}px`,
                  height: `${boxStyle.height}px`,
                }
              : {
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                }
          }
        />
      }
    />
  );
}

export default WarpText;
