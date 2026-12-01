export type FlowerTemplateId =
  | 'daisy'
  | 'cosmos'
  | 'blossom'
  | 'tulip'
  | 'dahlia';

export type PetalShape = 'rounded' | 'pointed';
export type ColorMode = 'solid' | 'gradient';
export type LeafCount = 0 | 1 | 2;
export type FlowerCenterStyle = 'classic' | 'ringed' | 'stamen';
export type FlowerHeadSize = 'compact' | 'medium' | 'large';
export type LeafShape = 'oval' | 'lance' | 'heart';

export interface FlowerConfig {
  template: FlowerTemplateId;
  petalCount: number; // 3–12
  petalShape: PetalShape;
  colorMode: ColorMode;
  primaryColor: string;
  secondaryColor: string;
  centerColor: string;
  stemLevel: number; // 1–5
  leafCount: LeafCount;
  centerStyle: FlowerCenterStyle;
  headSize: FlowerHeadSize;
  leafShape: LeafShape;
}

export interface FlowerPlacement {
  /** Horizontal anchor across the meadow (8% – 92%) */
  xPct: number;
  /** Depth band from 0 (background) to 1 (foreground) */
  depth: number;
  /** Gentle organic stem curve (-10 to 10) */
  stemCurve: number;
  /** Subtle resting head tilt (-6 to 6 deg) */
  tiltDeg: number;
}

export interface PlantedFlower {
  id: string;
  config: FlowerConfig;
  authorName: string;
  message?: string;
  createdAt: string;
  placement: FlowerPlacement;
}

export interface FlowerTemplateMeta {
  id: FlowerTemplateId;
  name: string;
  defaultPetals: number;
  defaultShape: PetalShape;
  defaultCenterStyle: FlowerCenterStyle;
}

export interface FlowerColorPreset {
  id: string;
  label: string;
  primary: string;
  secondary: string;
  center: string;
}

export const FLOWER_TEMPLATES: readonly FlowerTemplateMeta[] = [
  {
    id: 'daisy',
    name: 'Daisy',
    defaultPetals: 6,
    defaultShape: 'rounded',
    defaultCenterStyle: 'classic',
  },
  {
    id: 'cosmos',
    name: 'Cosmos',
    defaultPetals: 8,
    defaultShape: 'rounded',
    defaultCenterStyle: 'ringed',
  },
  {
    id: 'blossom',
    name: 'Blossom',
    defaultPetals: 5,
    defaultShape: 'rounded',
    defaultCenterStyle: 'stamen',
  },
  {
    id: 'tulip',
    name: 'Tulip',
    defaultPetals: 5,
    defaultShape: 'pointed',
    defaultCenterStyle: 'classic',
  },
  {
    id: 'dahlia',
    name: 'Dahlia',
    defaultPetals: 10,
    defaultShape: 'pointed',
    defaultCenterStyle: 'ringed',
  },
];

export const FLOWER_COLOR_PRESETS: readonly FlowerColorPreset[] = [
  {
    id: 'coral-rose',
    label: 'Coral Rose',
    primary: '#F27E85',
    secondary: '#FABBC0',
    center: '#F2C95D',
  },
  {
    id: 'warm-apricot',
    label: 'Warm Apricot',
    primary: '#F0A875',
    secondary: '#FAD7BB',
    center: '#C97B3A',
  },
  {
    id: 'butter-gold',
    label: 'Butter Gold',
    primary: '#F2CC66',
    secondary: '#FAF0B8',
    center: '#94683D',
  },
  {
    id: 'sky-periwinkle',
    label: 'Periwinkle',
    primary: '#97B8F0',
    secondary: '#C9DDFC',
    center: '#F2C95D',
  },
  {
    id: 'meadow-lavender',
    label: 'Lavender',
    primary: '#BC96E6',
    secondary: '#E1CEF7',
    center: '#F2C95D',
  },
];

const GARDEN_STORAGE_KEY = 'rohit_community_flower_garden_v2';

const SEED_FLOWERS: readonly PlantedFlower[] = [
  {
    id: 'seed-1',
    authorName: 'Priya',
    message: 'Such a calm space — loved exploring the case studies.',
    createdAt: '2026-11-24T10:15:00Z',
    config: {
      template: 'daisy',
      petalCount: 6,
      petalShape: 'rounded',
      colorMode: 'solid',
      primaryColor: '#F27E85',
      secondaryColor: '#FABBC0',
      centerColor: '#F2C95D',
      stemLevel: 3,
      leafCount: 2,
      centerStyle: 'classic',
      headSize: 'medium',
      leafShape: 'oval',
    },
    placement: { xPct: 11, depth: 0.72, stemCurve: -5, tiltDeg: -3 },
  },
  {
    id: 'seed-2',
    authorName: 'Meera Nair',
    message: 'Restrained motion and typography feel genuinely Apple-grade.',
    createdAt: '2026-11-25T14:20:00Z',
    config: {
      template: 'cosmos',
      petalCount: 8,
      petalShape: 'rounded',
      colorMode: 'gradient',
      primaryColor: '#F7F5EE',
      secondaryColor: '#E5E0D5',
      centerColor: '#E8B85B',
      stemLevel: 2,
      leafCount: 1,
      centerStyle: 'ringed',
      headSize: 'compact',
      leafShape: 'lance',
    },
    placement: { xPct: 22, depth: 0.35, stemCurve: 4, tiltDeg: 2 },
  },
  {
    id: 'seed-3',
    authorName: 'Rohan K.',
    message: 'StallSync’s floor-grid prototype was super crisp.',
    createdAt: '2026-11-26T09:05:00Z',
    config: {
      template: 'daisy',
      petalCount: 7,
      petalShape: 'rounded',
      colorMode: 'gradient',
      primaryColor: '#BC96E6',
      secondaryColor: '#E1CEF7',
      centerColor: '#F2C95D',
      stemLevel: 5,
      leafCount: 2,
      centerStyle: 'classic',
      headSize: 'large',
      leafShape: 'oval',
    },
    placement: { xPct: 33, depth: 0.88, stemCurve: -4, tiltDeg: -2 },
  },
  {
    id: 'seed-4',
    authorName: 'Aarav',
    message: 'Warmest portfolio I have browsed all year.',
    createdAt: '2026-11-27T18:40:00Z',
    config: {
      template: 'tulip',
      petalCount: 5,
      petalShape: 'pointed',
      colorMode: 'gradient',
      primaryColor: '#F27E85',
      secondaryColor: '#FABBC0',
      centerColor: '#E08E6D',
      stemLevel: 3,
      leafCount: 2,
      centerStyle: 'classic',
      headSize: 'medium',
      leafShape: 'lance',
    },
    placement: { xPct: 44, depth: 0.45, stemCurve: 6, tiltDeg: 3 },
  },
  {
    id: 'seed-5',
    authorName: 'Maya',
    createdAt: '2026-11-28T11:12:00Z',
    config: {
      template: 'blossom',
      petalCount: 6,
      petalShape: 'rounded',
      colorMode: 'solid',
      primaryColor: '#F2CC66',
      secondaryColor: '#FAF0B8',
      centerColor: '#94683D',
      stemLevel: 2,
      leafCount: 1,
      centerStyle: 'stamen',
      headSize: 'medium',
      leafShape: 'heart',
    },
    placement: { xPct: 56, depth: 0.78, stemCurve: -6, tiltDeg: -3 },
  },
  {
    id: 'seed-6',
    authorName: 'Siddharth',
    message: 'Loved the tactile cassette and iPod studies.',
    createdAt: '2026-11-29T16:30:00Z',
    config: {
      template: 'dahlia',
      petalCount: 10,
      petalShape: 'pointed',
      colorMode: 'gradient',
      primaryColor: '#97B8F0',
      secondaryColor: '#C9DDFC',
      centerColor: '#F2C95D',
      stemLevel: 4,
      leafCount: 2,
      centerStyle: 'ringed',
      headSize: 'medium',
      leafShape: 'oval',
    },
    placement: { xPct: 67, depth: 0.3, stemCurve: 5, tiltDeg: 2 },
  },
  {
    id: 'seed-7',
    authorName: 'Elena V.',
    message: 'Leaving a warm apricot bloom from Berlin.',
    createdAt: '2026-11-30T08:45:00Z',
    config: {
      template: 'cosmos',
      petalCount: 8,
      petalShape: 'pointed',
      colorMode: 'gradient',
      primaryColor: '#F0A875',
      secondaryColor: '#FAD7BB',
      centerColor: '#94683D',
      stemLevel: 4,
      leafCount: 2,
      centerStyle: 'stamen',
      headSize: 'large',
      leafShape: 'heart',
    },
    placement: { xPct: 78, depth: 0.82, stemCurve: -3, tiltDeg: -2 },
  },
  {
    id: 'seed-8',
    authorName: 'Kabir',
    message: 'Clean pacing and thoughtful details everywhere.',
    createdAt: '2026-12-01T07:10:00Z',
    config: {
      template: 'tulip',
      petalCount: 6,
      petalShape: 'pointed',
      colorMode: 'solid',
      primaryColor: '#E88DA1',
      secondaryColor: '#F6C7D1',
      centerColor: '#F2C95D',
      stemLevel: 3,
      leafCount: 1,
      centerStyle: 'classic',
      headSize: 'compact',
      leafShape: 'lance',
    },
    placement: { xPct: 89, depth: 0.52, stemCurve: 4, tiltDeg: 3 },
  },
];

type GardenListener = () => void;
const listeners = new Set<GardenListener>();
let memoryFlowers: PlantedFlower[] | null = null;

function readGardenStorage(): PlantedFlower[] {
  if (memoryFlowers) return memoryFlowers;
  if (typeof window === 'undefined') {
    memoryFlowers = [...SEED_FLOWERS];
    return memoryFlowers;
  }
  try {
    const raw = window.localStorage.getItem(GARDEN_STORAGE_KEY);
    if (!raw) {
      memoryFlowers = [...SEED_FLOWERS];
      return memoryFlowers;
    }
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed) && parsed.length > 0) {
      memoryFlowers = parsed as PlantedFlower[];
      return memoryFlowers;
    }
  } catch {
    // Ignore storage read issues and fall back to seeded garden
  }
  memoryFlowers = [...SEED_FLOWERS];
  return memoryFlowers;
}

function writeGardenStorage(next: PlantedFlower[]): void {
  memoryFlowers = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(GARDEN_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota / private-mode storage errors
    }
  }
  for (const listener of listeners) {
    listener();
  }
}

export function getPlantedFlowers(): readonly PlantedFlower[] {
  return readGardenStorage();
}

/**
 * Deterministic-feeling, overlap-aware slot allocator that finds the widest
 * available horizontal opening in the meadow without shifting existing flowers.
 */
function computeOrganicPlacement(
  existing: readonly PlantedFlower[],
): FlowerPlacement {
  let bestX = 50;
  let bestMinDist = -1;

  for (let i = 0; i < 40; i += 1) {
    const candidateX = 8 + (i / 39) * 84;
    let minDist = Infinity;
    for (const flower of existing) {
      const dist = Math.abs(flower.placement.xPct - candidateX);
      if (dist < minDist) minDist = dist;
    }
    if (minDist > bestMinDist) {
      bestMinDist = minDist;
      bestX = candidateX;
    }
  }

  const jitter = (Math.random() - 0.5) * 2.4;
  const clampedX = Math.max(8, Math.min(92, bestX + jitter));
  const depth = 0.28 + Math.random() * 0.66;
  const stemCurve = Math.round((Math.random() - 0.5) * 12);
  const tiltDeg = Math.round((Math.random() - 0.5) * 8);

  return {
    xPct: Number(clampedX.toFixed(2)),
    depth: Number(depth.toFixed(2)),
    stemCurve,
    tiltDeg,
  };
}

export interface PlantFlowerInput {
  config: FlowerConfig;
  authorName: string;
  message?: string;
}

export function plantFlower(input: PlantFlowerInput): PlantedFlower {
  const existing = readGardenStorage();
  const trimmedName = input.authorName.trim() || 'Visitor';
  const trimmedMessage = input.message?.trim() || undefined;

  const created: PlantedFlower = {
    id: `flower-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    config: { ...input.config },
    authorName: trimmedName,
    message: trimmedMessage,
    createdAt: new Date().toISOString(),
    placement: computeOrganicPlacement(existing),
  };

  writeGardenStorage([...existing, created]);
  return created;
}

export function subscribeFlowerGarden(listener: GardenListener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
