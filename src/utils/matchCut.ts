export interface MatchCutFrame {
  id: string;
  label: string;
  src: string;
  naturalWidth: number;
  naturalHeight: number;
  bgTone: string;
  enabled: boolean;
  x: number; // % of cover base width from image center (-100 .. 100)
  y: number; // % of cover base height from image center (-100 .. 100)
  scale: number; // multiplier >= 0.4, pivoted at crop center
  rotate: number; // degrees (-45 .. 45), pivoted at crop center
}

export type AspectPreset = '4:5' | '1:1' | '16:9';

export function getAspectRatioValue(aspect: AspectPreset): number {
  if (aspect === '4:5') return 4 / 5;
  if (aspect === '16:9') return 16 / 9;
  return 1;
}

/**
 * Computes the base "cover" dimensions (in any unit where stageW/stageH share the
 * same scale) so that scale = 1 covers 100% of the stage without letterboxing.
 */
export function computeCoverSize(
  natW: number,
  natH: number,
  stageW: number,
  stageH: number,
): { baseW: number; baseH: number } {
  const safeW = Math.max(1, natW);
  const safeH = Math.max(1, natH);
  const imgAspect = safeW / safeH;
  const stageAspect = stageW / Math.max(1, stageH);
  if (imgAspect > stageAspect) {
    return { baseW: stageH * imgAspect, baseH: stageH };
  }
  return { baseW: stageW, baseH: stageW / imgAspect };
}

/**
 * Converts a screen-space pointer drag (dx, dy in px) into image-space delta
 * percentages (dPctX, dPctY) accounting for stage rotation and zoom so dragging
 * tracks the cursor 1:1 at every scale and angle.
 */
export function pointerDeltaToFrameOffset(
  dx: number,
  dy: number,
  baseW: number,
  baseH: number,
  scale: number,
  rotateDeg: number,
): { dxPct: number; dyPct: number } {
  const safeScale = Math.max(0.2, scale);
  const rad = (-rotateDeg * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const localDx = (dx * cos - dy * sin) / safeScale;
  const localDy = (dx * sin + dy * cos) / safeScale;
  return {
    dxPct: (localDx / Math.max(1, baseW)) * 100,
    dyPct: (localDy / Math.max(1, baseH)) * 100,
  };
}

/**
 * Checks whether any corner of the crop box falls outside the transformed
 * image bounds (e.g. if panned too far or zoomed out below cover), returning
 * both a boolean flag and safe clamped (x, y, scale) when rotated = 0.
 */
export function checkFrameEdgeCoverage(
  frame: Pick<MatchCutFrame, 'naturalWidth' | 'naturalHeight' | 'x' | 'y' | 'scale' | 'rotate'>,
  aspect: AspectPreset,
): {
  isExposed: boolean;
  safeScale: number;
  clampedX: number;
  clampedY: number;
} {
  const stageW = 100;
  const stageH = 100 / getAspectRatioValue(aspect);
  const { baseW, baseH } = computeCoverSize(
    frame.naturalWidth,
    frame.naturalHeight,
    stageW,
    stageH,
  );

  // Inverse-transform the 4 crop corners back into the axis-aligned image rectangle.
  const rad = (-frame.rotate * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const halfImgW = (baseW / 2) * frame.scale;
  const halfImgH = (baseH / 2) * frame.scale;
  const offsetX = (frame.x / 100) * baseW * frame.scale;
  const offsetY = (frame.y / 100) * baseH * frame.scale;

  const corners = [
    [-stageW / 2, -stageH / 2],
    [stageW / 2, -stageH / 2],
    [-stageW / 2, stageH / 2],
    [stageW / 2, stageH / 2],
  ];

  let isExposed = false;
  for (const [cx, cy] of corners) {
    const rx = cx * cos - cy * sin;
    const ry = cx * sin + cy * cos;
    if (
      Math.abs(rx - offsetX) > halfImgW + 0.25 ||
      Math.abs(ry - offsetY) > halfImgH + 0.25
    ) {
      isExposed = true;
      break;
    }
  }

  // Compute minimum scale that preserves the user's panned (x, y) target inside bounds.
  // Only clamp x/y inward if the center itself sits past ±46% (too close to photo edge).
  const clampedX = Number(Math.max(-46, Math.min(46, frame.x)).toFixed(1));
  const clampedY = Number(Math.max(-46, Math.min(46, frame.y)).toFixed(1));

  let reqScale = Math.max(1, frame.scale);
  for (const [cx, cy] of corners) {
    const rx = cx * cos - cy * sin;
    const ry = cx * sin + cy * cos;
    const roomRight = (0.5 - clampedX / 100) * baseW;
    const roomLeft = (0.5 + clampedX / 100) * baseW;
    if (rx > 0 && roomLeft > 0) reqScale = Math.max(reqScale, rx / roomLeft);
    if (rx < 0 && roomRight > 0) reqScale = Math.max(reqScale, -rx / roomRight);

    const roomBottom = (0.5 - clampedY / 100) * baseH;
    const roomTop = (0.5 + clampedY / 100) * baseH;
    if (ry > 0 && roomTop > 0) reqScale = Math.max(reqScale, ry / roomTop);
    if (ry < 0 && roomBottom > 0) reqScale = Math.max(reqScale, -ry / roomBottom);
  }

  return {
    isExposed,
    safeScale: Number(Math.min(4.5, reqScale).toFixed(2)),
    clampedX,
    clampedY,
  };
}

export const DEFAULT_MATCH_CUT_FRAMES: readonly MatchCutFrame[] = [
  {
    id: 'construction-grid',
    label: 'Construction Grid',
    src: '/src/assets/images/stallsync-logo-grid.png',
    naturalWidth: 2048,
    naturalHeight: 2048,
    bgTone: '#f5f6f4',
    enabled: true,
    x: 0,
    y: 0,
    scale: 1.25,
    rotate: 0,
  },
  {
    id: 'app-icon',
    label: 'iOS App Icon',
    src: '/src/assets/images/stallsync-app-icon-01.png',
    naturalWidth: 2048,
    naturalHeight: 2048,
    bgTone: '#efeeea',
    enabled: true,
    x: 0,
    y: 1.5,
    scale: 1.2,
    rotate: 0,
  },
  {
    id: 'brass-clasp',
    label: 'Brushed Brass Clasp',
    src: '/src/assets/images/stallsync-cap-merch.jpg',
    naturalWidth: 2192,
    naturalHeight: 1752,
    bgTone: '#162b21',
    enabled: true,
    x: 2,
    y: 2,
    scale: 1.45,
    rotate: 0,
  },
  {
    id: 'vertical-lockup',
    label: 'Vertical Lockup',
    src: '/src/assets/images/stallsync-logo-bento-vertical.jpg',
    naturalWidth: 1000,
    naturalHeight: 1000,
    bgTone: '#0F3D2E',
    enabled: true,
    x: 0,
    y: 11,
    scale: 1.45,
    rotate: 0,
  },
  {
    id: 'cap-crowns',
    label: 'Embroidered Caps',
    src: '/src/assets/images/stallsync-cap-merch-2.jpg',
    naturalWidth: 1903,
    naturalHeight: 2048,
    bgTone: '#162b21',
    enabled: true,
    x: 1,
    y: 2,
    scale: 1.5,
    rotate: 0,
  },
  {
    id: 'light-lockup',
    label: 'Light Cream Lockup',
    src: '/src/assets/images/stallsync-logo-bento-alt-v2.jpg',
    naturalWidth: 2000,
    naturalHeight: 1200,
    bgTone: '#f6f2e7',
    enabled: true,
    x: 21,
    y: 0,
    scale: 1.9,
    rotate: 0,
  },
  {
    id: 'cap-worn',
    label: 'Cap Worn on Site',
    src: '/src/assets/images/stallsync-cap-in-use.jpg',
    naturalWidth: 1817,
    naturalHeight: 2123,
    bgTone: '#25332a',
    enabled: true,
    x: -17,
    y: 12,
    scale: 1.85,
    rotate: 0,
  },
  {
    id: 'dark-lockup',
    label: 'Dark Green Lockup',
    src: '/src/assets/images/stallsync-logo-bento-primary.jpg',
    naturalWidth: 2000,
    naturalHeight: 1200,
    bgTone: '#0F3D2E',
    enabled: true,
    x: 21,
    y: 0,
    scale: 1.9,
    rotate: 0,
  },
  {
    id: 'iphone-dock',
    label: 'iPhone Dock Icon',
    src: '/src/assets/images/stallsync-iphone-app-icon-mockup.jpg',
    naturalWidth: 2177,
    naturalHeight: 1752,
    bgTone: '#1b1d1b',
    enabled: true,
    x: 13,
    y: -27,
    scale: 2.2,
    rotate: 0,
  },
  {
    id: 'visiting-cards',
    label: 'Visiting Cards',
    src: '/src/assets/images/stallsync-business-card-2.jpg',
    naturalWidth: 1958,
    naturalHeight: 1481,
    bgTone: '#cbbba3',
    enabled: true,
    x: 14,
    y: 6,
    scale: 2.05,
    rotate: 12,
  },
  {
    id: 'canvas-tote',
    label: 'Canvas Market Tote',
    src: '/src/assets/images/stallsync-totebag-mockup.jpg',
    naturalWidth: 1627,
    naturalHeight: 2240,
    bgTone: '#25332a',
    enabled: true,
    x: -18,
    y: -22,
    scale: 2.05,
    rotate: 0,
  },
];
