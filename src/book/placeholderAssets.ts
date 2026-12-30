import type { BookHotspot, BookStickerConfig } from './types';

export interface GeneratedBookAssets {
  pageWidth: number;
  pageHeight: number;
  glossAlpha: number;
  coverBare: string;
  coverSticker: BookStickerConfig;
  sidesSpread: string[];
  sidesSingle: string[];
  backCover: string;
  hotspots: BookHotspot[];
}

export type BookCoverColorId =
  | 'charcoal-noir'
  | 'espresso-brown'
  | 'fawn'
  | 'saddle-tan'
  | 'oxblood'
  | 'forest-cloth'
  | 'midnight-navy'
  | 'raw-linen'
  | 'custom';

export type BookCoverTexture =
  | 'leatherette'
  | 'pebble-leather'
  | 'saffiano'
  | 'suede'
  | 'pull-up'
  | 'linen'
  | 'smooth';
export type BookFoilStyle = 'auto' | 'gold' | 'copper' | 'silver' | 'blind';
export type BookCoverFrame = 'none' | 'debossed-rule' | 'corner-ornaments';
export type BookPaperTone = 'warm-cream' | 'aged-vellum' | 'crisp-ivory';
export type BookPageRuling = 'dot-grid' | 'lined' | 'blank';
export type BookStickerAccent = 'vermilion' | 'espresso' | 'cobalt' | 'forest' | 'ochre';

export interface BookCoverPreset {
  id: Exclude<BookCoverColorId, 'custom'>;
  label: string;
  note: string;
  swatch: string;
  stops: readonly [string, string, string];
  isLight: boolean;
}

export const BOOK_COVER_PRESETS: readonly BookCoverPreset[] = [
  {
    id: 'espresso-brown',
    label: 'Deep Brown',
    note: 'Rich roasted espresso mahogany',
    swatch: '#362015',
    stops: ['#472b1c', '#331d13', '#1f110a'],
    isLight: false,
  },
  {
    id: 'fawn',
    label: 'Fawn',
    note: 'Warm buckskin & soft tan suede',
    swatch: '#c4a480',
    stops: ['#d2b594', '#bf9e79', '#a68560'],
    isLight: true,
  },
  {
    id: 'saddle-tan',
    label: 'Saddle Tan',
    note: 'Burnished cognac leather',
    swatch: '#8f5932',
    stops: ['#a66b40', '#8b552f', '#6b3f20'],
    isLight: false,
  },
  {
    id: 'charcoal-noir',
    label: 'Charcoal',
    note: 'Matte studio graphite-black',
    swatch: '#22201f',
    stops: ['#292726', '#1e1d1c', '#141312'],
    isLight: false,
  },
  {
    id: 'oxblood',
    label: 'Oxblood',
    note: 'Deep burgundy archival cloth',
    swatch: '#4a1c24',
    stops: ['#5b232d', '#431820', '#2b0e14'],
    isLight: false,
  },
  {
    id: 'forest-cloth',
    label: 'Forest',
    note: 'British racing pine cloth',
    swatch: '#1e352a',
    stops: ['#264235', '#1b3127', '#11211a'],
    isLight: false,
  },
  {
    id: 'midnight-navy',
    label: 'Navy',
    note: 'Archival Prussian blue',
    swatch: '#1a283d',
    stops: ['#22344e', '#172438', '#0e1726'],
    isLight: false,
  },
  {
    id: 'raw-linen',
    label: 'Raw Linen',
    note: 'Unbleached oatmeal cloth',
    swatch: '#d6ccb9',
    stops: ['#e5ddd0', '#d6cbb8', '#c2b59f'],
    isLight: true,
  },
];

export const BOOK_STICKER_ACCENTS: Record<
  BookStickerAccent,
  { label: string; hex: string; shadowHex: string }
> = {
  vermilion: { label: 'Vermilion', hex: '#ef5343', shadowHex: 'rgba(185,28,28,0.14)' },
  espresso: { label: 'Espresso', hex: '#4a2c1d', shadowHex: 'rgba(28,14,8,0.18)' },
  cobalt: { label: 'Cobalt', hex: '#1d56c9', shadowHex: 'rgba(18,55,133,0.16)' },
  forest: { label: 'Forest', hex: '#23533f', shadowHex: 'rgba(12,38,27,0.18)' },
  ochre: { label: 'Ochre', hex: '#b8762c', shadowHex: 'rgba(115,66,14,0.16)' },
};

export interface BookCustomizationConfig {
  coverColor: BookCoverColorId;
  customCoverHex: string;
  coverTexture: BookCoverTexture;
  textureIntensity: number;
  textureScale: number;
  saddleStitch: boolean;
  foilStyle: BookFoilStyle;
  coverFrame: BookCoverFrame;
  paperTone: BookPaperTone;
  pageRuling: BookPageRuling;
  showSticker: boolean;
  stickerAccent: BookStickerAccent;
  stickerRotation: number;
  stickerName: string;
  coverCaption: string;
  backImprint: string;
  collapsedWidth: number;
}

export const DEFAULT_BOOK_CUSTOMIZATION: BookCustomizationConfig = {
  coverColor: 'espresso-brown',
  customCoverHex: '#3b2418',
  coverTexture: 'leatherette',
  textureIntensity: 78,
  textureScale: 1,
  saddleStitch: true,
  foilStyle: 'auto',
  coverFrame: 'none',
  paperTone: 'crisp-ivory',
  pageRuling: 'blank',
  showSticker: true,
  stickerAccent: 'vermilion',
  stickerRotation: -2.5,
  stickerName: 'Rohit',
  coverCaption: 'Personal Journal',
  backImprint: 'ROHIT SAI · PERSONAL JOURNAL',
  collapsedWidth: 260,
};

export type BookPage1ArtworkMode = 'painted' | 'sticker';

export interface PlaceholderBookOptions extends Partial<BookCustomizationConfig> {
  email?: string;
  githubHref?: string;
  page1Artwork?: HTMLImageElement | null;
  page1ArtworkMode?: BookPage1ArtworkMode;
}

const W = 840;
const H = 1120;
const LOGICAL_W = 420;
const LOGICAL_H = 560;
const GLOSS_ALPHA = 160;

const TRANSPARENT_1X1_PNG =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

function makeCanvas(w = W, h = H): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  return [c, ctx];
}

function clampByte(n: number): number {
  return Math.max(0, Math.min(255, Math.round(n)));
}

function parseHexColor(hex: string): [number, number, number] {
  const cleaned = hex.replace('#', '').trim();
  if (cleaned.length === 3) {
    const r = parseInt(cleaned[0] + cleaned[0], 16);
    const g = parseInt(cleaned[1] + cleaned[1], 16);
    const b = parseInt(cleaned[2] + cleaned[2], 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return [r, g, b];
    }
  } else if (cleaned.length === 6) {
    const r = parseInt(cleaned.slice(0, 2), 16);
    const g = parseInt(cleaned.slice(2, 4), 16);
    const b = parseInt(cleaned.slice(4, 6), 16);
    if (!Number.isNaN(r) && !Number.isNaN(g) && !Number.isNaN(b)) {
      return [r, g, b];
    }
  }
  return [59, 36, 24];
}

function rgbToHex(r: number, g: number, b: number): string {
  return `#${[r, g, b]
    .map((v) => clampByte(v).toString(16).padStart(2, '0'))
    .join('')}`;
}

function resolveCoverPalette(
  coverColor: BookCoverColorId,
  customCoverHex: string,
): { stops: readonly [string, string, string]; isLight: boolean } {
  if (coverColor !== 'custom') {
    const preset = BOOK_COVER_PRESETS.find((p) => p.id === coverColor);
    if (preset) {
      return { stops: preset.stops, isLight: preset.isLight };
    }
  }
  const [r, g, b] = parseHexColor(customCoverHex);
  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
  const lightStop = rgbToHex(r * 1.14 + 10, g * 1.14 + 9, b * 1.14 + 8);
  const midStop = rgbToHex(r, g, b);
  const darkStop = rgbToHex(r * 0.72, g * 0.72, b * 0.72);
  return {
    stops: [lightStop, midStop, darkStop],
    isLight: lum > 0.56,
  };
}

function resolveFoilColors(
  foilStyle: BookFoilStyle,
  isLightCover: boolean,
): { primary: string; muted: string; rule: string; highlight?: string } {
  switch (foilStyle) {
    case 'gold':
      return {
        primary: 'rgba(224, 192, 128, 0.92)',
        muted: 'rgba(224, 192, 128, 0.62)',
        rule: 'rgba(224, 192, 128, 0.44)',
      };
    case 'copper':
      return {
        primary: 'rgba(218, 150, 114, 0.92)',
        muted: 'rgba(218, 150, 114, 0.62)',
        rule: 'rgba(218, 150, 114, 0.44)',
      };
    case 'silver':
      return {
        primary: 'rgba(226, 230, 238, 0.9)',
        muted: 'rgba(226, 230, 238, 0.58)',
        rule: 'rgba(226, 230, 238, 0.4)',
      };
    case 'blind':
      return isLightCover
        ? {
            primary: 'rgba(54, 38, 24, 0.46)',
            muted: 'rgba(54, 38, 24, 0.34)',
            rule: 'rgba(54, 38, 24, 0.24)',
            highlight: 'rgba(255, 255, 255, 0.24)',
          }
        : {
            primary: 'rgba(0, 0, 0, 0.52)',
            muted: 'rgba(0, 0, 0, 0.42)',
            rule: 'rgba(0, 0, 0, 0.36)',
            highlight: 'rgba(255, 255, 255, 0.08)',
          };
    case 'auto':
    default:
      return isLightCover
        ? {
            primary: 'rgba(46, 33, 22, 0.82)',
            muted: 'rgba(46, 33, 22, 0.54)',
            rule: 'rgba(46, 33, 22, 0.28)',
          }
        : {
            primary: 'rgba(245, 243, 239, 0.84)',
            muted: 'rgba(214, 211, 209, 0.48)',
            rule: 'rgba(245, 243, 239, 0.22)',
          };
  }
}

function drawPaperBase(
  ctx: CanvasRenderingContext2D,
  side: 'left' | 'right',
  pageNum: number | undefined,
  paperTone: BookPaperTone,
  pageRuling: BookPageRuling,
) {
  const palette =
    paperTone === 'aged-vellum'
      ? ['#ece3d2', '#f7f1e4', '#f9f4e9', '#f2e8d7']
      : paperTone === 'crisp-ivory'
        ? ['#f3f3f2', '#fdfdfd', '#ffffff', '#fafaf9']
        : ['#f1efea', '#faf9f5', '#fcfbf8', '#f6f4ef'];

  const grad = ctx.createLinearGradient(
    side === 'right' ? 0 : W,
    0,
    side === 'right' ? W : 0,
    0,
  );
  grad.addColorStop(0, palette[0]);
  grad.addColorStop(0.06, palette[1]);
  grad.addColorStop(0.94, palette[2]);
  grad.addColorStop(1, palette[3]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Ultra-subtle archival paper fiber grain (keeps pages crisp & close to pure white)
  ctx.fillStyle =
    paperTone === 'aged-vellum'
      ? 'rgba(120, 96, 68, 0.03)'
      : 'rgba(120, 113, 108, 0.012)';
  for (let i = 0; i < 450; i++) {
    const x = (Math.sin(i * 97.3) * 0.5 + 0.5) * W;
    const y = (Math.cos(i * 43.1) * 0.5 + 0.5) * H;
    ctx.fillRect(x, y, 2, 2);
  }

  // Page ruling
  if (pageRuling === 'dot-grid') {
    ctx.fillStyle = 'rgba(168, 162, 158, 0.16)';
    for (let gx = 64; gx < W - 40; gx += 36) {
      for (let gy = 64; gy < H - 40; gy += 36) {
        ctx.beginPath();
        ctx.arc(gx, gy, 1.3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (pageRuling === 'lined') {
    ctx.strokeStyle = 'rgba(150, 142, 134, 0.15)';
    ctx.lineWidth = 1.5;
    for (let gy = 104; gy < H - 80; gy += 42) {
      ctx.beginPath();
      ctx.moveTo(64, gy);
      ctx.lineTo(W - 64, gy);
      ctx.stroke();
    }
  }

  if (pageNum !== undefined) {
    ctx.fillStyle = '#a8a29e';
    ctx.font = '500 22px "Inter", sans-serif';
    ctx.textAlign = side === 'left' ? 'left' : 'right';
    ctx.fillText(
      String(pageNum).padStart(2, '0'),
      side === 'left' ? 56 : W - 56,
      H - 44,
    );
    ctx.textAlign = 'left';
  }
}

function fractHash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return x - Math.floor(x);
}

/**
 * Generates a seamless bump-mapped Voronoi cellular / cross-hatch / suede tile
 * so 3D book covers show genuine tactile pebble relief, pore shadows, and crown sheen.
 */
function buildSeamlessTextureTile(
  texture: BookCoverTexture,
  isLight: boolean,
  intensity01: number,
): HTMLCanvasElement | null {
  if (texture === 'smooth' || intensity01 <= 0.01) return null;

  const TILE = 160;
  const [tileCanvas, tCtx] = makeCanvas(TILE, TILE);
  const imgData = tCtx.createImageData(TILE, TILE);
  const data = imgData.data;

  if (texture === 'linen') {
    const height = new Float32Array(TILE * TILE);
    for (let y = 0; y < TILE; y++) {
      for (let x = 0; x < TILE; x++) {
        const warp = Math.sin((x / 5) * Math.PI * 2);
        const weft = Math.sin((y / 5) * Math.PI * 2);
        const over = ((Math.floor(x / 5) + Math.floor(y / 5)) & 1) === 0 ? warp : weft;
        const slub = (fractHash(y * 13.7) - 0.5) * 0.22;
        height[y * TILE + x] = 0.5 + 0.34 * over + slub;
      }
    }
    for (let y = 0; y < TILE; y++) {
      const ym = (y - 1 + TILE) % TILE;
      const yp = (y + 1) % TILE;
      for (let x = 0; x < TILE; x++) {
        const xm = (x - 1 + TILE) % TILE;
        const xp = (x + 1) % TILE;
        const idx = y * TILE + x;
        const gx = height[y * TILE + xm] - height[y * TILE + xp];
        const gy = height[ym * TILE + x] - height[yp * TILE + x];
        const bump = (gx + gy) * 0.72;
        const pore = Math.max(0, 0.55 - height[idx]);
        const p = idx * 4;
        if (bump >= 0) {
          data[p] = 255;
          data[p + 1] = 250;
          data[p + 2] = 242;
          data[p + 3] = clampByte(bump * 115 * intensity01 * (isLight ? 1.15 : 0.7));
        } else {
          data[p] = 16;
          data[p + 1] = 10;
          data[p + 2] = 6;
          data[p + 3] = clampByte((-bump * 105 + pore * 55) * intensity01 * (isLight ? 0.85 : 1.1));
        }
      }
    }
    tCtx.putImageData(imgData, 0, 0);
    return tileCanvas;
  }

  if (texture === 'suede') {
    const height = new Float32Array(TILE * TILE);
    for (let y = 0; y < TILE; y++) {
      for (let x = 0; x < TILE; x++) {
        const coarse =
          Math.sin(x * 0.14 + Math.cos(y * 0.11) * 1.6) * 0.25 +
          Math.cos(y * 0.16 - Math.sin(x * 0.09) * 1.4) * 0.25;
        const micro = fractHash(x * 19.3 + y * 91.7) * 0.55;
        height[y * TILE + x] = 0.5 + coarse * 0.35 + (micro - 0.275);
      }
    }
    for (let y = 0; y < TILE; y++) {
      const ym = (y - 1 + TILE) % TILE;
      const yp = (y + 1) % TILE;
      for (let x = 0; x < TILE; x++) {
        const xm = (x - 1 + TILE) % TILE;
        const xp = (x + 1) % TILE;
        const idx = y * TILE + x;
        const bump = (height[y * TILE + xm] - height[y * TILE + xp]) * 0.65 +
          (height[ym * TILE + x] - height[yp * TILE + x]) * 0.55;
        const p = idx * 4;
        if (bump >= 0) {
          data[p] = 255;
          data[p + 1] = 246;
          data[p + 2] = 234;
          data[p + 3] = clampByte(bump * 85 * intensity01 * (isLight ? 1.1 : 0.72));
        } else {
          data[p] = 14;
          data[p + 1] = 7;
          data[p + 2] = 4;
          data[p + 3] = clampByte(-bump * 95 * intensity01 * (isLight ? 0.75 : 1.1));
        }
      }
    }
    tCtx.putImageData(imgData, 0, 0);
    // Crisp brushed velvety nap micro-strokes across tile
    for (let i = 0; i < 1600; i++) {
      const sx = fractHash(i * 3.17) * TILE;
      const sy = fractHash(i * 7.91) * TILE;
      const angle = (fractHash(i * 11.3) - 0.5) * 0.75;
      const len = 2.2 + fractHash(i * 5.4) * 3.8;
      tCtx.strokeStyle =
        i % 2 === 0
          ? `rgba(255, 245, 232, ${(0.075 * intensity01).toFixed(3)})`
          : `rgba(12, 6, 3, ${(0.1 * intensity01).toFixed(3)})`;
      tCtx.lineWidth = 0.85;
      tCtx.beginPath();
      tCtx.moveTo(sx, sy);
      tCtx.lineTo(sx + Math.cos(angle) * len, sy + Math.sin(angle) * len);
      tCtx.stroke();
    }
    return tileCanvas;
  }

  // Cellular Voronoi hides: leatherette (tight PU), pebble-leather (rich natural),
  // saffiano (diagonal cross-hatch over micro-PU), pull-up (broad organic distressed hide)
  const cellsPerSide =
    texture === 'pebble-leather'
      ? 11
      : texture === 'pull-up'
        ? 9
        : texture === 'saffiano'
          ? 20
          : 17; // leatherette

  const seedsX = new Float32Array(cellsPerSide * cellsPerSide);
  const seedsY = new Float32Array(cellsPerSide * cellsPerSide);
  const jitterRange = texture === 'saffiano' ? 0.35 : 0.72;
  const jitterOffset = (1 - jitterRange) * 0.5;

  for (let cy = 0; cy < cellsPerSide; cy++) {
    for (let cx = 0; cx < cellsPerSide; cx++) {
      const i = cy * cellsPerSide + cx;
      seedsX[i] = cx + jitterOffset + fractHash(i * 17.3 + 1.9) * jitterRange;
      seedsY[i] = cy + jitterOffset + fractHash(i * 31.7 + 5.3) * jitterRange;
    }
  }

  const height = new Float32Array(TILE * TILE);
  const fissureMap = new Float32Array(TILE * TILE);

  for (let y = 0; y < TILE; y++) {
    const gy = (y / TILE) * cellsPerSide;
    const baseCy = Math.floor(gy);
    for (let x = 0; x < TILE; x++) {
      const gx = (x / TILE) * cellsPerSide;
      const baseCx = Math.floor(gx);

      let d1Sq = 99;
      let d2Sq = 99;

      for (let oy = -1; oy <= 1; oy++) {
        const ncy = (baseCy + oy + cellsPerSide) % cellsPerSide;
        for (let ox = -1; ox <= 1; ox++) {
          const ncx = (baseCx + ox + cellsPerSide) % cellsPerSide;
          const idxCell = ncy * cellsPerSide + ncx;
          let dx = seedsX[idxCell] - gx;
          let dy = seedsY[idxCell] - gy;
          if (dx > cellsPerSide * 0.5) dx -= cellsPerSide;
          if (dx < -cellsPerSide * 0.5) dx += cellsPerSide;
          if (dy > cellsPerSide * 0.5) dy -= cellsPerSide;
          if (dy < -cellsPerSide * 0.5) dy += cellsPerSide;
          const distSq = dx * dx + dy * dy;
          if (distSq < d1Sq) {
            d2Sq = d1Sq;
            d1Sq = distSq;
          } else if (distSq < d2Sq) {
            d2Sq = distSq;
          }
        }
      }

      const d1 = Math.sqrt(d1Sq);
      const d2 = Math.sqrt(d2Sq);
      const edgeDist = d2 - d1;
      const fineNoise = (fractHash(x * 13.1 + y * 57.7) - 0.5) * 0.07;

      let hVal: number;
      let poreVal: number;

      if (texture === 'pebble-leather') {
        // Flat-topped organic Voronoi pebble islands with crisp recessed valleys (Ref 2)
        const valley = Math.min(1, edgeDist * 6.4);
        const plateau = Math.pow(valley, 0.42);
        const crown = 0.88 + 0.12 * Math.cos(Math.min(1, d1 * 1.4) * Math.PI);
        hVal = plateau * crown + fineNoise * 0.75;
        poreVal = 1 - valley;
      } else if (texture === 'pull-up') {
        // Real Leather: mottled organic hide with fine branching crackle veins (Ref 1 Left)
        const vein = Math.min(1, edgeDist * 8.5);
        const mottle =
          Math.sin((x / TILE) * Math.PI * 6 + Math.cos((y / TILE) * Math.PI * 4) * 1.2) * 0.12 +
          Math.cos((y / TILE) * Math.PI * 8 - (x / TILE) * Math.PI * 4) * 0.08;
        hVal = Math.pow(vein, 0.55) * 0.78 + 0.22 + mottle + fineNoise * 1.35;
        poreVal = (1 - vein) * 0.9;
      } else if (texture === 'saffiano') {
        const crevice = Math.min(1, edgeDist * 3.6);
        const dome = Math.pow(Math.max(0, 1 - d1 * 1.05), 0.68);
        const u = (x * 0.74 + y * 0.67) / TILE;
        const v = (x * 0.67 - y * 0.74) / TILE;
        const hatchA = Math.pow(Math.abs(Math.sin(u * Math.PI * 18)), 0.42);
        const hatchB = Math.pow(Math.abs(Math.sin(v * Math.PI * 18)), 0.42);
        hVal = dome * (0.28 + 0.72 * crevice) * 0.32 + (hatchA * 0.5 + hatchB * 0.5) * 0.68 + fineNoise;
        poreVal = 1 - crevice;
      } else {
        // PU Leather (leatherette): crisp tight pebble grain + diagonal fold creases (Ref 1 Right)
        const valley = Math.min(1, edgeDist * 5.6);
        const plateau = Math.pow(valley, 0.46);
        const diagCoord = (x * 0.82 - y * 0.57) / TILE;
        const crease = Math.pow(Math.abs(Math.sin(diagCoord * Math.PI * 4 + Math.sin((y / TILE) * Math.PI * 2) * 0.55)), 0.35);
        hVal = plateau * (0.76 + 0.24 * crease) + fineNoise * 0.85;
        poreVal = 1 - valley;
      }

      const pIdx = y * TILE + x;
      height[pIdx] = hVal;
      fissureMap[pIdx] = poreVal;
    }
  }

  const reliefStrength =
    texture === 'pebble-leather'
      ? 1.28
      : texture === 'pull-up'
        ? 1.18
        : texture === 'saffiano'
          ? 1.12
          : 1.08;

  for (let y = 0; y < TILE; y++) {
    const ym = (y - 1 + TILE) % TILE;
    const yp = (y + 1) % TILE;
    for (let x = 0; x < TILE; x++) {
      const xm = (x - 1 + TILE) % TILE;
      const xp = (x + 1) % TILE;
      const idx = y * TILE + x;
      const gx = height[y * TILE + xm] - height[y * TILE + xp];
      const gy = height[ym * TILE + x] - height[yp * TILE + x];
      const bump = (gx + gy) * 0.85 * reliefStrength;
      const pore = fissureMap[idx];
      const p = idx * 4;

      if (bump >= 0) {
        // Upper-left pebbled crown catching studio light
        const specAlpha = bump * (isLight ? 185 : 138) * intensity01;
        data[p] = 255;
        data[p + 1] = 238;
        data[p + 2] = 218;
        data[p + 3] = clampByte(specAlpha);
      } else {
        // Crevices & downward pebble slope cast rich warm pore shadow
        const shadowAlpha = (-bump * 180 + pore * 72) * intensity01 * (isLight ? 0.82 : 1.15);
        data[p] = 10;
        data[p + 1] = 4;
        data[p + 2] = 2;
        data[p + 3] = clampByte(shadowAlpha);
      }
    }
  }

  tCtx.putImageData(imgData, 0, 0);
  return tileCanvas;
}

function drawCoverBase(
  ctx: CanvasRenderingContext2D,
  isBack: boolean,
  cfg: BookCustomizationConfig,
) {
  const { stops, isLight } = resolveCoverPalette(cfg.coverColor, cfg.customCoverHex);
  const foil = resolveFoilColors(cfg.foilStyle, isLight);
  const intensity01 = Math.max(0, Math.min(1, (cfg.textureIntensity ?? 78) / 100));
  const texScale = Math.max(0.6, Math.min(1.8, cfg.textureScale ?? 1));

  // Directional bookbinding board gradient
  const grad = ctx.createLinearGradient(0, 0, W, H);
  grad.addColorStop(0, stops[0]);
  grad.addColorStop(0.5, stops[1]);
  grad.addColorStop(1, stops[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, W, H);

  // Pull-up hide rich amber undertone in flex & center zones
  if (cfg.coverTexture === 'pull-up' && intensity01 > 0.05) {
    const pullGlow = ctx.createRadialGradient(W * 0.46, H * 0.48, 30, W * 0.46, H * 0.48, W * 0.72);
    pullGlow.addColorStop(0, `rgba(178, 102, 48, ${(0.24 * intensity01).toFixed(3)})`);
    pullGlow.addColorStop(0.6, `rgba(130, 68, 28, ${(0.1 * intensity01).toFixed(3)})`);
    pullGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = pullGlow;
    ctx.fillRect(0, 0, W, H);
  }

  // Suede broad directional velvet clouding
  if (cfg.coverTexture === 'suede' && intensity01 > 0.05) {
    const velvetCloud = ctx.createRadialGradient(W * 0.62, H * 0.34, 40, W * 0.56, H * 0.38, W * 0.75);
    velvetCloud.addColorStop(0, isLight ? `rgba(255,250,240,${(0.16 * intensity01).toFixed(3)})` : `rgba(255,236,214,${(0.08 * intensity01).toFixed(3)})`);
    velvetCloud.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = velvetCloud;
    ctx.fillRect(0, 0, W, H);
  }

  // Subtle ambient warm studio sheen across upper-left
  const sheen = ctx.createRadialGradient(
    W * 0.28,
    H * 0.22,
    24,
    W * 0.32,
    H * 0.28,
    W * 0.9,
  );
  sheen.addColorStop(0, isLight ? 'rgba(255,255,255,0.16)' : 'rgba(255,246,232,0.08)');
  sheen.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sheen;
  ctx.fillRect(0, 0, W, H);

  // Seamless procedural bump-mapped material pattern
  const tileCanvas = buildSeamlessTextureTile(cfg.coverTexture, isLight, intensity01);
  if (tileCanvas) {
    const pattern = ctx.createPattern(tileCanvas, 'repeat');
    if (pattern) {
      if (typeof DOMMatrix !== 'undefined' && typeof pattern.setTransform === 'function') {
        pattern.setTransform(new DOMMatrix().scale(texScale, texScale));
      }
      ctx.fillStyle = pattern;
      ctx.fillRect(0, 0, W, H);
    }
  }

  // Macro organic hide creases & perimeter burnish so pattern never looks uniform/flat
  if (
    intensity01 > 0.05 &&
    (cfg.coverTexture === 'leatherette' ||
      cfg.coverTexture === 'pebble-leather' ||
      cfg.coverTexture === 'pull-up')
  ) {
    ctx.save();
    const creaseCount = cfg.coverTexture === 'pull-up' ? 18 : 10;
    for (let i = 0; i < creaseCount; i++) {
      const startX = fractHash(i * 19.7 + 2) * W;
      const startY = fractHash(i * 41.3 + 5) * H;
      const spanX = (fractHash(i * 7.1) - 0.5) * 260;
      const spanY = 90 + fractHash(i * 23.9) * 220;
      ctx.strokeStyle =
        i % 3 === 0 && cfg.coverTexture === 'pull-up'
          ? `rgba(196, 124, 66, ${(0.09 * intensity01).toFixed(3)})`
          : `rgba(8, 3, 1, ${(0.085 * intensity01).toFixed(3)})`;
      ctx.lineWidth = cfg.coverTexture === 'pull-up' ? 2.2 : 1.4;
      ctx.beginPath();
      ctx.moveTo(startX, startY);
      ctx.quadraticCurveTo(
        startX + spanX * 0.4,
        startY + spanY * 0.55,
        startX + spanX,
        startY + spanY,
      );
      ctx.stroke();
    }
    ctx.restore();
  }

  // Edge burnish patina along cover borders
  const edgeVig = ctx.createRadialGradient(W * 0.52, H * 0.5, W * 0.36, W * 0.52, H * 0.5, W * 0.88);
  edgeVig.addColorStop(0, 'rgba(0,0,0,0)');
  edgeVig.addColorStop(1, isLight ? 'rgba(65, 42, 22, 0.12)' : 'rgba(0, 0, 0, 0.28)');
  ctx.fillStyle = edgeVig;
  ctx.fillRect(0, 0, W, H);

  // Subtle bookbinding hinge groove along spine edge (balanced so edge never reads black)
  const spineX = isBack ? W - 40 : 0;
  const spineGrad = ctx.createLinearGradient(spineX, 0, spineX + 40, 0);
  if (isBack) {
    spineGrad.addColorStop(0, 'rgba(0,0,0,0)');
    spineGrad.addColorStop(0.54, isLight ? 'rgba(60,38,18,0.14)' : 'rgba(0,0,0,0.22)');
    spineGrad.addColorStop(0.76, isLight ? 'rgba(255,255,255,0.14)' : 'rgba(255,255,255,0.045)');
    spineGrad.addColorStop(1, isLight ? 'rgba(60,38,18,0.08)' : 'rgba(0,0,0,0.08)');
  } else {
    spineGrad.addColorStop(0, isLight ? 'rgba(60,38,18,0.06)' : 'rgba(0,0,0,0.06)');
    spineGrad.addColorStop(0.32, isLight ? 'rgba(60,38,18,0.14)' : 'rgba(0,0,0,0.22)');
    spineGrad.addColorStop(0.62, isLight ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.04)');
    spineGrad.addColorStop(1, 'rgba(0,0,0,0)');
  }
  ctx.fillStyle = spineGrad;
  ctx.fillRect(spineX, 0, 40, H);

  // Optional waxed linen perimeter saddle stitch
  if (cfg.saddleStitch) {
    const sl = isBack ? 24 : 58;
    const sr = isBack ? W - 58 : W - 24;
    const sy = 26;
    const sw = sr - sl;
    const sh = H - sy * 2;
    ctx.save();
    ctx.strokeStyle = isLight ? 'rgba(60, 42, 24, 0.22)' : 'rgba(0, 0, 0, 0.42)';
    ctx.lineWidth = 3;
    roundRect(ctx, sl, sy, sw, sh, 20);
    ctx.stroke();

    ctx.strokeStyle = isLight ? 'rgba(92, 68, 44, 0.55)' : 'rgba(232, 214, 186, 0.45)';
    ctx.lineWidth = 2.1;
    ctx.lineCap = 'round';
    ctx.setLineDash([9, 8]);
    roundRect(ctx, sl, sy, sw, sh, 20);
    ctx.stroke();
    ctx.restore();
  }

  // Optional debossed border rule / corner frame on front cover
  if (!isBack && cfg.coverFrame !== 'none') {
    const padL = 78;
    const padR = 54;
    const padY = 58;
    const fw = W - padL - padR;
    const fh = H - padY * 2;

    if (foil.highlight) {
      ctx.strokeStyle = foil.highlight;
      ctx.lineWidth = 2;
      roundRect(ctx, padL + 1.5, padY + 1.5, fw, fh, 14);
      ctx.stroke();
    }

    ctx.strokeStyle = foil.rule;
    ctx.lineWidth = 2;
    roundRect(ctx, padL, padY, fw, fh, 14);
    ctx.stroke();

    if (cfg.coverFrame === 'corner-ornaments') {
      const inset = 14;
      ctx.lineWidth = 1.5;
      roundRect(ctx, padL + inset, padY + inset, fw - inset * 2, fh - inset * 2, 8);
      ctx.stroke();

      // Subtle archival brass/foil corner dots
      const corners = [
        [padL + 26, padY + 26],
        [padL + fw - 26, padY + 26],
        [padL + 26, padY + fh - 26],
        [padL + fw - 26, padY + fh - 26],
      ];
      ctx.fillStyle = foil.muted;
      for (const [cx, cy] of corners) {
        ctx.beginPath();
        ctx.arc(cx, cy, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  // Cover typography / foil stamping
  if (!isBack) {
    ctx.textAlign = 'center';
    if (!cfg.showSticker) {
      // Pure minimalist stamped monogram + title when sticker is disabled
      const titleY = H * 0.44;
      if (foil.highlight) {
        ctx.fillStyle = foil.highlight;
        ctx.font = '400 58px "Newsreader", Georgia, serif';
        ctx.fillText(cfg.coverCaption || 'Personal Journal', W * 0.52 + 1.5, titleY + 1.5);
      }
      ctx.fillStyle = foil.primary;
      ctx.font = '400 58px "Newsreader", Georgia, serif';
      ctx.fillText(cfg.coverCaption || 'Personal Journal', W * 0.52, titleY);

      // Subtle hairline divider
      ctx.strokeStyle = foil.rule;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(W * 0.52 - 58, titleY + 34);
      ctx.lineTo(W * 0.52 + 58, titleY + 34);
      ctx.stroke();

      ctx.fillStyle = foil.muted;
      ctx.font = '500 22px "Inter", sans-serif';
      ctx.fillText((cfg.stickerName || 'Rohit').toUpperCase(), W * 0.52, titleY + 78);
    } else {
      if (foil.highlight) {
        ctx.fillStyle = foil.highlight;
        ctx.font = '400 46px "Gochi Hand", cursive';
        ctx.fillText(cfg.coverCaption || 'Personal Journal', W * 0.51 + 1.5, H * 0.72 + 1.5);
      }
      ctx.fillStyle = foil.primary;
      ctx.font = '400 46px "Gochi Hand", cursive';
      ctx.fillText(cfg.coverCaption || 'Personal Journal', W * 0.51, H * 0.72);
    }
    ctx.textAlign = 'left';
  } else {
    ctx.textAlign = 'center';
    if (foil.highlight) {
      ctx.fillStyle = foil.highlight;
      ctx.font = '500 22px "Inter", sans-serif';
      ctx.fillText(cfg.backImprint, W * 0.48 + 1.5, H * 0.88 + 1.5);
    }
    ctx.fillStyle = foil.muted;
    ctx.font = '500 22px "Inter", sans-serif';
    ctx.fillText(cfg.backImprint, W * 0.48, H * 0.88);
    ctx.textAlign = 'left';
  }
}

function drawNameStickerCanvas(
  stickerName = 'Rohit',
  stickerAccent: BookStickerAccent = 'vermilion',
): HTMLCanvasElement {
  const sw = 440;
  const sh = Math.round(440 / 1.3631);
  const [c, ctx] = makeCanvas(sw, sh);
  const accent = BOOK_STICKER_ACCENTS[stickerAccent] ?? BOOK_STICKER_ACCENTS.vermilion;

  // Outer white sticker die-cut border
  roundRect(ctx, 8, 8, sw - 16, sh - 16, 28);
  ctx.fillStyle = '#faf9f5';
  ctx.fill();
  ctx.strokeStyle = '#e7e5e4';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Inner accented header badge
  roundRect(ctx, 22, 22, sw - 44, sh - 44, 18);
  ctx.fillStyle = accent.hex;
  ctx.fill();

  // White name area
  roundRect(ctx, 32, 118, sw - 64, sh - 150, 12);
  ctx.fillStyle = '#fffdf9';
  ctx.fill();

  // Subtle watercolor variation on header
  const rGrad = ctx.createRadialGradient(sw * 0.72, 65, 10, sw * 0.72, 65, 130);
  rGrad.addColorStop(0, 'rgba(255,255,255,0.16)');
  rGrad.addColorStop(1, accent.shadowHex);
  ctx.fillStyle = rGrad;
  roundRect(ctx, 22, 22, sw - 44, 96, 18);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.font = '700 44px "Inter", sans-serif';
  ctx.fillText('HELLO', sw / 2, 74);
  ctx.font = '600 18px "Inter", sans-serif';
  ctx.fillText('my name is', sw / 2, 102);

  // Bigger, bolder, lighter charcoal, eccentrically handwritten marker signature
  ctx.save();
  ctx.translate(sw / 2 - 4, 232);
  ctx.rotate(-0.072);
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '400 112px "Gochi Hand", cursive';
  const charColor = '#434348';
  ctx.fillStyle = charColor;
  ctx.strokeStyle = charColor;
  ctx.lineWidth = 3.2;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const chars = [...stickerName];
  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const tracking = -1.5;
  const totalW = widths.reduce((sum, w) => sum + w, 0) + tracking * Math.max(0, chars.length - 1);
  let cursorX = -totalW / 2;
  const yOffsets = [2, -6, 3, -5, 4, -3, 2, -4];
  const tilts = [-0.07, 0.05, -0.04, 0.08, -0.05, 0.04, -0.06, 0.05];
  const scales = [1.08, 0.98, 1.04, 0.96, 1.05, 1.0, 1.02, 0.98];

  chars.forEach((ch, i) => {
    const cw = widths[i];
    ctx.save();
    ctx.translate(cursorX + cw / 2, yOffsets[i % yOffsets.length]);
    ctx.rotate(tilts[i % tilts.length]);
    ctx.scale(scales[i % scales.length], scales[(i + 1) % scales.length]);
    ctx.strokeText(ch, 0, 0);
    ctx.fillText(ch, 0, 0);
    ctx.restore();
    cursorX += cw + tracking;
  });
  ctx.restore();

  return c;
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Marks a rectangular region with lower alpha so the WebGL gloss shader catches sunlight on stickers */
function markGlossyStickerRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  radius = 16,
) {
  ctx.save();
  roundRect(ctx, x, y, w, h, radius);
  ctx.clip();
  const img = ctx.getImageData(x, y, w, h);
  const d = img.data;
  for (let i = 3; i < d.length; i += 4) {
    if (d[i] > GLOSS_ALPHA) d[i] = GLOSS_ALPHA;
  }
  ctx.putImageData(img, x, y);
  ctx.restore();
}

function drawMountainIllustration(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  ctx.save();
  roundRect(ctx, x, y, w, h, 24);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#e7e5e4';
  ctx.lineWidth = 4;
  ctx.stroke();

  roundRect(ctx, x + 16, y + 16, w - 32, h - 32, 16);
  ctx.clip();

  const sky = ctx.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, '#dbeafe');
  sky.addColorStop(0.55, '#fef3c7');
  sky.addColorStop(1, '#dcfce7');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);

  ctx.fillStyle = 'rgba(251, 191, 36, 0.7)';
  ctx.beginPath();
  ctx.arc(x + w * 0.75, y + h * 0.25, 44, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#94a3b8';
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.72);
  ctx.lineTo(x + w * 0.28, y + h * 0.38);
  ctx.lineTo(x + w * 0.56, y + h * 0.62);
  ctx.lineTo(x + w * 0.82, y + h * 0.34);
  ctx.lineTo(x + w, y + h * 0.58);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#65a30d';
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.78);
  ctx.quadraticCurveTo(x + w * 0.35, y + h * 0.62, x + w * 0.68, y + h * 0.76);
  ctx.quadraticCurveTo(x + w * 0.85, y + h * 0.82, x + w, y + h * 0.72);
  ctx.lineTo(x + w, y + h);
  ctx.lineTo(x, y + h);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = 'rgba(28, 25, 23, 0.65)';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 20, y + h * 0.72);
  ctx.lineTo(x + w * 0.28, y + h * 0.38);
  ctx.lineTo(x + w * 0.56, y + h * 0.62);
  ctx.lineTo(x + w * 0.82, y + h * 0.34);
  ctx.stroke();

  ctx.restore();
  markGlossyStickerRect(ctx, x, y, w, h, 24);
}

function drawBridgeIllustration(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
) {
  ctx.save();
  roundRect(ctx, x, y, w, h, 24);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.strokeStyle = '#e7e5e4';
  ctx.lineWidth = 4;
  ctx.stroke();

  roundRect(ctx, x + 16, y + 16, w - 32, h - 32, 16);
  ctx.clip();

  const sky = ctx.createLinearGradient(x, y, x, y + h);
  sky.addColorStop(0, '#f1f5f9');
  sky.addColorStop(0.65, '#ffe4e6');
  sky.addColorStop(1, '#bae6fd');
  ctx.fillStyle = sky;
  ctx.fillRect(x, y, w, h);

  ctx.fillStyle = '#7dd3fc';
  ctx.fillRect(x, y + h * 0.68, w, h * 0.32);

  ctx.strokeStyle = '#dc2626';
  ctx.lineWidth = 8;
  const t1 = x + w * 0.32;
  const t2 = x + w * 0.74;
  ctx.beginPath();
  ctx.moveTo(t1, y + h * 0.22);
  ctx.lineTo(t1, y + h * 0.74);
  ctx.moveTo(t2, y + h * 0.34);
  ctx.lineTo(t2, y + h * 0.74);
  ctx.stroke();

  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.6);
  ctx.lineTo(x + w, y + h * 0.62);
  ctx.stroke();

  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x, y + h * 0.56);
  ctx.quadraticCurveTo(x + w * 0.16, y + h * 0.48, t1, y + h * 0.22);
  ctx.quadraticCurveTo(x + w * 0.53, y + h * 0.58, t2, y + h * 0.34);
  ctx.quadraticCurveTo(x + w * 0.88, y + h * 0.5, x + w, y + h * 0.58);
  ctx.stroke();

  ctx.restore();
  markGlossyStickerRect(ctx, x, y, w, h, 24);
}

function drawNoteCard(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  lines: string[],
  tiltDeg = -2,
) {
  ctx.save();
  ctx.translate(x + w / 2, y + h / 2);
  ctx.rotate((tiltDeg * Math.PI) / 180);
  ctx.translate(-w / 2, -h / 2);

  ctx.shadowColor = 'rgba(0,0,0,0.12)';
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 8;
  roundRect(ctx, 0, 0, w, h, 14);
  ctx.fillStyle = '#fffef9';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#d6d3d1';
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.fillStyle = '#292524';
  ctx.font = '400 33px "Gochi Hand", cursive';
  lines.forEach((line, idx) => {
    ctx.fillText(line, 34, 68 + idx * 50);
  });
  ctx.restore();
}

function drawGeometricBadge(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  label: string,
  color: string,
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.lineWidth = 4;
  ctx.strokeStyle = color;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(cx, cy, radius - 14, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.globalAlpha = 0.14;
  ctx.fill();
  ctx.globalAlpha = 1;

  ctx.fillStyle = color;
  ctx.font = '700 28px "Inter", sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, cx, cy);
  ctx.restore();
}

function renderTextBlock(
  ctx: CanvasRenderingContext2D,
  x: number,
  startY: number,
  paragraphs: string[],
) {
  ctx.fillStyle = '#44403c';
  ctx.font = '400 37px "Gochi Hand", cursive';
  let y = startY;
  for (const p of paragraphs) {
    if (p === '') {
      y += 30;
      continue;
    }
    ctx.fillText(p, x, y);
    y += 54;
  }
}

export function generatePlaceholderBookAssets(
  options: PlaceholderBookOptions = {},
): GeneratedBookAssets {
  const cfg: BookCustomizationConfig = {
    ...DEFAULT_BOOK_CUSTOMIZATION,
    ...options,
  };
  const email = options.email ?? 'rohitsaidev@gmail.com';
  const githubHref = options.githubHref ?? 'https://github.com';
  const page1Artwork = options.page1Artwork ?? null;
  const page1ArtworkMode: BookPage1ArtworkMode = options.page1ArtworkMode ?? 'painted';

  const stickerCanvas = cfg.showSticker
    ? drawNameStickerCanvas(cfg.stickerName, cfg.stickerAccent)
    : null;
  const stickerDataUrl = stickerCanvas
    ? stickerCanvas.toDataURL('image/png')
    : TRANSPARENT_1X1_PNG;

  // 1. Bare Cover
  const [bareCanvas, bareCtx] = makeCanvas();
  drawCoverBase(bareCtx, false, cfg);
  const coverBare = bareCanvas.toDataURL('image/png');

  // 2. Composited Front Cover (bare + optional sticker baked in)
  const [frontCanvas, frontCtx] = makeCanvas();
  frontCtx.drawImage(bareCanvas, 0, 0);
  if (stickerCanvas) {
    frontCtx.save();
    frontCtx.translate(W * 0.5, H * 0.5);
    frontCtx.rotate((-cfg.stickerRotation * Math.PI) / 180);
    const sw = W * 0.5;
    const sh = sw / 1.3631;
    frontCtx.drawImage(stickerCanvas, -sw / 2, -sh / 2, sw, sh);
    frontCtx.restore();
  }
  const side0 = frontCanvas.toDataURL('image/png');

  // 3. Back Cover
  const [backCanvas, backCtx] = makeCanvas();
  drawCoverBase(backCtx, true, cfg);
  const backCover = backCanvas.toDataURL('image/png');

  // Helper to build an interior page
  const buildPage = (
    side: 'left' | 'right',
    pageNum: number | undefined,
    paint: (ctx: CanvasRenderingContext2D) => void,
    rulingOverride?: BookPageRuling,
  ) => {
    const [c, ctx] = makeCanvas();
    drawPaperBase(ctx, side, pageNum, cfg.paperTone, rulingOverride ?? cfg.pageRuling);
    paint(ctx);
    return c.toDataURL('image/png');
  };

  // Spread 1 (inside front cover + page 1)
  const side1 = buildPage('left', undefined, (ctx) => {
    ctx.strokeStyle = '#d6d3d1';
    ctx.lineWidth = 2;
    roundRect(ctx, 110, 160, W - 220, 320, 16);
    ctx.stroke();
    ctx.fillStyle = '#78716c';
    ctx.font = '500 22px "Inter", sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('EX LIBRIS', W / 2, 235);
    ctx.fillStyle = '#292524';
    ctx.font = '400 50px "Gochi Hand", cursive';
    ctx.fillText(cfg.coverCaption || 'Personal Journal', W / 2, 325);
    ctx.fillStyle = '#78716c';
    ctx.font = '400 32px "Gochi Hand", cursive';
    ctx.fillText(`${cfg.stickerName} · Hyderabad`, W / 2, 396);
    ctx.textAlign = 'left';
  });

  const side2 = buildPage(
    'right',
    1,
    (ctx) => {
      if (page1Artwork && page1Artwork.complete && page1Artwork.naturalWidth > 0) {
        const aspect = page1Artwork.naturalWidth / page1Artwork.naturalHeight;
        if (page1ArtworkMode === 'sticker') {
          ctx.fillStyle = '#1c1917';
          ctx.font = '400 50px "Newsreader", Georgia, serif';
          ctx.fillText('Chapter I', 84, 140);
          ctx.fillStyle = '#78716c';
          ctx.font = '400 22px "Inter", sans-serif';
          ctx.fillText('BEGINNINGS & CURIOSITY', 84, 180);

          const sw = 740;
          const sh = Math.round(sw / aspect);
          const sx = Math.round((W - sw) / 2);
          const sy = 232;
          const pad = 12;
          const cardW = sw + pad * 2;
          const cardH = sh + pad * 2;
          const cardX = sx - pad;
          const cardY = sy - pad;

          ctx.save();
          ctx.translate(cardX + cardW / 2, cardY + cardH / 2);
          ctx.rotate((-2.0 * Math.PI) / 180);
          ctx.translate(-cardW / 2, -cardH / 2);

          ctx.shadowColor = 'rgba(28, 25, 23, 0.16)';
          ctx.shadowBlur = 22;
          ctx.shadowOffsetY = 9;
          roundRect(ctx, 0, 0, cardW, cardH, 20);
          ctx.fillStyle = '#faf9f5';
          ctx.fill();
          ctx.shadowColor = 'transparent';
          ctx.strokeStyle = '#e7e5e4';
          ctx.lineWidth = 3;
          ctx.stroke();

          ctx.save();
          roundRect(ctx, pad, pad, sw, sh, 10);
          ctx.clip();
          ctx.drawImage(page1Artwork, pad, pad, sw, sh);
          ctx.restore();
          ctx.restore();

          markGlossyStickerRect(ctx, Math.max(0, cardX - 16), Math.max(0, cardY - 16), Math.min(W, cardW + 32), Math.min(H, cardH + 32), 20);

          renderTextBlock(ctx, 84, sy + sh + 90, [
            'Every interface begins on paper.',
            'A quick sketch in the margins,',
            'and a question about how it feels.',
          ]);
        } else {
          // V1: Painted directly into the paper grain using multiply + subtle edge feather
          const aw = 824;
          const ah = Math.round(aw / aspect);
          const ax = Math.round((W - aw) / 2);
          const ay = 226;

          const [off, offCtx] = makeCanvas(aw, ah);
          offCtx.drawImage(page1Artwork, 0, 0, aw, ah);
          // Subtle 2% edge feather so outer paper seam melts cleanly while keeping all text sharp
          offCtx.globalCompositeOperation = 'destination-in';
          const maskH = offCtx.createLinearGradient(0, 0, aw, 0);
          maskH.addColorStop(0, 'rgba(0,0,0,0)');
          maskH.addColorStop(0.025, 'rgba(0,0,0,1)');
          maskH.addColorStop(0.975, 'rgba(0,0,0,1)');
          maskH.addColorStop(1, 'rgba(0,0,0,0)');
          offCtx.fillStyle = maskH;
          offCtx.fillRect(0, 0, aw, ah);

          const maskV = offCtx.createLinearGradient(0, 0, 0, ah);
          maskV.addColorStop(0, 'rgba(0,0,0,0)');
          maskV.addColorStop(0.03, 'rgba(0,0,0,1)');
          maskV.addColorStop(0.97, 'rgba(0,0,0,1)');
          maskV.addColorStop(1, 'rgba(0,0,0,0)');
          offCtx.fillStyle = maskV;
          offCtx.fillRect(0, 0, aw, ah);

          ctx.fillStyle = '#1c1917';
          ctx.font = '400 48px "Newsreader", Georgia, serif';
          ctx.fillText('Chapter I', 84, 130);
          ctx.fillStyle = '#78716c';
          ctx.font = '400 21px "Inter", sans-serif';
          ctx.fillText('BEGINNINGS & CURIOSITY', 84, 168);

          ctx.save();
          ctx.globalCompositeOperation = 'multiply';
          ctx.globalAlpha = 1;
          ctx.drawImage(off, ax, ay, aw, ah);
          ctx.restore();

          renderTextBlock(ctx, 84, ay + ah + 84, [
            'Every interface begins on paper.',
            'A quick sketch in the margins,',
            'and a question about how it feels.',
          ]);
        }
        return;
      }

      ctx.fillStyle = '#1c1917';
      ctx.font = '400 54px "Newsreader", Georgia, serif';
      ctx.fillText('Chapter I', 84, 150);
      ctx.fillStyle = '#78716c';
      ctx.font = '400 24px "Inter", sans-serif';
      ctx.fillText('BEGINNINGS & CURIOSITY', 84, 194);

      renderTextBlock(ctx, 84, 300, [
        'Every interface begins on paper.',
        'A quick sketch in the margins,',
        'and a question about how it feels',
        'when your hand reaches for it.',
      ]);

      drawNoteCard(
        ctx,
        100,
        700,
        580,
        230,
        [
          '"Design is how it responds',
          'when you gently tug the',
          'corner of the page."',
        ],
        -1.8,
      );
    },
    page1Artwork && page1ArtworkMode === 'painted' ? 'blank' : undefined,
  );

  // Spread 2 (pages 2-3)
  const side3 = buildPage('left', 2, (ctx) => {
    drawMountainIllustration(ctx, 84, 110, W - 168, 520);
    ctx.fillStyle = '#57534e';
    ctx.font = '400 36px "Gochi Hand", cursive';
    ctx.fillText('Morning Ridge · Sketchbook', 96, 695);
    renderTextBlock(ctx, 84, 785, [
      'Tilting the page catches light',
      'across the illustration sticker.',
    ]);
  });

  const side4 = buildPage('right', 3, (ctx) => {
    renderTextBlock(ctx, 84, 160, [
      '1. Drag any corner to curl.',
      '2. Hold either side to riffle.',
      '3. Arrow keys flip spreads.',
    ]);
    drawBridgeIllustration(ctx, 84, 520, W - 168, 430);
  });

  // Spread 3 (pages 4-5)
  const side5 = buildPage('left', 4, (ctx) => {
    ctx.fillStyle = '#1c1917';
    ctx.font = '400 48px "Newsreader", Georgia, serif';
    ctx.fillText('Interaction Physics', 84, 150);
    renderTextBlock(ctx, 84, 250, [
      '64×32 vertex subdivisions keep',
      'every page bend silky and natural.',
      'Real-time PCF shadows ground',
      'each sheet onto the next.',
    ]);
    drawGeometricBadge(ctx, 220, 760, 96, '64×32', '#2563eb');
    drawGeometricBadge(ctx, 440, 760, 96, 'GLSL', '#ea580c');
    drawGeometricBadge(ctx, 660, 760, 96, '60FPS', '#16a34a');
  });

  const side6 = buildPage('right', 5, (ctx) => {
    drawNoteCard(
      ctx,
      90,
      120,
      620,
      250,
      [
        'Practice Principles:',
        '• Clarity before ornament',
        '• Interruptible, physical motion',
        '• Designing directly in code',
      ],
      1.5,
    );
    renderTextBlock(ctx, 84, 520, [
      'Reduce friction until software',
      'feels quiet, dependable, and',
      'alive under your fingertips.',
    ]);
  });

  // Spread 4 (pages 6-7)
  const side7 = buildPage('left', 6, (ctx) => {
    drawBridgeIllustration(ctx, 84, 110, W - 168, 440);
    renderTextBlock(ctx, 84, 650, [
      'Bay Crossing · Walking Sketch',
      'Quiet spaces and monographs',
      'feed back into screen rhythm.',
    ]);
  });

  const side8 = buildPage('right', 7, (ctx) => {
    ctx.fillStyle = '#1c1917';
    ctx.font = '400 48px "Newsreader", Georgia, serif';
    ctx.fillText('Responsive Modes', 84, 150);
    renderTextBlock(ctx, 84, 260, [
      'Desktop: Two-page spread with',
      'spine shadow and corner peek.',
      'Mobile: Single-page flipbook',
      'so every sketch stays crisp.',
    ]);
  });

  // Spread 5 (pages 8-9 — Interactive Hotspots page!)
  const side9 = buildPage('left', 8, (ctx) => {
    drawMountainIllustration(ctx, 84, 140, W - 168, 480);
    drawNoteCard(
      ctx,
      110,
      680,
      580,
      230,
      [
        'Thanks for flipping through.',
        'Turn the page to try',
        'clickable 3D hotspots →',
      ],
      -1.2,
    );
  });

  const side10 = buildPage('right', 9, (ctx) => {
    ctx.fillStyle = '#1c1917';
    ctx.font = '400 50px "Newsreader", Georgia, serif';
    ctx.fillText('Get in Touch', 84, 160);
    renderTextBlock(ctx, 84, 260, [
      'Mapped in page coordinates',
      'right on the 3D mesh:',
    ]);

    const links = [
      { label: `✉  Copy ${email}`, yNorm: 0.48125, wNorm: 0.72 },
    ];
    for (const item of links) {
      const rx = W * 0.1;
      const ry = H * item.yNorm;
      const rw = W * item.wNorm;
      const rh = H * 0.058;
      roundRect(ctx, rx, ry, rw, rh, 14);
      ctx.fillStyle = '#f5f5f4';
      ctx.fill();
      ctx.strokeStyle = '#d6d3d1';
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.fillStyle = '#1c1917';
      ctx.font = '500 25px "Inter", sans-serif';
      ctx.fillText(item.label, rx + 24, ry + 41);
    }
  });

  const sidesSpread = [
    side0,
    side1,
    side2,
    side3,
    side4,
    side5,
    side6,
    side7,
    side8,
    side9,
    side10,
    backCover,
  ];
  const sidesSingle = [
    side0,
    side1,
    side2,
    side3,
    side4,
    side5,
    side6,
    side7,
    side8,
    side9,
    side10,
  ];

  const hotspots: BookHotspot[] = [
    { side: 10, x: 0.1, y: 0.48125, width: 0.72, height: 0.058, action: 'copy-email', label: 'Copy email' },
  ];

  return {
    pageWidth: LOGICAL_W,
    pageHeight: LOGICAL_H,
    glossAlpha: GLOSS_ALPHA,
    coverBare,
    coverSticker: {
      src: stickerDataUrl,
      x: 0.5,
      y: 0.5,
      width: cfg.showSticker ? 0.5 : 0.001,
      aspect: 1.3631436314363143,
      rotation: cfg.stickerRotation,
    },
    sidesSpread,
    sidesSingle,
    backCover,
    hotspots,
  };
}
