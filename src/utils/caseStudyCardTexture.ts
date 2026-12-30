import type { CaseStudyProject } from '../data/projects';

export type CardTextureAspect = 'widescreen' | 'landscape' | 'square' | 'portrait';
export type CardTextureLayout = 'editorial-split' | 'bottom-anchor';

export interface CardMetric {
  value: string;
  label: string;
}

/** Concise, scalable impact metrics rendered bottom-left above category pills on Featured Work cards */
export const PROJECT_CARD_METRICS: Record<string, readonly CardMetric[]> = {
  stallsync: [
    { value: '62%', label: 'Faster setup' },
    { value: '3.4×', label: 'Repeat bookings' },
  ],
  'stallsync-brand': [
    { value: '140+', label: 'Touchpoints' },
    { value: '6', label: 'Festivals' },
  ],
  'music-discovery-pwa': [
    { value: '4.2×', label: 'Tracks / session' },
    { value: '<1.2s', label: 'First play' },
  ],
  'curse-of-the-mudradhaar': [
    { value: '94%', label: 'Accuracy' },
    { value: '0', label: 'Tutorials' },
  ],
  'precognition-labs': [
    { value: '48%', label: 'Faster triage' },
    { value: '31%', label: 'Fewer alerts' },
  ],
  hubapps: [
    { value: '42', label: 'Components' },
    { value: '2.1×', label: 'Dev velocity' },
  ],
  mycroharvest: [
    { value: '5.6×', label: 'Task speed' },
    { value: '18%', label: 'Yield gain' },
  ],
  'kanso-roastery': [
    { value: '12+', label: 'Origin SKUs' },
    { value: '41%', label: 'Shelf recall' },
  ],
};

// Match FlexCarousel's exact FIT_ASPECT ratios (plus 16:9 widescreen for natural full-size homepage cards)
// so cardFragment performs zero unexpected aspect-ratio cropping.
const DIMENSIONS: Record<CardTextureAspect, { width: number; height: number }> = {
  widescreen: { width: 1920, height: 1200 },
  landscape: { width: 1440, height: 1080 },
  square: { width: 1200, height: 1200 },
  portrait: { width: 1020, height: 1360 },
};

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function truncateToMaxWidth(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let trimmed = text;
  while (trimmed.length > 3 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1);
  }
  return `${trimmed}…`;
}

/**
 * Exact balanced line wrapper (equivalent to CSS `text-wrap: balance` on Canvas).
 * Finds the minimum number of lines needed (up to `maxLines`) and solves for
 * word-break positions that equalize rendered pixel line widths, eliminating
 * uneven ragged edges and dangling short final lines.
 */
function wrapBalancedTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  if (ctx.measureText(words.join(' ')).width <= maxWidth || maxLines <= 1) {
    return [truncateToMaxWidth(ctx, words.join(' '), maxWidth)];
  }

  // Greedy pass first to determine the minimum feasible line count
  const greedyLines: string[] = [];
  let current = '';
  let overflowed = false;
  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
    } else {
      if (current) greedyLines.push(current);
      current = word;
      if (greedyLines.length === maxLines) {
        overflowed = true;
        break;
      }
    }
  }
  if (!overflowed && current) {
    if (greedyLines.length < maxLines) {
      greedyLines.push(current);
    } else {
      overflowed = true;
    }
  }

  // If text overflows maxLines even greedily, gracefully clamp the last greedy line
  if (overflowed || greedyLines.length > maxLines) {
    const clamped = greedyLines.slice(0, maxLines);
    clamped[maxLines - 1] = truncateToMaxWidth(ctx, clamped[maxLines - 1], maxWidth);
    return clamped;
  }

  const targetLines = greedyLines.length;
  if (targetLines <= 1) return greedyLines;

  // Precompute pixel widths for every contiguous word span [i, j)
  const n = words.length;
  const spanWidth = (i: number, j: number): number =>
    ctx.measureText(words.slice(i, j).join(' ')).width;

  // Fast exact solver for 2 lines (all homepage case study bylines)
  if (targetLines === 2) {
    let bestSplit = -1;
    let bestScore = Infinity;

    for (let split = 1; split < n; split += 1) {
      const w1 = spanWidth(0, split);
      const w2 = spanWidth(split, n);
      if (w1 > maxWidth || w2 > maxWidth) continue;

      const diff = Math.abs(w1 - w2);
      // Slight editorial preference against top-short / bottom-heavy inverted pyramid
      const bottomHeavyPenalty = w2 > w1 + 24 ? (w2 - w1 - 24) * 0.45 : 0;
      // Strongly avoid single-word orphan lines
      const orphanPenalty = split === 1 || n - split === 1 ? 600 : 0;
      const score = diff + bottomHeavyPenalty + orphanPenalty;

      if (score < bestScore) {
        bestScore = score;
        bestSplit = split;
      }
    }

    if (bestSplit !== -1) {
      return [words.slice(0, bestSplit).join(' '), words.slice(bestSplit).join(' ')];
    }
    return greedyLines;
  }

  // General exact search for 3–4 lines (minimizes width variance & rag spread)
  const fullWidth = spanWidth(0, n);
  const idealWidth = fullWidth / targetLines;
  const best: { splits: number[] | null; cost: number } = {
    splits: null,
    cost: Infinity,
  };

  const search = (
    lineIdx: number,
    startWord: number,
    chosenSplits: number[],
    widths: number[],
  ) => {
    if (lineIdx === targetLines - 1) {
      const lastW = spanWidth(startWord, n);
      if (lastW > maxWidth) return;
      const allW = [...widths, lastW];
      const maxW = Math.max(...allW);
      const minW = Math.min(...allW);
      const ragSpread = maxW - minW;
      const variance = allW.reduce((acc, w) => acc + (w - idealWidth) ** 2, 0);
      const orphanPenalty = n - startWord === 1 ? 400000 : 0;
      const cost = variance + ragSpread * ragSpread * 1.4 + orphanPenalty;
      if (cost < best.cost) {
        best.cost = cost;
        best.splits = [...chosenSplits, n];
      }
      return;
    }

    const remainingLines = targetLines - 1 - lineIdx;
    for (let endWord = startWord + 1; endWord <= n - remainingLines; endWord += 1) {
      const w = spanWidth(startWord, endWord);
      if (w > maxWidth) break;
      search(lineIdx + 1, endWord, [...chosenSplits, endWord], [...widths, w]);
    }
  };

  search(0, 0, [], []);

  if (!best.splits) return greedyLines;
  const result: string[] = [];
  let prev = 0;
  for (const end of best.splits) {
    result.push(words.slice(prev, end).join(' '));
    prev = end;
  }
  return result;
}

/**
 * Balanced line wrapper with a first-line left indent (for the inline opening quote glyph).
 * Balances the visual right edge (`indent + w0` vs `w1..wk`) across all lines so
 * testimonial quotes sit cleanly inside the glass card without dangling orphan words.
 */
function wrapBalancedTextLinesWithIndent(
  ctx: CanvasRenderingContext2D,
  text: string,
  firstLineMaxWidth: number,
  maxWidth: number,
  maxLines: number,
): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  if (words.length === 0) return [];
  const indentWidth = maxWidth - firstLineMaxWidth;

  // Greedy pass to find minimum feasible line count
  const greedyLines: string[] = [];
  let current = '';
  let overflowed = false;
  for (const word of words) {
    const limit = greedyLines.length === 0 ? firstLineMaxWidth : maxWidth;
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= limit) {
      current = candidate;
    } else {
      if (current) greedyLines.push(current);
      current = word;
      if (greedyLines.length === maxLines) {
        overflowed = true;
        break;
      }
    }
  }
  if (!overflowed && current) {
    if (greedyLines.length < maxLines) {
      greedyLines.push(current);
    } else {
      overflowed = true;
    }
  }

  if (overflowed || greedyLines.length > maxLines) {
    const clamped = greedyLines.slice(0, maxLines);
    const lastLimit = maxLines === 1 ? firstLineMaxWidth : maxWidth;
    clamped[maxLines - 1] = truncateToMaxWidth(ctx, clamped[maxLines - 1], lastLimit);
    return clamped;
  }

  const targetLines = greedyLines.length;
  if (targetLines <= 1) return greedyLines;

  const n = words.length;
  const spanWidth = (i: number, j: number): number =>
    ctx.measureText(words.slice(i, j).join(' ')).width;
  const idealRightEdge = (spanWidth(0, n) + indentWidth) / targetLines;

  const best: { splits: number[] | null; cost: number } = {
    splits: null,
    cost: Infinity,
  };

  const search = (
    lineIdx: number,
    startWord: number,
    chosenSplits: number[],
    rightEdges: number[],
  ) => {
    const limit = lineIdx === 0 ? firstLineMaxWidth : maxWidth;
    const offset = lineIdx === 0 ? indentWidth : 0;

    if (lineIdx === targetLines - 1) {
      const w = spanWidth(startWord, n);
      if (w > limit) return;
      const allEdges = [...rightEdges, w + offset];
      const maxEdge = Math.max(...allEdges);
      const minEdge = Math.min(...allEdges);
      const ragSpread = maxEdge - minEdge;
      const variance = allEdges.reduce((acc, e) => acc + (e - idealRightEdge) ** 2, 0);
      const orphanPenalty = n - startWord === 1 ? 500000 : 0;
      const cost = variance + ragSpread * ragSpread * 1.25 + orphanPenalty;
      if (cost < best.cost) {
        best.cost = cost;
        best.splits = [...chosenSplits, n];
      }
      return;
    }

    const remainingLines = targetLines - 1 - lineIdx;
    for (let endWord = startWord + 1; endWord <= n - remainingLines; endWord += 1) {
      const w = spanWidth(startWord, endWord);
      if (w > limit) break;
      search(lineIdx + 1, endWord, [...chosenSplits, endWord], [...rightEdges, w + offset]);
    }
  };

  search(0, 0, [], []);

  if (!best.splits) return greedyLines;
  const result: string[] = [];
  let prev = 0;
  for (const end of best.splits) {
    result.push(words.slice(prev, end).join(' '));
    prev = end;
  }
  return result;
}

/**
 * Draws a sculpted, refined double-quote vector icon aligned directly inline
 * in front of line 1 of the testimonial text.
 */
function drawInlineQuoteIcon(
  ctx: CanvasRenderingContext2D,
  x: number,
  yTop: number,
  height: number,
  color: string,
): number {
  const s = height / 20;
  ctx.save();
  ctx.translate(x, yTop);
  ctx.scale(s, s);
  ctx.fillStyle = color;

  // Left opening comma-quote glyph
  ctx.beginPath();
  ctx.moveTo(0, 12.2);
  ctx.bezierCurveTo(0, 5.8, 3.6, 1.4, 9.8, 0);
  ctx.lineTo(10.8, 2.5);
  ctx.bezierCurveTo(6.9, 3.8, 5.1, 6.2, 4.9, 9.2);
  ctx.lineTo(8.2, 9.2);
  ctx.bezierCurveTo(10.1, 9.2, 11.4, 10.6, 11.4, 12.6);
  ctx.lineTo(11.4, 16.4);
  ctx.bezierCurveTo(11.4, 18.4, 10.0, 19.8, 8.0, 19.8);
  ctx.lineTo(3.4, 19.8);
  ctx.bezierCurveTo(1.2, 19.8, 0, 18.1, 0, 15.6);
  ctx.closePath();
  ctx.fill();

  // Right opening comma-quote glyph
  ctx.beginPath();
  ctx.moveTo(14.8, 12.2);
  ctx.bezierCurveTo(14.8, 5.8, 18.4, 1.4, 24.6, 0);
  ctx.lineTo(25.6, 2.5);
  ctx.bezierCurveTo(21.7, 3.8, 19.9, 6.2, 19.7, 9.2);
  ctx.lineTo(23.0, 9.2);
  ctx.bezierCurveTo(24.9, 9.2, 26.2, 10.6, 26.2, 12.6);
  ctx.lineTo(26.2, 16.4);
  ctx.bezierCurveTo(26.2, 18.4, 24.8, 19.8, 22.8, 19.8);
  ctx.lineTo(18.2, 19.8);
  ctx.bezierCurveTo(16.0, 19.8, 14.8, 18.1, 14.8, 15.6);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
  return Math.round(26.2 * s);
}

function measureTrackedWidth(
  ctx: CanvasRenderingContext2D,
  text: string,
  trackingPx: number,
): number {
  if (!trackingPx || text.length <= 1) {
    return ctx.measureText(text).width;
  }
  return ctx.measureText(text).width + trackingPx * (text.length - 1);
}

function drawTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  trackingPx: number,
) {
  if (!trackingPx || text.length <= 1) {
    ctx.fillText(text, x, y);
    return;
  }
  let cursorX = x;
  for (let i = 0; i < text.length; i += 1) {
    const ch = text[i];
    ctx.fillText(ch, cursorX, y);
    cursorX += ctx.measureText(ch).width + trackingPx;
  }
}

function wrapTrackedTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines: number,
  trackingPx = 0,
): string[] {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (measureTrackedWidth(ctx, candidate, trackingPx) <= maxWidth) {
      current = candidate;
    } else {
      if (current) lines.push(current);
      current = word;
      if (lines.length === maxLines) break;
    }
  }
  if (current && lines.length < maxLines) {
    lines.push(current);
  }
  if (lines.length === maxLines) {
    const last = lines[maxLines - 1];
    if (measureTrackedWidth(ctx, last, trackingPx) > maxWidth) {
      let trimmed = last;
      while (
        trimmed.length > 3 &&
        measureTrackedWidth(ctx, `${trimmed}…`, trackingPx) > maxWidth
      ) {
        trimmed = trimmed.slice(0, -1);
      }
      lines[maxLines - 1] = `${trimmed}…`;
    }
  }
  return lines;
}

function normalizeChipLabel(item: string): string {
  const upper = item.trim().toUpperCase();
  if (upper === 'WEBSITE' || upper === 'WEB DESIGN') return 'WEB';
  if (upper === 'BRANDING' || upper === 'BRAND IDENTITY') return 'BRAND';
  return upper;
}

function resolveCardChipLabels(project: CaseStudyProject, isWidescreen: boolean): string[] {
  const categories = project.cardCategories ?? [];
  const industry = project.cardIndustry ?? project.industry;
  const raw =
    categories.length > 0
      ? [...categories, industry]
      : [project.tags[0], industry].filter(Boolean);
  const deduped: string[] = [];
  for (const item of raw) {
    const upper = normalizeChipLabel(item);
    if (upper && !deduped.includes(upper)) {
      deduped.push(upper);
    }
  }
  return isWidescreen ? deduped.slice(0, 3) : deduped.slice(0, 2);
}

export interface CardTextureOptions {
  /**
   * Mirrors FlexCarousel's 1.08x shader parallax crop directly onto the output
   * canvas so non-zooming card renderers (such as Liquid Lens v2) display the
   * exact same internal framing, typography scale, and edge margins as v1.
   */
  trimParallaxBleed?: boolean;
  /**
   * Card layout architecture:
   * - 'editorial-split': Heading + Byline anchored top-left, Categories bottom-left,
   *   Testimonial bottom-right (lets central photography breathe uninterrupted).
   * - 'bottom-anchor': Heading + Byline + Categories stacked bottom-left,
   *   Testimonial bottom-right.
   */
  layout?: CardTextureLayout;
  /**
   * Controls the midpoint opacity (0–0.85) of the smoked-glass testimonial box
   * background on widescreen cards. Defaults to 0.27.
   */
  testimonialOpacity?: number;
}

/**
 * Renders an ultra-legible, high-DPI Case Study Card texture calibrated specifically
 * for FlexCarousel and Liquid Lens with Apple editorial hierarchy:
 * - Sculptural Regular-weight display heading with descender-safe vertical air above byline
 * - Crisp white-outlined tracked uppercase category + industry chips
 * - Low-contrast smoked-glass testimonial card (whisper border, no divider, inline quote,
 *   Regular body weight, and photorealistic circular portrait avatar).
 */
export async function renderCaseStudyCardTexture(
  project: CaseStudyProject,
  aspect: CardTextureAspect = 'landscape',
  options?: CardTextureOptions,
): Promise<string> {
  const { width, height } = DIMENSIONS[aspect];
  const layout: CardTextureLayout = options?.layout ?? 'bottom-anchor';
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return project.coverImage;

  ctx.fillStyle = '#121214';
  ctx.fillRect(0, 0, width, height);

  if (options?.trimParallaxBleed) {
    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.scale(1.08, 1.08);
    ctx.translate(-width / 2, -height / 2);
  }

  // Load cover image + testimonial portrait avatar in parallel for crisp zero-delay bake
  const avatarSrc = project.cardTestimonial?.avatarSrc;
  const [coverImg, avatarImg] = await Promise.all([
    loadImage(project.coverImage).catch(() => null),
    avatarSrc ? loadImage(avatarSrc).catch(() => null) : Promise.resolve(null),
  ]);

  // 1. Cover artwork (object-cover crop) — remember exact rect so the frosted testimonial box can sample real backdrop blur
  let coverDrawRect: { x: number; y: number; w: number; h: number } | null = null;
  if (coverImg) {
    // For StallSync hero photography, the tagline occupies the left awning and gets
    // cropped unevenly on card ratios; frame cleanly on the sunlit artisan portrait half.
    const isStallSync = project.slug.startsWith('stallsync');
    const sx = isStallSync ? Math.round(coverImg.naturalWidth * 0.43) : 0;
    const sw = isStallSync
      ? coverImg.naturalWidth - sx
      : coverImg.naturalWidth;
    const sh = coverImg.naturalHeight;

    const imgRatio = sw / Math.max(sh, 1);
    const boxRatio = width / height;
    let drawW = width;
    let drawH = height;
    let drawX = 0;
    let drawY = 0;

    if (imgRatio > boxRatio) {
      drawH = height;
      drawW = height * imgRatio;
      drawX = (width - drawW) / 2;
    } else {
      drawW = width;
      drawH = width / imgRatio;
      drawY = (height - drawH) / (isStallSync ? 3.2 : 2);
    }
    coverDrawRect = { x: drawX, y: drawY, w: drawW, h: drawH };
    ctx.drawImage(coverImg, sx, 0, sw, sh, drawX, drawY, drawW, drawH);
  }

  const isWidescreen = aspect === 'widescreen';
  const isEditorialSplit = isWidescreen && layout === 'editorial-split';

  // 2. Calibrated atmospheric gradient scrims tailored to layout geometry
  if (isEditorialSplit) {
    // Single unclipped full-height gradient (top readability + transparent midpoint + bottom anchor readability)
    // Eliminates all intermediate fillRect clip seams / horizontal lines across photographs.
    const fullVerticalScrim = ctx.createLinearGradient(0, 0, 0, height);
    fullVerticalScrim.addColorStop(0.0, 'rgba(9, 9, 11, 0.66)');
    fullVerticalScrim.addColorStop(0.14, 'rgba(9, 9, 11, 0.44)');
    fullVerticalScrim.addColorStop(0.28, 'rgba(9, 9, 11, 0.18)');
    fullVerticalScrim.addColorStop(0.40, 'rgba(9, 9, 11, 0.04)');
    fullVerticalScrim.addColorStop(0.48, 'rgba(9, 9, 11, 0)');
    fullVerticalScrim.addColorStop(0.58, 'rgba(9, 9, 11, 0)');
    fullVerticalScrim.addColorStop(0.70, 'rgba(9, 9, 11, 0.06)');
    fullVerticalScrim.addColorStop(0.82, 'rgba(9, 9, 11, 0.24)');
    fullVerticalScrim.addColorStop(0.92, 'rgba(9, 9, 11, 0.52)');
    fullVerticalScrim.addColorStop(1.0, 'rgba(9, 9, 11, 0.72)');
    ctx.fillStyle = fullVerticalScrim;
    ctx.fillRect(0, 0, width, height);

    // Unclipped full-canvas soft top-left radial lift behind heading & summary (reaches 0 cleanly inside bounds)
    const topLeftHalo = ctx.createRadialGradient(
      width * 0.16,
      height * 0.14,
      0,
      width * 0.22,
      height * 0.16,
      width * 0.48,
    );
    topLeftHalo.addColorStop(0.0, 'rgba(8, 8, 10, 0.24)');
    topLeftHalo.addColorStop(0.45, 'rgba(8, 8, 10, 0.09)');
    topLeftHalo.addColorStop(0.8, 'rgba(8, 8, 10, 0.015)');
    topLeftHalo.addColorStop(1.0, 'rgba(8, 8, 10, 0)');
    ctx.fillStyle = topLeftHalo;
    ctx.fillRect(0, 0, width, height);
  } else {
    // Seamless 10-stop eased cubic bottom-to-top fade across the full canvas (zero Mach-band contour lines on bright/white visuals)
    const bottomScrim = ctx.createLinearGradient(0, 0, 0, height);
    bottomScrim.addColorStop(0.0, 'rgba(10, 10, 12, 0)');
    bottomScrim.addColorStop(0.28, 'rgba(10, 10, 12, 0)');
    bottomScrim.addColorStop(0.40, 'rgba(10, 10, 12, 0.012)');
    bottomScrim.addColorStop(0.50, 'rgba(10, 10, 12, 0.036)');
    bottomScrim.addColorStop(0.60, 'rgba(10, 10, 12, 0.082)');
    bottomScrim.addColorStop(0.70, 'rgba(10, 10, 12, 0.155)');
    bottomScrim.addColorStop(0.80, 'rgba(10, 10, 12, 0.26)');
    bottomScrim.addColorStop(0.89, 'rgba(10, 10, 12, 0.39)');
    bottomScrim.addColorStop(0.95, 'rgba(10, 10, 12, 0.50)');
    bottomScrim.addColorStop(1.0, 'rgba(10, 10, 12, 0.58)');
    ctx.fillStyle = bottomScrim;
    ctx.fillRect(0, 0, width, height);

    // Unclipped full-canvas soft bottom-left radial feather behind typography (smooth cosine falloff to pure 0)
    const textCornerFeather = ctx.createRadialGradient(
      width * 0.14,
      height * 0.94,
      0,
      width * 0.18,
      height * 0.90,
      width * 0.58,
    );
    textCornerFeather.addColorStop(0.0, 'rgba(10, 10, 12, 0.18)');
    textCornerFeather.addColorStop(0.32, 'rgba(10, 10, 12, 0.11)');
    textCornerFeather.addColorStop(0.62, 'rgba(10, 10, 12, 0.04)');
    textCornerFeather.addColorStop(0.85, 'rgba(10, 10, 12, 0.008)');
    textCornerFeather.addColorStop(1.0, 'rgba(10, 10, 12, 0)');
    ctx.fillStyle = textCornerFeather;
    ctx.fillRect(0, 0, width, height);
  }

  // Generous safe insets & airy internal padding so 1.08x parallax bleed never crowds content
  const safeX = Math.round(width * (isWidescreen ? 0.088 : 0.098));
  const safeTop = Math.round(height * (isWidescreen ? 0.105 : 0.10));
  const safeBottom = Math.round(height * 0.10);

  const quoteCardW = isWidescreen ? 720 : 0;
  const columnGap = isWidescreen ? 60 : 0;
  const bottomLeftMaxW = isWidescreen
    ? width - safeX * 2 - quoteCardW - columnGap
    : width - safeX * 2;
  const topLeftMaxW = isEditorialSplit
    ? Math.round((width - safeX * 2) * 0.68)
    : bottomLeftMaxW;

  // Shared white-outlined uppercase category + industry chip helper (returns actual row width for scalable alignment)
  const drawCategoryChips = (yTop: number, maxW: number) => {
    const chipLabels = resolveCardChipLabels(project, isWidescreen);
    const chipFontSize = isWidescreen ? 22 : 20;
    const chipTracking = isWidescreen ? 1.85 : 1.5;
    ctx.font = `500 ${chipFontSize}px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", sans-serif`;
    const chipHeight = isWidescreen ? 54 : 46;
    const chipPadX = isWidescreen ? 28 : 20;
    const chipGap = isWidescreen ? 14 : 11;
    let chipX = safeX;
    const maxRight = safeX + maxW;

    for (const label of chipLabels) {
      const textW = measureTrackedWidth(ctx, label, chipTracking);
      const chipW = textW + chipPadX * 2;
      if (chipX + chipW > maxRight && chipX > safeX) break;

      drawRoundedRect(ctx, chipX, yTop, chipW, chipHeight, chipHeight / 2);
      // Pure transparent interior (no internal fill) with crisp white hairline outline
      ctx.lineWidth = 1.35;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.56)';
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.textBaseline = 'middle';
      drawTrackedText(ctx, label, chipX + chipPadX, yTop + chipHeight / 2 + 0.5, chipTracking);
      chipX += chipW + chipGap;
    }
    const rowWidth = Math.max(0, chipX - chipGap - safeX);
    return { chipHeight, rowWidth };
  };

  // Reference-calibrated editorial hierarchy: larger Regular 400 display title + crisp Regular 400 byline
  const baseTitleSize = isWidescreen ? 84 : aspect === 'landscape' ? 76 : 66;
  const summaryFontSize = isWidescreen ? 31 : aspect === 'landscape' ? 28 : 26;
  const summaryLineH = Math.round(summaryFontSize * 1.36);

  ctx.font = `400 ${baseTitleSize}px -apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif`;
  const fitsSingleLine =
    measureTrackedWidth(ctx, project.title, -1.6) <= topLeftMaxW;
  const titleFontSize = fitsSingleLine
    ? baseTitleSize
    : isWidescreen
      ? 72
      : baseTitleSize - 8;
  const titleTracking = fitsSingleLine ? -1.6 : -1.4;
  const titleLineH = Math.round(titleFontSize * 1.07);

  ctx.font = `400 ${titleFontSize}px -apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif`;
  const titleLines = wrapTrackedTextLines(
    ctx,
    project.title,
    topLeftMaxW,
    2,
    titleTracking,
  );

  ctx.font = `400 ${summaryFontSize}px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", sans-serif`;
  const summaryLines = wrapBalancedTextLines(ctx, project.cardSummary, topLeftMaxW, 2);

  // Consistent optical lockup matching Work page cards: cleanly clears descenders without drifting wide
  const headingToBylineVisualGap = isWidescreen ? 24 : 20;
  const headingToBylineBaselineGap = Math.round(
    summaryFontSize * 0.72 + headingToBylineVisualGap,
  );

  // 3. Draw Heading, Byline, and Chips according to selected layout
  if (isEditorialSplit) {
    // --- LAYOUT B: EDITORIAL SPLIT ---
    const titleCapHeight = Math.round(titleFontSize * 0.75);
    const titleFirstBaseline = safeTop + titleCapHeight;

    ctx.font = `400 ${titleFontSize}px -apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif`;
    ctx.fillStyle = '#ffffff';
    ctx.textBaseline = 'alphabetic';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.24)';
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 2;
    titleLines.forEach((line, idx) => {
      drawTrackedText(
        ctx,
        line,
        safeX,
        titleFirstBaseline + idx * titleLineH,
        titleTracking,
      );
    });
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;

    const titleLastBaseline = titleFirstBaseline + (titleLines.length - 1) * titleLineH;
    const summaryFirstBaseline = titleLastBaseline + headingToBylineBaselineGap;

    ctx.font = `400 ${summaryFontSize}px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", sans-serif`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.88)';
    ctx.textBaseline = 'alphabetic';
    summaryLines.forEach((line, idx) => {
      ctx.fillText(line, safeX, summaryFirstBaseline + idx * summaryLineH);
    });

    const chipHeight = 50;
    const chipsY = height - safeBottom - chipHeight;
    const { rowWidth: chipRowW } = drawCategoryChips(chipsY, bottomLeftMaxW);

    // Draw 1–2 scalable, optically aligned impact metrics directly above the category pills.
    // Automatically adapts column spacing & label wrapping to harmonize with short OR wide chip rows.
    const metrics = PROJECT_CARD_METRICS[project.slug];
    if (metrics && metrics.length > 0) {
      const shown = metrics.slice(0, 2);
      const isNarrowChipRow = chipRowW > 0 && chipRowW < 270;
      const valueSize = isNarrowChipRow ? 46 : 52;
      const labelSize = isNarrowChipRow ? 20 : 21.5;
      const labelLineH = Math.round(labelSize * 1.2);
      const dividerGap = isNarrowChipRow ? 42 : 52;
      const metricsToChipsGap = 36;

      // Pre-measure values & wrapped labels (max 2 short lines when chip row is narrow)
      const measured = shown.map((m) => {
        ctx.font = `500 ${valueSize}px -apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif`;
        const valW = measureTrackedWidth(ctx, m.value, -1.1);
        ctx.font = `400 ${labelSize}px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", sans-serif`;
        const maxColLabelW = isNarrowChipRow
          ? Math.max(valW, Math.floor((Math.max(chipRowW, 220) - dividerGap) / shown.length) + 18)
          : Math.max(valW, 185);
        const labelLines = wrapBalancedTextLines(ctx, m.label, maxColLabelW, 2);
        const lblW = labelLines.reduce((mx, ln) => Math.max(mx, ctx.measureText(ln).width), 0);
        return {
          metric: m,
          valW,
          labelLines,
          colW: Math.max(valW, lblW),
        };
      });

      const maxLines = measured.reduce((mx, m) => Math.max(mx, m.labelLines.length), 1);
      const bottomLabelBaseline = chipsY - metricsToChipsGap;
      const firstLabelBaseline = bottomLabelBaseline - (maxLines - 1) * labelLineH;
      const valueBaselineY = firstLabelBaseline - (isNarrowChipRow ? 30 : 32);

      // Compute balanced total span so narrow 1-2 chip rows stay tight & aligned to the chip edge
      let naturalSpan =
        measured.reduce((s, m) => s + m.colW, 0) + dividerGap * Math.max(0, measured.length - 1);
      const alignedGap =
        shown.length === 2 && chipRowW > naturalSpan + 16 && chipRowW <= bottomLeftMaxW
          ? Math.min(82, dividerGap + Math.round((chipRowW - naturalSpan) * 0.6))
          : dividerGap;

      let cursorX = safeX;
      ctx.save();
      ctx.textBaseline = 'alphabetic';
      ctx.shadowColor = 'rgba(0, 0, 0, 0.34)';
      ctx.shadowBlur = 14;
      ctx.shadowOffsetY = 2;

      measured.forEach((item, idx) => {
        if (idx > 0) {
          const dividerX = cursorX - Math.round(alignedGap / 2);
          const dividerTop = valueBaselineY - Math.round(valueSize * 0.72);
          const dividerH = bottomLabelBaseline - dividerTop + 2;
          ctx.fillStyle = 'rgba(255, 255, 255, 0.22)';
          ctx.shadowColor = 'transparent';
          ctx.fillRect(dividerX, dividerTop, 1.4, dividerH);
          ctx.shadowColor = 'rgba(0, 0, 0, 0.34)';
        }

        ctx.font = `500 ${valueSize}px -apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif`;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
        drawTrackedText(ctx, item.metric.value, cursorX, valueBaselineY, -1.1);

        ctx.font = `400 ${labelSize}px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", sans-serif`;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.74)';
        item.labelLines.forEach((ln, li) => {
          ctx.fillText(ln, cursorX, firstLabelBaseline + li * labelLineH);
        });

        cursorX += item.colW + alignedGap;
      });
      ctx.restore();
    }
  } else {
    // --- LAYOUT A: BOTTOM-ANCHOR EDITORIAL LOCKUP (REFERENCE-CALIBRATED) ---
    if (!isWidescreen) {
      const metaLabel = `${project.platform.toUpperCase()}  ·  ${project.year}`;
      ctx.font =
        '500 18px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", sans-serif';
      const metaTextW = measureTrackedWidth(ctx, metaLabel, 1.4);
      const metaPadX = 20;
      const metaH = 40;
      drawRoundedRect(ctx, safeX, safeTop, metaTextW + metaPadX * 2, metaH, metaH / 2);
      ctx.lineWidth = 1.2;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.36)';
      ctx.stroke();

      ctx.fillStyle = 'rgba(255, 255, 255, 0.84)';
      ctx.textBaseline = 'middle';
      drawTrackedText(ctx, metaLabel, safeX + metaPadX, safeTop + metaH / 2 + 0.5, 1.4);
    }

    const chipHeight = isWidescreen ? 50 : 42;
    const chipsY = height - safeBottom - chipHeight;
    drawCategoryChips(chipsY, bottomLeftMaxW);

    // Balanced separation between Byline and Chips matching Work page card rhythm
    const bylineToChipsGap = isWidescreen ? 36 : 32;
    const summaryLastBaseline = chipsY - bylineToChipsGap;
    const summaryFirstBaseline =
      summaryLastBaseline - (summaryLines.length - 1) * summaryLineH;

    ctx.font = `400 ${summaryFontSize}px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", sans-serif`;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.90)';
    ctx.textBaseline = 'alphabetic';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.30)';
    ctx.shadowBlur = 12;
    ctx.shadowOffsetY = 2;
    summaryLines.forEach((line, idx) => {
      ctx.fillText(line, safeX, summaryFirstBaseline + idx * summaryLineH);
    });

    const titleLastBaseline = summaryFirstBaseline - headingToBylineBaselineGap;
    const titleFirstBaseline =
      titleLastBaseline - (titleLines.length - 1) * titleLineH;

    ctx.font = `400 ${titleFontSize}px -apple-system, BlinkMacSystemFont, "SF Pro Display", "Inter", sans-serif`;
    ctx.fillStyle = '#ffffff';
    ctx.textBaseline = 'alphabetic';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.32)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 2;
    titleLines.forEach((line, idx) => {
      drawTrackedText(
        ctx,
        line,
        safeX,
        titleFirstBaseline + idx * titleLineH,
        titleTracking,
      );
    });
    ctx.shadowColor = 'transparent';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
  }

  // 4. Widescreen bottom-right Frosted Translucent Glass Testimonial Card (matches reference construction
  //    while retaining inline quote icon, circular avatar, author name, and designation)
  if (isWidescreen) {
    const testimonial = project.cardTestimonial ?? {
      quote: project.challenge.highlightStatement,
      authorName: project.title,
      designation: `${project.platform} · ${project.year}`,
      avatarInitials: project.title.slice(0, 2).toUpperCase(),
      avatarPalette: ['#52525b', '#27272a'] as const,
    };

    const padX = 48;
    const padTop = 42;
    const padBottom = 40;
    const cardRadius = 32;
    const cardX = width - safeX - quoteCardW;
    const quoteMaxW = quoteCardW - padX * 2;

    const quoteFontSize = 33;
    const quoteLineH = 49;
    const quoteIconH = 24;
    const quoteIconW = Math.round((26.2 / 20) * quoteIconH);
    const quoteIconGap = 14;
    const firstLineIndent = quoteIconW + quoteIconGap;

    const cleanQuote = testimonial.quote
      .replace(/[—–]/g, ', ')
      .replace(/^[“"]+|[”"]+$/g, '')
      .trim();

    ctx.font = `400 ${quoteFontSize}px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", sans-serif`;
    const quoteLines = wrapBalancedTextLinesWithIndent(
      ctx,
      cleanQuote,
      quoteMaxW - firstLineIndent,
      quoteMaxW,
      4,
    );

    const quoteBlockH = quoteLines.length * quoteLineH;
    const authorGap = 36;
    const avatarDiameter = 64;
    const authorRowH = avatarDiameter;

    const cardH = padTop + quoteBlockH + authorGap + authorRowH + padBottom;
    // Bottom edge strictly aligns flush with the bottom of the category chips
    const cardY = height - safeBottom - cardH;

    // 4a. True low-opacity frosted backdrop-blur glass pass (NO opaque dark box underneath so
    //     the cover artwork colors and light softly shine straight through like the reference)
    ctx.save();
    drawRoundedRect(ctx, cardX, cardY, quoteCardW, cardH, cardRadius);
    ctx.clip();

    if (coverImg && coverDrawRect) {
      ctx.save();
      ctx.filter = 'blur(18px) saturate(1.08)';
      ctx.drawImage(
        coverImg,
        coverDrawRect.x,
        coverDrawRect.y,
        coverDrawRect.w,
        coverDrawRect.h,
      );
      ctx.restore();
    }

    // Sheer smoked-glass tint matching the reference's airy translucent surface
    const midAlpha = Math.max(0, Math.min(0.85, options?.testimonialOpacity ?? 0.27));
    const topAlpha = Math.min(0.92, midAlpha * (0.22 / 0.27));
    const botAlpha = Math.min(0.96, midAlpha * (0.34 / 0.27));
    const glassGrad = ctx.createLinearGradient(
      cardX,
      cardY,
      cardX + quoteCardW * 0.85,
      cardY + cardH,
    );
    glassGrad.addColorStop(0, `rgba(20, 24, 30, ${topAlpha.toFixed(3)})`);
    glassGrad.addColorStop(0.55, `rgba(14, 18, 24, ${midAlpha.toFixed(3)})`);
    glassGrad.addColorStop(1, `rgba(10, 14, 20, ${botAlpha.toFixed(3)})`);
    ctx.fillStyle = glassGrad;
    ctx.fillRect(cardX, cardY, quoteCardW, cardH);

    // Whisper-soft top glass light sheen
    const sheenGrad = ctx.createLinearGradient(cardX, cardY, cardX, cardY + cardH * 0.42);
    sheenGrad.addColorStop(0, 'rgba(255, 255, 255, 0.05)');
    sheenGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
    ctx.fillStyle = sheenGrad;
    ctx.fillRect(cardX, cardY, quoteCardW, cardH * 0.42);
    ctx.restore();

    // Barely perceptible rim edge (borderless atmospheric feel matching reference)
    drawRoundedRect(ctx, cardX, cardY, quoteCardW, cardH, cardRadius);
    ctx.lineWidth = 1;
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.07)';
    ctx.stroke();

    // Inline vector opening double-quote icon directly in front of line 1
    ctx.font = `400 ${quoteFontSize}px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", sans-serif`;
    ctx.textBaseline = 'alphabetic';
    const firstQuoteBaseline = cardY + padTop + Math.round(quoteFontSize * 0.86);
    const iconTopY = firstQuoteBaseline - Math.round(quoteFontSize * 0.74);
    drawInlineQuoteIcon(
      ctx,
      cardX + padX,
      iconTopY,
      quoteIconH,
      'rgba(255, 255, 255, 0.62)',
    );

    // Crisp Regular (400) testimonial quote copy with delicate optical shadow for bright-backdrop clarity
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.24)';
    ctx.shadowBlur = 8;
    ctx.shadowOffsetY = 1;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
    quoteLines.forEach((line, idx) => {
      const y = firstQuoteBaseline + idx * quoteLineH;
      const x = idx === 0 ? cardX + padX + firstLineIndent : cardX + padX;
      ctx.fillText(line, x, y);
    });
    ctx.restore();

    // Attribution row (avatar + author name + designation)
    const authorTopY = cardY + padTop + quoteBlockH + authorGap;
    const avatarRadius = avatarDiameter / 2;
    const avatarCx = cardX + padX + avatarRadius;
    const avatarCy = authorTopY + authorRowH / 2;

    if (avatarImg) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(avatarCx, avatarCy, avatarRadius, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();

      const imgW = avatarImg.naturalWidth || 1;
      const imgH = avatarImg.naturalHeight || 1;
      const scale = Math.max(avatarDiameter / imgW, avatarDiameter / imgH);
      const drawW = imgW * scale;
      const drawH = imgH * scale;
      const drawX = avatarCx - drawW / 2;
      const drawY = avatarCy - drawH * 0.46;
      ctx.drawImage(avatarImg, drawX, drawY, drawW, drawH);
      ctx.restore();

      ctx.beginPath();
      ctx.arc(avatarCx, avatarCy, avatarRadius, 0, Math.PI * 2);
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(avatarCx, avatarCy, avatarRadius, 0, Math.PI * 2);
      ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.fill();
      ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
      ctx.stroke();

      ctx.font =
        '500 17px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", sans-serif';
      ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(testimonial.avatarInitials, avatarCx, avatarCy + 0.5);
      ctx.textAlign = 'left';
    }

    // Author name & designation
    const metaTextX = cardX + padX + avatarDiameter + 18;
    ctx.save();
    ctx.shadowColor = 'rgba(0, 0, 0, 0.22)';
    ctx.shadowBlur = 6;
    ctx.shadowOffsetY = 1;
    ctx.textBaseline = 'alphabetic';
    ctx.font =
      '500 30px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.96)';
    ctx.fillText(testimonial.authorName, metaTextX, avatarCy - 7);

    ctx.font =
      '400 26px -apple-system, BlinkMacSystemFont, "SF Pro Text", "Inter", sans-serif';
    ctx.fillStyle = 'rgba(255, 255, 255, 0.86)';
    ctx.fillText(testimonial.designation, metaTextX, avatarCy + 26);
    ctx.restore();
  }

  if (options?.trimParallaxBleed) {
    ctx.restore();
  }

  // Subtle hardware-grade inner hairline frame around the full baked card
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.strokeRect(0.75, 0.75, width - 1.5, height - 1.5);

  return new Promise<string>((resolve) => {
    canvas.toBlob(
      (blob) => {
        if (blob) {
          resolve(URL.createObjectURL(blob));
        } else {
          resolve(canvas.toDataURL('image/png'));
        }
      },
      'image/png',
    );
  });
}
