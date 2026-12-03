import type { CSSProperties, ReactNode } from 'react';

export type CloudAtlasAnchor = 'bottom' | 'top';

export type CloudAtlasPresetId =
  | 'portfolio-hero'
  | 'dusk'
  | 'daylight'
  | 'night'
  | 'lavender'
  | 'blush'
  | 'sunset'
  | 'storm'
  | 'custom';

export interface CloudAtlasConfig {
  presetId: CloudAtlasPresetId;
  colors: [string, string];
  backgroundColor: string;
  skyTopColor: string;
  skyBottomColor: string;
  skyStrength: number;
  fadeToPage: boolean;
  fadeStrength: number;
  anchor: CloudAtlasAnchor;
  height: number;
  coverage: number;
  density: number;
  scale: number;
  towers: number;
  opacity: number;
  wind: number;
  billow: number;
  speed: number;
  resolution: number;
  interactive: boolean;
  cursorStrength: number;
  cursorRadius: number;
  seed: number;
  paused: boolean;
}

export interface CloudAtlasProps extends Partial<Omit<CloudAtlasConfig, 'presetId'>> {
  /** Optional preset base; explicit props override preset values */
  presetId?: CloudAtlasPresetId;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export interface CloudAtlasPresetMeta {
  id: Exclude<CloudAtlasPresetId, 'custom'>;
  label: string;
  note: string;
  config: Omit<CloudAtlasConfig, 'presetId'>;
}

export const CLOUD_ATLAS_PRESETS: readonly CloudAtlasPresetMeta[] = [
  {
    id: 'portfolio-hero',
    label: 'Portfolio Default',
    note: 'Lighter natural sky gradient (#67BCFA → #FAF8F6) with crisp pure white clouds fading into the UI',
    config: {
      colors: ['#FFFFFF', '#EEF5FD'],
      backgroundColor: 'transparent',
      skyTopColor: '#67BCFA',
      skyBottomColor: '#FAF8F6',
      skyStrength: 1,
      fadeToPage: true,
      fadeStrength: 1,
      anchor: 'bottom',
      height: 0.8,
      coverage: 0.63,
      density: 0.3,
      scale: 1.35,
      towers: 1.05,
      opacity: 1,
      wind: -2,
      billow: 2.75,
      speed: 0.15,
      resolution: 1,
      interactive: false,
      cursorStrength: 0.05,
      cursorRadius: 0.3,
      seed: 4,
      paused: false,
    },
  },
  {
    id: 'dusk',
    label: 'Dusk',
    note: 'Deep obsidian sky (#0a0a0a) with twilight violet cloud towers',
    config: {
      colors: ['#6D5BC0', '#3A2E7A'],
      backgroundColor: '#0a0a0a',
      skyTopColor: '#0a0a0a',
      skyBottomColor: '#1a1530',
      skyStrength: 0.85,
      fadeToPage: false,
      fadeStrength: 0.5,
      anchor: 'bottom',
      height: 0.9,
      coverage: 0.45,
      density: 0.55,
      scale: 1,
      towers: 1,
      opacity: 0.7,
      wind: 0,
      billow: 1,
      speed: 1,
      resolution: 0.36,
      interactive: true,
      cursorStrength: 1,
      cursorRadius: 0.16,
      seed: 0,
      paused: false,
    },
  },
  {
    id: 'daylight',
    label: 'Daylight',
    note: 'Crisp cyan-blue sky (#A7EFFE) with bright sunlit cumulus',
    config: {
      colors: ['#FFFFFF', '#E7F1FB'],
      backgroundColor: '#A7EFFE',
      skyTopColor: '#8EDDF8',
      skyBottomColor: '#E8F7FE',
      skyStrength: 0.72,
      fadeToPage: false,
      fadeStrength: 0.5,
      anchor: 'bottom',
      height: 0.9,
      coverage: 0.45,
      density: 0.55,
      scale: 1,
      towers: 1,
      opacity: 0.9,
      wind: 0,
      billow: 1,
      speed: 1,
      resolution: 0.36,
      interactive: true,
      cursorStrength: 1,
      cursorRadius: 0.16,
      seed: 0,
      paused: false,
    },
  },
  {
    id: 'night',
    label: 'Night',
    note: 'Midnight slate sky (#0E1219) with low-key charcoal mist',
    config: {
      colors: ['#262B36', '#181C24'],
      backgroundColor: '#0E1219',
      skyTopColor: '#0E1219',
      skyBottomColor: '#161C28',
      skyStrength: 0.85,
      fadeToPage: false,
      fadeStrength: 0.5,
      anchor: 'bottom',
      height: 0.9,
      coverage: 0.45,
      density: 0.55,
      scale: 1,
      towers: 1,
      opacity: 0.6,
      wind: 0,
      billow: 1,
      speed: 1,
      resolution: 0.36,
      interactive: true,
      cursorStrength: 1,
      cursorRadius: 0.16,
      seed: 0,
      paused: false,
    },
  },
  {
    id: 'lavender',
    label: 'Lavender',
    note: 'Soft iris sky (#CDBFFF) with pearl-lilac cloud banks',
    config: {
      colors: ['#FFFFFF', '#EDE6FF'],
      backgroundColor: '#CDBFFF',
      skyTopColor: '#CDBFFF',
      skyBottomColor: '#F3EEFF',
      skyStrength: 0.65,
      fadeToPage: false,
      fadeStrength: 0.5,
      anchor: 'bottom',
      height: 0.9,
      coverage: 0.45,
      density: 0.55,
      scale: 1,
      towers: 1,
      opacity: 0.9,
      wind: 0,
      billow: 1,
      speed: 1,
      resolution: 0.36,
      interactive: true,
      cursorStrength: 1,
      cursorRadius: 0.16,
      seed: 0,
      paused: false,
    },
  },
  {
    id: 'blush',
    label: 'Blush',
    note: 'Warm rose sky (#FFC9EE) with low pillowy horizon clouds',
    config: {
      colors: ['#FFFFFF', '#FBE3F3'],
      backgroundColor: '#FFC9EE',
      skyTopColor: '#FFC9EE',
      skyBottomColor: '#FFF2FA',
      skyStrength: 0.65,
      fadeToPage: false,
      fadeStrength: 0.5,
      anchor: 'bottom',
      height: 0.75,
      coverage: 0.45,
      density: 0.55,
      scale: 1,
      towers: 1,
      opacity: 0.9,
      wind: 0,
      billow: 1,
      speed: 1,
      resolution: 0.36,
      interactive: true,
      cursorStrength: 1,
      cursorRadius: 0.16,
      seed: 0,
      paused: false,
    },
  },
  {
    id: 'sunset',
    label: 'Sunset',
    note: 'Apricot coral sky (#FF9E7A) with warm sunlit ivory crests',
    config: {
      colors: ['#FFF3E8', '#F4C7B8'],
      backgroundColor: '#FF9E7A',
      skyTopColor: '#FF9E7A',
      skyBottomColor: '#FFE5D8',
      skyStrength: 0.7,
      fadeToPage: false,
      fadeStrength: 0.5,
      anchor: 'bottom',
      height: 0.85,
      coverage: 0.45,
      density: 0.55,
      scale: 1,
      towers: 1,
      opacity: 0.9,
      wind: 0,
      billow: 1,
      speed: 1,
      resolution: 0.36,
      interactive: true,
      cursorStrength: 1,
      cursorRadius: 0.16,
      seed: 0,
      paused: false,
    },
  },
  {
    id: 'storm',
    label: 'Storm',
    note: 'High-coverage slate thunderhead (#2B313C) rising up to 1.10 height',
    config: {
      colors: ['#8A93A1', '#5F6876'],
      backgroundColor: '#2B313C',
      skyTopColor: '#2B313C',
      skyBottomColor: '#414957',
      skyStrength: 0.85,
      fadeToPage: false,
      fadeStrength: 0.5,
      anchor: 'bottom',
      height: 1.1,
      coverage: 0.6,
      density: 0.55,
      scale: 1,
      towers: 1,
      opacity: 0.75,
      wind: 0,
      billow: 1,
      speed: 1,
      resolution: 0.36,
      interactive: true,
      cursorStrength: 1,
      cursorRadius: 0.16,
      seed: 0,
      paused: false,
    },
  },
];

export const DEFAULT_CLOUD_ATLAS_CONFIG: CloudAtlasConfig = {
  presetId: 'portfolio-hero',
  ...CLOUD_ATLAS_PRESETS[0].config,
  colors: [...CLOUD_ATLAS_PRESETS[0].config.colors],
};

function clampCloudFloat(
  value: unknown,
  min: number,
  max: number,
  fallback: number,
  precision = 2,
): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) return fallback;
  const clamped = Math.min(max, Math.max(min, value));
  return Number(clamped.toFixed(precision));
}

export function sanitizeCloudHex(hex: unknown, fallback: string): string {
  if (typeof hex !== 'string') return fallback;
  const trimmed = hex.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(trimmed)) return trimmed.toUpperCase();
  if (/^#[0-9a-fA-F]{3}$/.test(trimmed)) {
    const [, r, g, b] = trimmed;
    return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
  }
  return fallback;
}

export function sanitizeCloudBackground(bg: unknown, fallback: string): string {
  if (typeof bg === 'string' && bg.trim().toLowerCase() === 'transparent') {
    return 'transparent';
  }
  return sanitizeCloudHex(bg, fallback);
}

export function hexToNormalizedRgb(
  hex: string,
  fallback: readonly [number, number, number] = [0.43, 0.36, 0.75],
): [number, number, number] {
  const clean = sanitizeCloudHex(hex, '');
  if (!clean) return [fallback[0], fallback[1], fallback[2]];
  const r = Number.parseInt(clean.slice(1, 3), 16) / 255;
  const g = Number.parseInt(clean.slice(3, 5), 16) / 255;
  const b = Number.parseInt(clean.slice(5, 7), 16) / 255;
  return [
    Number(r.toFixed(4)),
    Number(g.toFixed(4)),
    Number(b.toFixed(4)),
  ];
}

const VALID_PRESETS = new Set<CloudAtlasPresetId>([
  ...CLOUD_ATLAS_PRESETS.map((p) => p.id),
  'custom',
]);

export function getCloudAtlasPresetConfig(
  presetId: CloudAtlasPresetId,
): CloudAtlasConfig {
  const found = CLOUD_ATLAS_PRESETS.find((p) => p.id === presetId);
  if (!found) {
    return {
      ...DEFAULT_CLOUD_ATLAS_CONFIG,
      colors: [...DEFAULT_CLOUD_ATLAS_CONFIG.colors],
    };
  }
  return {
    presetId: found.id,
    ...found.config,
    colors: [...found.config.colors],
  };
}

export function normalizeCloudAtlasConfig(
  input?: Partial<CloudAtlasConfig> | null,
): CloudAtlasConfig {
  if (!input) {
    return {
      ...DEFAULT_CLOUD_ATLAS_CONFIG,
      colors: [...DEFAULT_CLOUD_ATLAS_CONFIG.colors],
    };
  }

  const presetId: CloudAtlasPresetId = VALID_PRESETS.has(
    input.presetId as CloudAtlasPresetId,
  )
    ? (input.presetId as CloudAtlasPresetId)
    : DEFAULT_CLOUD_ATLAS_CONFIG.presetId;

  const base =
    presetId !== 'custom'
      ? getCloudAtlasPresetConfig(presetId)
      : DEFAULT_CLOUD_ATLAS_CONFIG;

  const rawColors = Array.isArray(input.colors) ? input.colors : base.colors;
  const lightColor = sanitizeCloudHex(rawColors[0], base.colors[0]);
  const shadeColor = sanitizeCloudHex(rawColors[1], base.colors[1]);

  return {
    presetId,
    colors: [lightColor, shadeColor],
    backgroundColor: sanitizeCloudBackground(
      input.backgroundColor,
      base.backgroundColor,
    ),
    skyTopColor: sanitizeCloudBackground(input.skyTopColor, base.skyTopColor),
    skyBottomColor: sanitizeCloudBackground(
      input.skyBottomColor,
      base.skyBottomColor,
    ),
    skyStrength: clampCloudFloat(input.skyStrength, 0, 1, base.skyStrength),
    fadeToPage:
      typeof input.fadeToPage === 'boolean' ? input.fadeToPage : base.fadeToPage,
    fadeStrength: clampCloudFloat(input.fadeStrength, 0, 1, base.fadeStrength),
    anchor: input.anchor === 'top' || input.anchor === 'bottom' ? input.anchor : base.anchor,
    height: clampCloudFloat(input.height, 0.2, 1.4, base.height),
    coverage: clampCloudFloat(input.coverage, 0, 1.2, base.coverage),
    density: clampCloudFloat(input.density, 0.3, 0.9, base.density),
    scale: clampCloudFloat(input.scale, 0.4, 2.5, base.scale),
    towers: clampCloudFloat(input.towers, 0, 2.5, base.towers),
    opacity: clampCloudFloat(input.opacity, 0.1, 1, base.opacity),
    wind: clampCloudFloat(input.wind, -2, 2, base.wind),
    billow: clampCloudFloat(input.billow, 0, 3, base.billow),
    speed: clampCloudFloat(input.speed, 0, 3, base.speed),
    resolution: clampCloudFloat(input.resolution, 0.15, 1, base.resolution),
    interactive:
      typeof input.interactive === 'boolean' ? input.interactive : base.interactive,
    cursorStrength: clampCloudFloat(
      input.cursorStrength,
      0,
      3,
      base.cursorStrength,
    ),
    cursorRadius: clampCloudFloat(input.cursorRadius, 0.04, 0.4, base.cursorRadius),
    seed: clampCloudFloat(input.seed, 0, 20, base.seed, 1),
    paused: typeof input.paused === 'boolean' ? input.paused : base.paused,
  };
}
