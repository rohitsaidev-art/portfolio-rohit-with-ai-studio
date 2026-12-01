export type V2FlowerTemplateId =
  | 'daisy'
  | 'cosmos'
  | 'tulip'
  | 'blossom'
  | 'dahlia';

export type V2PetalShape = 'rounded' | 'pointed';
export type V2ColorMode = 'solid' | 'gradient';
export type V2LeafCount = 0 | 1 | 2;
export type V2CenterStyle = 'classic' | 'ringed' | 'stamen';
export type V2HeadSize = 'compact' | 'medium' | 'large';
export type V2LeafShape = 'oval' | 'lance' | 'heart';

export interface V2FlowerConfig {
  template: V2FlowerTemplateId;
  petalCount: number; // 3–12
  petalShape: V2PetalShape;
  colorMode: V2ColorMode;
  primaryColor: string;
  secondaryColor: string;
  centerColor: string;
  stemLevel: number; // 1–5
  leafCount: V2LeafCount;
  centerStyle: V2CenterStyle;
  headSize: V2HeadSize;
  leafShape: V2LeafShape;
}

export interface V2FlowerPlacement {
  xPct: number; // 6% – 94%
  depth: number; // 0 – 1
  stemCurve: number;
  tiltDeg: number;
}

export interface V2PlantedFlower {
  id: string;
  config: V2FlowerConfig;
  authorName: string;
  message?: string;
  createdAt: string;
  placement: V2FlowerPlacement;
}

export interface V2TemplateMeta {
  id: V2FlowerTemplateId;
  name: string;
  defaultPetals: number;
  defaultShape: V2PetalShape;
  defaultCenterStyle: V2CenterStyle;
}

export interface V2ColorPreset {
  id: string;
  label: string;
  primary: string;
  secondary: string;
  center: string;
}

export const V2_TEMPLATES: readonly V2TemplateMeta[] = [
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
    defaultShape: 'pointed',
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
    id: 'blossom',
    name: 'Blossom',
    defaultPetals: 5,
    defaultShape: 'rounded',
    defaultCenterStyle: 'ringed',
  },
  {
    id: 'dahlia',
    name: 'Dahlia',
    defaultPetals: 10,
    defaultShape: 'pointed',
    defaultCenterStyle: 'ringed',
  },
];

export const V2_COLOR_PRESETS: readonly V2ColorPreset[] = [
  {
    id: 'coral',
    label: 'Coral',
    primary: '#F0716C',
    secondary: '#F9B4AE',
    center: '#F4C95D',
  },
  {
    id: 'peach',
    label: 'Peach',
    primary: '#F3B489',
    secondary: '#FCE0C8',
    center: '#D98A4E',
  },
  {
    id: 'lavender',
    label: 'Lavender',
    primary: '#C39DF4',
    secondary: '#E5D3FA',
    center: '#F2C95D',
  },
  {
    id: 'sky',
    label: 'Periwinkle',
    primary: '#97B8F0',
    secondary: '#CBE0FB',
    center: '#F2C95D',
  },
  {
    id: 'meadow',
    label: 'Sage Mint',
    primary: '#A8D19D',
    secondary: '#D8EDD2',
    center: '#E8B85B',
  },
];

const V2_STORAGE_KEY = 'rohit_community_garden_v2_state';

const V2_SEED_FLOWERS: readonly V2PlantedFlower[] = [
  {
    id: 'v2-seed-1',
    authorName: 'Ananya',
    message: 'Cleanest portfolio layout I have seen.',
    createdAt: '2026-11-21T09:30:00Z',
    config: {
      template: 'daisy',
      petalCount: 6,
      petalShape: 'rounded',
      colorMode: 'solid',
      primaryColor: '#F6DE6B',
      secondaryColor: '#FBF0B5',
      centerColor: '#D99E46',
      stemLevel: 2,
      leafCount: 1,
      centerStyle: 'classic',
      headSize: 'compact',
      leafShape: 'oval',
    },
    placement: { xPct: 7, depth: 0.48, stemCurve: -3, tiltDeg: -2 },
  },
  {
    id: 'v2-seed-2',
    authorName: 'Priya',
    message: 'Loved the tactile case study transitions and restraint.',
    createdAt: '2026-11-22T12:15:00Z',
    config: {
      template: 'daisy',
      petalCount: 6,
      petalShape: 'rounded',
      colorMode: 'gradient',
      primaryColor: '#C39DF4',
      secondaryColor: '#E5D3FA',
      centerColor: '#F2C95D',
      stemLevel: 5,
      leafCount: 2,
      centerStyle: 'classic',
      headSize: 'large',
      leafShape: 'oval',
    },
    placement: { xPct: 14.5, depth: 0.86, stemCurve: -4, tiltDeg: -2 },
  },
  {
    id: 'v2-seed-3',
    authorName: 'Kabir',
    createdAt: '2026-11-23T15:05:00Z',
    config: {
      template: 'tulip',
      petalCount: 5,
      petalShape: 'pointed',
      colorMode: 'solid',
      primaryColor: '#F4A2BA',
      secondaryColor: '#FAD4DF',
      centerColor: '#E58A9E',
      stemLevel: 2,
      leafCount: 1,
      centerStyle: 'classic',
      headSize: 'compact',
      leafShape: 'lance',
    },
    placement: { xPct: 22.5, depth: 0.34, stemCurve: 4, tiltDeg: 2 },
  },
  {
    id: 'v2-seed-4',
    authorName: 'Meera',
    message: 'Leaving a warm coral bloom from Bengaluru.',
    createdAt: '2026-11-24T17:45:00Z',
    config: {
      template: 'blossom',
      petalCount: 6,
      petalShape: 'rounded',
      colorMode: 'solid',
      primaryColor: '#F0716C',
      secondaryColor: '#F9B4AE',
      centerColor: '#F4C95D',
      stemLevel: 4,
      leafCount: 2,
      centerStyle: 'ringed',
      headSize: 'medium',
      leafShape: 'oval',
    },
    placement: { xPct: 30.5, depth: 0.72, stemCurve: -5, tiltDeg: -2 },
  },
  {
    id: 'v2-seed-5',
    authorName: 'Rohan',
    message: 'So calm and uncluttered.',
    createdAt: '2026-11-25T11:20:00Z',
    config: {
      template: 'daisy',
      petalCount: 6,
      petalShape: 'rounded',
      colorMode: 'gradient',
      primaryColor: '#F6F4EE',
      secondaryColor: '#E3DFD5',
      centerColor: '#F0C75E',
      stemLevel: 2,
      leafCount: 2,
      centerStyle: 'classic',
      headSize: 'medium',
      leafShape: 'oval',
    },
    placement: { xPct: 39.5, depth: 0.56, stemCurve: 3, tiltDeg: 1 },
  },
  {
    id: 'v2-seed-6',
    authorName: 'Elena',
    message: 'StallSync’s spatial floor grid caught my eye right away.',
    createdAt: '2026-11-26T08:50:00Z',
    config: {
      template: 'cosmos',
      petalCount: 8,
      petalShape: 'pointed',
      colorMode: 'gradient',
      primaryColor: '#F3B489',
      secondaryColor: '#FCE0C8',
      centerColor: '#C77840',
      stemLevel: 5,
      leafCount: 2,
      centerStyle: 'stamen',
      headSize: 'large',
      leafShape: 'lance',
    },
    placement: { xPct: 49, depth: 0.84, stemCurve: -4, tiltDeg: -1 },
  },
  {
    id: 'v2-seed-7',
    authorName: 'Dev',
    createdAt: '2026-11-27T19:10:00Z',
    config: {
      template: 'blossom',
      petalCount: 5,
      petalShape: 'rounded',
      colorMode: 'solid',
      primaryColor: '#B89EEB',
      secondaryColor: '#DFD2FA',
      centerColor: '#F2C95D',
      stemLevel: 2,
      leafCount: 1,
      centerStyle: 'classic',
      headSize: 'compact',
      leafShape: 'heart',
    },
    placement: { xPct: 58, depth: 0.36, stemCurve: 5, tiltDeg: 3 },
  },
  {
    id: 'v2-seed-8',
    authorName: 'Nadia',
    message: 'Thoughtful typography and pacing across every page.',
    createdAt: '2026-11-28T14:05:00Z',
    config: {
      template: 'tulip',
      petalCount: 5,
      petalShape: 'rounded',
      colorMode: 'gradient',
      primaryColor: '#F6DE6B',
      secondaryColor: '#FBF0B5',
      centerColor: '#D99E46',
      stemLevel: 3,
      leafCount: 2,
      centerStyle: 'classic',
      headSize: 'medium',
      leafShape: 'lance',
    },
    placement: { xPct: 66.5, depth: 0.68, stemCurve: -3, tiltDeg: -2 },
  },
  {
    id: 'v2-seed-9',
    authorName: 'Siddharth',
    message: 'Loved exploring the /play prototypes.',
    createdAt: '2026-11-29T10:35:00Z',
    config: {
      template: 'cosmos',
      petalCount: 7,
      petalShape: 'rounded',
      colorMode: 'gradient',
      primaryColor: '#97B8F0',
      secondaryColor: '#CBE0FB',
      centerColor: '#F2C95D',
      stemLevel: 4,
      leafCount: 2,
      centerStyle: 'ringed',
      headSize: 'medium',
      leafShape: 'oval',
    },
    placement: { xPct: 75.5, depth: 0.52, stemCurve: 4, tiltDeg: 2 },
  },
  {
    id: 'v2-seed-10',
    authorName: 'Tara',
    message: 'Soft botanical tones look lovely in both themes.',
    createdAt: '2026-11-30T16:15:00Z',
    config: {
      template: 'tulip',
      petalCount: 5,
      petalShape: 'pointed',
      colorMode: 'gradient',
      primaryColor: '#F28AA8',
      secondaryColor: '#FAD1DD',
      centerColor: '#D96D8C',
      stemLevel: 4,
      leafCount: 2,
      centerStyle: 'classic',
      headSize: 'medium',
      leafShape: 'lance',
    },
    placement: { xPct: 84, depth: 0.78, stemCurve: -5, tiltDeg: -2 },
  },
  {
    id: 'v2-seed-11',
    authorName: 'Vikram',
    message: 'Greetings from Pune!',
    createdAt: '2026-12-01T08:40:00Z',
    config: {
      template: 'dahlia',
      petalCount: 9,
      petalShape: 'pointed',
      colorMode: 'solid',
      primaryColor: '#A8D19D',
      secondaryColor: '#D8EDD2',
      centerColor: '#E8B85B',
      stemLevel: 3,
      leafCount: 1,
      centerStyle: 'stamen',
      headSize: 'compact',
      leafShape: 'oval',
    },
    placement: { xPct: 92.5, depth: 0.44, stemCurve: 3, tiltDeg: 2 },
  },
];

type GardenV2Listener = () => void;
const listeners = new Set<GardenV2Listener>();
let memoryV2Flowers: V2PlantedFlower[] | null = null;

function readV2Storage(): V2PlantedFlower[] {
  if (memoryV2Flowers) return memoryV2Flowers;
  if (typeof window === 'undefined') {
    memoryV2Flowers = [...V2_SEED_FLOWERS];
    return memoryV2Flowers;
  }
  try {
    const raw = window.localStorage.getItem(V2_STORAGE_KEY);
    if (!raw) {
      memoryV2Flowers = [...V2_SEED_FLOWERS];
      return memoryV2Flowers;
    }
    const parsed = JSON.parse(raw) as unknown;
    if (Array.isArray(parsed) && parsed.length > 0) {
      memoryV2Flowers = parsed as V2PlantedFlower[];
      return memoryV2Flowers;
    }
  } catch {
    // Ignore storage issues and fall back to seed data
  }
  memoryV2Flowers = [...V2_SEED_FLOWERS];
  return memoryV2Flowers;
}

function writeV2Storage(next: V2PlantedFlower[]): void {
  memoryV2Flowers = next;
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(V2_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  }
  for (const listener of listeners) {
    listener();
  }
}

export function getV2Flowers(): readonly V2PlantedFlower[] {
  return readV2Storage();
}

function computePlacementV2(existing: readonly V2PlantedFlower[]): V2FlowerPlacement {
  let bestX = 50;
  let bestMinDist = -1;

  for (let i = 0; i < 48; i += 1) {
    const candidateX = 6 + (i / 47) * 88;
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

  const depth = 0.34 + Math.random() * 0.56;
  const stemCurve = Math.round((Math.random() - 0.5) * 10);
  const tiltDeg = Math.round((Math.random() - 0.5) * 6);

  return {
    xPct: Number(bestX.toFixed(2)),
    depth: Number(depth.toFixed(2)),
    stemCurve,
    tiltDeg,
  };
}

export interface PlantV2FlowerInput {
  config: V2FlowerConfig;
  authorName: string;
  message?: string;
}

export function plantV2Flower(input: PlantV2FlowerInput): V2PlantedFlower {
  const existing = readV2Storage();
  const created: V2PlantedFlower = {
    id: `v2-flower-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    config: { ...input.config },
    authorName: input.authorName.trim() || 'Visitor',
    message: input.message?.trim() || undefined,
    createdAt: new Date().toISOString(),
    placement: computePlacementV2(existing),
  };
  writeV2Storage([...existing, created]);
  return created;
}

export function subscribeGardenV2(listener: GardenV2Listener): () => void {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
