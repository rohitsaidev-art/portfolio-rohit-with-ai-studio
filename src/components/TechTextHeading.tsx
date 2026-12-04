import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react';
import { prefersReducedMotion } from '../utils/scroll';
import { isHaloTransitionActive } from '../transition/haloTransition';

export interface TechTextHeadingProps {
  /** Headline copy rendered inside the semantic <h1> */
  text: string;
  /** Semantic wrapper element (defaults to 'h1'; use 'span' when composing multi-segment <h1>) */
  as?: 'h1' | 'span';
  /** Existing typography & layout classes applied directly to <h1> */
  className?: string;
  /** Optional inline styles applied to <h1> */
  style?: CSSProperties;
  /** Optional HTML id for aria-labelledby anchors */
  id?: string;
  /**
   * Optional appearance delay in milliseconds before the drafting sweep begins.
   * Defaults automatically to 110ms when arriving via the optical Halo route
   * transition (so the reveal greets the wavefront), or 40ms on direct load.
   */
  delayMs?: number;
  /**
   * Optional total drafting duration in seconds.
   * Defaults automatically to 1.25s (single line), 1.42s (2 lines), or 1.52s (3+ lines).
   */
  duration?: number;
  /**
   * Show subtle architectural metric micro-labels (cap height, x-height, baseline)
   * when horizontal space permits.
   */
  showLabels?: boolean;
  /** Optional callback fired once the appear animation completes (or immediately under reduced motion) */
  onAppearComplete?: () => void;
  /** Optional flag used by post-appear interactive overlays (such as WarpText) to hide native ink while active */
  hideNativeText?: boolean;
  /** Optional callback exposing the underlying <h1> and text <span> elements for pixel-locked overlays */
  onElementsReady?: (els: {
    heading: HTMLElement | null;
    textSpan: HTMLSpanElement | null;
  }) => void;
  /** Optional overlay node rendered inside the relative <h1> container */
  overlay?: ReactNode;
}

interface MeasuredGlyph {
  char: string;
  x: number;
  lineIndex: number;
  indexInLine: number;
  box: { x1: number; y1: number; x2: number; y2: number };
  /** Horizontal pixel clip column in canvas-device coordinates (prevents neighbor bleed) */
  colLeftPx: number;
  colRightPx: number;
  topPx: number;
  bottomPx: number;
}

interface MetricGuideLine {
  y: number;
  label: string;
  weight: number;
}

interface MetricBand {
  y0: number;
  y1: number;
  up: boolean;
  order: number;
}

interface MeasuredLine {
  index: number;
  left: number;
  right: number;
  top: number;
  bottom: number;
  baseline: number;
  hasDescender: boolean;
  guides: MetricGuideLine[];
  bands: MetricBand[];
  glyphs: MeasuredGlyph[];
}

interface MeasuredLayout {
  fontSize: number;
  bleedX: number;
  bleedY: number;
  canvasWidth: number;
  canvasHeight: number;
  lines: MeasuredLine[];
  fillSheet: HTMLCanvasElement;
  dashSheet: HTMLCanvasElement;
}

const LABEL_FONT =
  '500 9.5px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

const DESCENDER_RE = /[gjpqy,;]/;

function clamp01(value: number): number {
  return Math.min(1, Math.max(0, Number(value) || 0));
}

function smoothstep(edge0: number, edge1: number, value: number): number {
  if (edge1 === edge0) return value >= edge1 ? 1 : 0;
  const t = clamp01((value - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
}

function crisp(coord: number): number {
  return Math.floor(coord) + 0.5;
}

function splitGraphemes(
  text: string,
): Array<{ char: string; start: number; end: number }> {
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

/**
 * Appear-only architectural typographic reveal for page <h1> headlines,
 * built on the React Bits TechText `metrics` drafting algorithm:
 *
 * 1. Sweeps crisp typographic construction lines (cap height, x-height, baseline)
 *    left-to-right across each wrapped DOM line with 3x3 square anchor markers.
 * 2. Traces hollow dashed glyph wireframes left-to-right per line.
 * 3. Fills each glyph band-by-band across its typographic metric zones while
 *    clipping away the dashed outline.
 * 4. Hands off seamlessly to crisp native selectable DOM text and unmounts the
 *    canvas once the drafting hairlines dissolve — zero hover, drag, or idle loops.
 *
 * Performance: uses only TWO offscreen sprite sheets (fill + hollow dashed)
 * regardless of headline length, keeping initialization under 2ms.
 */
export function TechTextHeading({
  text,
  as = 'h1',
  className = '',
  style,
  id,
  delayMs,
  duration,
  showLabels = true,
  onAppearComplete,
  hideNativeText = false,
  onElementsReady,
  overlay,
}: TechTextHeadingProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);
  const spanHostRef = useRef<HTMLSpanElement>(null);
  const textSpanRef = useRef<HTMLSpanElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const onAppearCompleteRef = useRef(onAppearComplete);
  onAppearCompleteRef.current = onAppearComplete;

  const [phase, setPhase] = useState<'drafting' | 'handoff' | 'done'>(() =>
    prefersReducedMotion() || isHaloTransitionActive() ? 'done' : 'drafting',
  );
  const [canvasBox, setCanvasBox] = useState<{
    bleedX: number;
    bleedY: number;
    width: number;
    height: number;
  } | null>(null);

  useLayoutEffect(() => {
    onElementsReady?.({
      heading: as === 'span' ? spanHostRef.current : headingRef.current,
      textSpan: textSpanRef.current,
    });
    return () => {
      onElementsReady?.({ heading: null, textSpan: null });
    };
  }, [onElementsReady, as]);

  useEffect(() => {
    if (phase === 'done') {
      onAppearCompleteRef.current?.();
    }
  }, [phase]);

  // Reset to drafting cleanly if the headline text changes on the same mounted instance
  const prevTextRef = useRef(text);
  useLayoutEffect(() => {
    if (prevTextRef.current === text) return;
    prevTextRef.current = text;
    if (prefersReducedMotion() || isHaloTransitionActive()) {
      setPhase('done');
      return;
    }
    setPhase('drafting');
  }, [text]);

  useEffect(() => {
    if (prefersReducedMotion() || isHaloTransitionActive()) {
      setPhase('done');
      return;
    }

    const headingEl =
      as === 'span' ? spanHostRef.current : headingRef.current;
    const textSpanEl = textSpanRef.current;
    const canvas = canvasRef.current;
    if (!headingEl || !textSpanEl || !canvas) {
      setPhase('done');
      return;
    }

    const ctx = canvas.getContext('2d');
    const scratch = document.createElement('canvas');
    const scratchCtx = scratch.getContext('2d');
    if (!ctx || !scratchCtx) {
      setPhase('done');
      return;
    }

    let alive = true;
    let rafId = 0;
    let handedOff = false;
    let themeObserver: MutationObserver | null = null;

    const finishImmediately = () => {
      if (!alive) return;
      alive = false;
      cancelAnimationFrame(rafId);
      themeObserver?.disconnect();
      themeObserver = null;
      setPhase('done');
    };

    const hasHaloVT =
      typeof document !== 'undefined' &&
      document.documentElement.hasAttribute('data-halo-vt');
    const resolvedDelayMs = delayMs ?? (hasHaloVT ? 220 : 40);

    // Hard safety timeout guarantees headline visibility even in throttled background tabs
    const maxSafetyMs = resolvedDelayMs + (duration ? duration * 1000 : 1650) + 900;
    const safetyTimer = window.setTimeout(finishImmediately, maxSafetyMs);

    const measureAndStart = () => {
      if (!alive) return;

      const textNode = textSpanEl.firstChild;
      if (!textNode || textNode.nodeType !== Node.TEXT_NODE) {
        finishImmediately();
        return;
      }

      const h1Rect = headingEl.getBoundingClientRect();
      if (h1Rect.width < 12 || h1Rect.height < 12) {
        finishImmediately();
        return;
      }

      const computed = window.getComputedStyle(headingEl);
      const rootComputed = window.getComputedStyle(document.documentElement);
      const fontSize = parseFloat(computed.fontSize) || 48;
      const fontWeight = computed.fontWeight || '600';
      const fontFamily = computed.fontFamily || 'sans-serif';
      const fontString = `${fontWeight} ${fontSize}px ${fontFamily}`;
      const ink = computed.color || '#1d1d1f';
      const accent =
        rootComputed.getPropertyValue('--apple-label-tertiary').trim() || ink;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const strokeWidth = Math.max(0.95, Math.min(1.5, fontSize * 0.022));
      const dashLength = Math.max(2.8, Math.min(4.6, fontSize * 0.068));
      const dashGap = Math.max(1.6, Math.min(2.5, fontSize * 0.038));

      // Bleed padding around the h1 box so hairline guide overhangs never clip
      const bleedX = Math.round(Math.max(14, fontSize * 0.24));
      const bleedY = Math.round(Math.max(10, fontSize * 0.2));
      const rightLabelAllowance = showLabels ? 96 : 0;
      const maxRightOverflow = Math.max(
        0,
        window.innerWidth - h1Rect.right - 16,
      );
      const bleedRight = Math.min(
        bleedX + rightLabelAllowance,
        Math.max(bleedX, Math.floor(maxRightOverflow)),
      );

      const canvasWidth = Math.ceil(h1Rect.width + bleedX + bleedRight);
      const canvasHeight = Math.ceil(h1Rect.height + bleedY * 2);
      const pixelW = Math.max(1, Math.round(canvasWidth * dpr));
      const pixelH = Math.max(1, Math.round(canvasHeight * dpr));

      canvas.width = pixelW;
      canvas.height = pixelH;

      setCanvasBox({
        bleedX,
        bleedY,
        width: canvasWidth,
        height: canvasHeight,
      });

      scratchCtx.font = fontString;
      if ('letterSpacing' in scratchCtx) {
        (scratchCtx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '0px';
      }
      scratchCtx.textAlign = 'left';
      scratchCtx.textBaseline = 'alphabetic';

      const refMetrics = scratchCtx.measureText('Hxp');
      const capAscent =
        scratchCtx.measureText('H').actualBoundingBoxAscent || fontSize * 0.72;
      const xAscent =
        scratchCtx.measureText('x').actualBoundingBoxAscent || fontSize * 0.52;
      const descDepth =
        scratchCtx.measureText('p').actualBoundingBoxDescent || fontSize * 0.22;
      const fontAscent =
        typeof refMetrics.fontBoundingBoxAscent === 'number' &&
        refMetrics.fontBoundingBoxAscent > 0
          ? refMetrics.fontBoundingBoxAscent
          : capAscent * 1.18;
      const fontDescent =
        typeof refMetrics.fontBoundingBoxDescent === 'number' &&
        refMetrics.fontBoundingBoxDescent > 0
          ? refMetrics.fontBoundingBoxDescent
          : descDepth * 1.12;
      const fontBoxHeight = fontAscent + fontDescent;

      // Measure exact wrapped DOM lines & glyph origins via Range
      const range = document.createRange();
      const graphemes = splitGraphemes(textNode.textContent || text);

      interface RawGlyph {
        char: string;
        x: number;
        rectTop: number;
        rectBottom: number;
        rectHeight: number;
      }

      const rawLines: Array<{
        top: number;
        bottom: number;
        rectHeight: number;
        glyphs: RawGlyph[];
      }> = [];

      const lineBreakThreshold = fontSize * 0.45;

      for (const seg of graphemes) {
        if (seg.end > (textNode.textContent?.length ?? 0)) break;
        range.setStart(textNode, seg.start);
        range.setEnd(textNode, seg.end);
        const rects = range.getClientRects();
        const rect = rects[0];
        if (!rect || (rect.width === 0 && rect.height === 0)) continue;

        const relTop = rect.top - h1Rect.top + bleedY;
        const relBottom = rect.bottom - h1Rect.top + bleedY;
        const relLeft = rect.left - h1Rect.left + bleedX;

        let line = rawLines[rawLines.length - 1];
        if (!line || Math.abs(relTop - line.top) > lineBreakThreshold) {
          line = {
            top: relTop,
            bottom: relBottom,
            rectHeight: rect.height,
            glyphs: [],
          };
          rawLines.push(line);
        } else {
          line.top = Math.min(line.top, relTop);
          line.bottom = Math.max(line.bottom, relBottom);
        }

        if (!seg.char.trim()) continue;

        line.glyphs.push({
          char: seg.char,
          x: relLeft,
          rectTop: relTop,
          rectBottom: relBottom,
          rectHeight: rect.height,
        });
      }
      range.detach?.();

      const validRawLines = rawLines.filter((l) => l.glyphs.length > 0);
      if (validRawLines.length === 0) {
        finishImmediately();
        return;
      }

      // Allocate only TWO offscreen sprite sheets for the entire headline
      const fillSheet = document.createElement('canvas');
      fillSheet.width = pixelW;
      fillSheet.height = pixelH;
      const fillCtx = fillSheet.getContext('2d');

      const dashSheet = document.createElement('canvas');
      dashSheet.width = pixelW;
      dashSheet.height = pixelH;
      const dashCtx = dashSheet.getContext('2d');

      if (!fillCtx || !dashCtx) {
        finishImmediately();
        return;
      }

      fillCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fillCtx.font = fontString;
      if ('letterSpacing' in fillCtx) {
        (fillCtx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '0px';
      }
      fillCtx.textAlign = 'left';
      fillCtx.textBaseline = 'alphabetic';
      fillCtx.fillStyle = ink;

      dashCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dashCtx.font = fontString;
      if ('letterSpacing' in dashCtx) {
        (dashCtx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '0px';
      }
      dashCtx.textAlign = 'left';
      dashCtx.textBaseline = 'alphabetic';
      dashCtx.lineJoin = 'round';
      dashCtx.lineWidth = strokeWidth * 2;
      dashCtx.lineCap = 'butt';
      dashCtx.strokeStyle = ink;
      dashCtx.setLineDash([Math.max(1, dashLength), Math.max(1, dashGap)]);

      const isSingleLine = validRawLines.length === 1;
      const strokePad = Math.ceil(strokeWidth * 2 + 3);

      const measuredLines: MeasuredLine[] = validRawLines.map((rawLine, lineIdx) => {
        const halfLeading = (rawLine.rectHeight - fontBoxHeight) / 2;
        const baseline = rawLine.top + halfLeading + fontAscent;
        const capHeight = baseline - capAscent;
        const xHeight = baseline - xAscent;
        const descender = baseline + descDepth;

        let lineLeft = Infinity;
        let lineRight = -Infinity;
        let lineTop = capHeight;
        let lineBottom = baseline;
        let hasDescender = false;

        const prelimGlyphs = rawLine.glyphs.map((rg, idxInLine) => {
          if (DESCENDER_RE.test(rg.char)) hasDescender = true;
          const gm = scratchCtx.measureText(rg.char);
          const x1 = rg.x - gm.actualBoundingBoxLeft;
          const x2 = rg.x + Math.max(gm.actualBoundingBoxRight, gm.width);
          const y1 = baseline - gm.actualBoundingBoxAscent;
          const y2 = baseline + gm.actualBoundingBoxDescent;

          lineLeft = Math.min(lineLeft, x1);
          lineRight = Math.max(lineRight, x2);
          lineTop = Math.min(lineTop, y1);
          lineBottom = Math.max(lineBottom, y2);

          // Draw onto shared sprite sheets
          fillCtx.fillText(rg.char, rg.x, baseline);
          dashCtx.strokeText(rg.char, rg.x, baseline);

          return {
            char: rg.char,
            x: rg.x,
            lineIndex: lineIdx,
            indexInLine: idxInLine,
            box: { x1, y1, x2, y2 },
          };
        });

        // Compute exact Voronoi midpoint clip columns per glyph so adjacent tight-kerned strokes never bleed
        const glyphs: MeasuredGlyph[] = prelimGlyphs.map((g, idx) => {
          const prev = idx > 0 ? prelimGlyphs[idx - 1] : null;
          const next = idx < prelimGlyphs.length - 1 ? prelimGlyphs[idx + 1] : null;

          const leftCss = prev
            ? Math.max(g.box.x1 - strokePad, (prev.box.x2 + g.box.x1) / 2)
            : g.box.x1 - strokePad;
          const rightCss = next
            ? Math.min(g.box.x2 + strokePad, (g.box.x2 + next.box.x1) / 2)
            : g.box.x2 + strokePad;

          return {
            ...g,
            colLeftPx: Math.max(0, Math.round(leftCss * dpr)),
            colRightPx: Math.min(pixelW, Math.round(rightCss * dpr)),
            topPx: Math.max(0, Math.floor((g.box.y1 - strokePad) * dpr)),
            bottomPx: Math.min(pixelH, Math.ceil((g.box.y2 + strokePad) * dpr)),
          };
        });

        const inkTop = Math.min(lineTop, capHeight) - 2;
        const inkBottom = Math.max(lineBottom, baseline) + 2;

        const guides: MetricGuideLine[] = isSingleLine
          ? [
              { y: baseline, label: 'baseline', weight: 1 },
              { y: xHeight, label: 'x-height', weight: 0.85 },
              { y: capHeight, label: 'cap height', weight: 1 },
              ...(hasDescender
                ? [{ y: descender, label: 'descender', weight: 0.72 }]
                : []),
            ]
          : [
              { y: baseline, label: 'baseline', weight: 0.95 },
              { y: xHeight, label: 'x-height', weight: 0.55 },
              { y: capHeight, label: 'cap height', weight: 0.9 },
            ];

        const bands: MetricBand[] = [
          { y0: xHeight, y1: baseline, up: true, order: 0 },
          { y0: capHeight, y1: xHeight, up: true, order: 1 },
          { y0: inkTop, y1: capHeight, up: true, order: 2 },
          { y0: baseline, y1: inkBottom, up: false, order: 1 },
        ].filter((b) => b.y1 - b.y0 > 0.5);

        return {
          index: lineIdx,
          left: lineLeft,
          right: lineRight,
          top: lineTop,
          bottom: lineBottom,
          baseline,
          hasDescender,
          guides,
          bands,
          glyphs,
        };
      });

      // Punch out solid interiors on dashSheet once to produce authentic hollow dashed outlines
      dashCtx.setLineDash([]);
      dashCtx.globalCompositeOperation = 'destination-out';
      dashCtx.fillStyle = '#000000';
      for (const line of measuredLines) {
        for (const glyph of line.glyphs) {
          dashCtx.fillText(glyph.char, glyph.x, line.baseline);
        }
      }
      dashCtx.globalCompositeOperation = 'source-over';

      let liveInk = ink;
      let liveAccent = accent;

      const retintSheet = (sheet: HTMLCanvasElement, nextInk: string) => {
        const sctx = sheet.getContext('2d');
        if (!sctx) return;
        sctx.save();
        sctx.setTransform(1, 0, 0, 1, 0, 0);
        sctx.globalCompositeOperation = 'source-in';
        sctx.fillStyle = nextInk;
        sctx.fillRect(0, 0, sheet.width, sheet.height);
        sctx.restore();
      };

      const syncThemeColors = () => {
        if (!alive) return;
        const nextInk = window.getComputedStyle(headingEl).color || liveInk;
        const nextAccent =
          window
            .getComputedStyle(document.documentElement)
            .getPropertyValue('--apple-label-tertiary')
            .trim() || nextInk;
        if (nextInk !== liveInk) {
          liveInk = nextInk;
          retintSheet(fillSheet, nextInk);
          retintSheet(dashSheet, nextInk);
        }
        liveAccent = nextAccent;
      };

      themeObserver = new MutationObserver(syncThemeColors);
      themeObserver.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class', 'data-color-theme'],
      });

      const layout: MeasuredLayout = {
        fontSize,
        bleedX,
        bleedY,
        canvasWidth,
        canvasHeight,
        lines: measuredLines,
        fillSheet,
        dashSheet,
      };

      const resolvedDuration =
        duration ??
        (measuredLines.length === 1
          ? 1.25
          : measuredLines.length === 2
            ? 1.42
            : 1.52);

      const lineCount = measuredLines.length;
      const lineStagger = lineCount > 1 ? Math.min(0.14, 0.24 / lineCount) : 0;
      const lineSpan = 1 - lineStagger * (lineCount - 1);

      const drawMetricGuides = (
        line: MeasuredLine,
        lineProgress: number,
        allowLabels: boolean,
      ) => {
        const fadeOut = 1 - smoothstep(0.82, 1, lineProgress);
        if (fadeOut <= 0.002) return;

        const pad = Math.max(8, Math.min(bleedX - 2, layout.fontSize * 0.14));
        const x1 = Math.round(line.left - pad);
        const x2 = Math.round(line.right + pad);
        const canDrawLabels =
          allowLabels &&
          showLabels &&
          layout.fontSize >= 36 &&
          layout.canvasWidth - x2 >= 76;

        ctx.save();
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.strokeStyle = liveAccent;
        ctx.fillStyle = liveAccent;
        ctx.lineWidth = 1;
        ctx.font = LABEL_FONT;
        if ('letterSpacing' in ctx) {
          (ctx as CanvasRenderingContext2D & { letterSpacing: string }).letterSpacing = '0px';
        }
        ctx.textBaseline = 'middle';
        ctx.textAlign = 'left';

        line.guides.forEach((guide, k) => {
          const grow = smoothstep(0.01 + 0.045 * k, 0.24 + 0.045 * k, lineProgress);
          if (grow <= 0.002) return;

          const y = crisp(guide.y);
          const endX = x1 + (x2 - x1) * grow;

          ctx.globalAlpha = fadeOut * 0.36 * guide.weight;
          ctx.beginPath();
          ctx.moveTo(x1, y);
          ctx.lineTo(endX, y);
          ctx.stroke();

          ctx.globalAlpha = fadeOut * 0.8 * guide.weight;
          ctx.fillRect(x1 - 1, Math.round(guide.y) - 1, 3, 3);
          ctx.fillRect(Math.round(endX) - 1, Math.round(guide.y) - 1, 3, 3);

          if (canDrawLabels) {
            const labelAlpha = fadeOut * 0.58 * smoothstep(0.68, 1, grow);
            if (labelAlpha > 0.01) {
              ctx.globalAlpha = labelAlpha;
              ctx.fillText(guide.label, x2 + 8, Math.round(guide.y));
            }
          }
        });

        ctx.restore();
      };

      const drawGlyphMetricFill = (
        glyph: MeasuredGlyph,
        lead: number,
        lineProgress: number,
        bands: MetricBand[],
      ) => {
        const colX = glyph.colLeftPx;
        const colW = glyph.colRightPx - glyph.colLeftPx;
        const colY = glyph.topPx;
        const colH = glyph.bottomPx - glyph.topPx;
        if (colW <= 0 || colH <= 0) return;

        // Distinct dashed-outline drafting stage, then band-by-band solid fill completing by 0.86
        const fill = clamp01((lineProgress - 0.28 - 0.24 * lead) / 0.34);
        const rects: Array<[number, number]> = [];
        for (const band of bands) {
          const amount = smoothstep(0.26 * band.order, 0.26 * band.order + 0.44, fill);
          if (amount <= 0) continue;
          const span = (band.y1 - band.y0) * amount;
          const y0 = Math.round((band.up ? band.y1 - span : band.y0) * dpr);
          const y1 = Math.round((band.up ? band.y1 : band.y0 + span) * dpr);
          if (y1 > y0) rects.push([y0, y1 - y0]);
        }

        const outlineAlpha = smoothstep(
          0.06 + 0.22 * lead,
          0.18 + 0.22 * lead,
          lineProgress,
        );
        if (outlineAlpha > 0.001 && fill < 0.999) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(colX, colY, colW, colH);
          for (const [y, span] of rects) {
            ctx.rect(colX, y, colW, span);
          }
          ctx.clip('evenodd');
          ctx.globalAlpha = outlineAlpha * 0.84;
          ctx.drawImage(
            layout.dashSheet,
            colX,
            colY,
            colW,
            colH,
            colX,
            colY,
            colW,
            colH,
          );
          ctx.restore();
        }

        if (rects.length > 0) {
          ctx.save();
          ctx.beginPath();
          for (const [y, span] of rects) {
            ctx.rect(colX, y, colW, span);
          }
          ctx.clip();
          ctx.globalAlpha = 1;
          ctx.drawImage(
            layout.fillSheet,
            colX,
            colY,
            colW,
            colH,
            colX,
            colY,
            colW,
            colH,
          );
          ctx.restore();
        }
      };

      const startAt = performance.now() + resolvedDelayMs;

      const tick = (now: number) => {
        if (!alive) return;

        const elapsedSec = (now - startAt) / 1000;
        const globalProgress =
          elapsedSec <= 0 ? 0 : clamp01(elapsedSec / resolvedDuration);

        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.globalCompositeOperation = 'source-over';
        ctx.globalAlpha = 1;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Once all lines' glyph fills hit 100% (globalProgress >= 0.86),
        // reveal crisp native DOM text and draw only the dissolving hairlines.
        const allGlyphsFilled = globalProgress >= 0.86;
        if (allGlyphsFilled && !handedOff) {
          handedOff = true;
          setPhase('handoff');
        }

        for (let l = 0; l < layout.lines.length; l++) {
          const line = layout.lines[l];
          const lineStart = l * lineStagger;
          const lineProgress = clamp01((globalProgress - lineStart) / lineSpan);

          if (lineProgress > 0) {
            drawMetricGuides(line, lineProgress, l === 0);
          }

          if (!allGlyphsFilled && lineProgress > 0) {
            const count = line.glyphs.length;
            for (let g = 0; g < count; g++) {
              const glyph = line.glyphs[g];
              const lead = count > 1 ? g / (count - 1) : 0;
              if (lineProgress >= 0.86) {
                const colX = glyph.colLeftPx;
                const colW = glyph.colRightPx - glyph.colLeftPx;
                const colY = glyph.topPx;
                const colH = glyph.bottomPx - glyph.topPx;
                if (colW > 0 && colH > 0) {
                  ctx.globalAlpha = 1;
                  ctx.drawImage(
                    layout.fillSheet,
                    colX,
                    colY,
                    colW,
                    colH,
                    colX,
                    colY,
                    colW,
                    colH,
                  );
                }
              } else {
                drawGlyphMetricFill(glyph, lead, lineProgress, line.bands);
              }
            }
            ctx.globalAlpha = 1;
          }
        }

        if (globalProgress < 1) {
          rafId = requestAnimationFrame(tick);
        } else {
          finishImmediately();
        }
      };

      rafId = requestAnimationFrame(tick);
    };

    let fontStartTimer = 0;
    let started = false;
    const kickStart = () => {
      if (started || !alive) return;
      started = true;
      window.clearTimeout(fontStartTimer);
      measureAndStart();
    };

    if (document.fonts && document.fonts.status !== 'loaded') {
      fontStartTimer = window.setTimeout(kickStart, 180);
      document.fonts.ready.then(kickStart, kickStart);
    } else {
      rafId = requestAnimationFrame(kickStart);
    }

    const handleResize = () => {
      finishImmediately();
    };
    window.addEventListener('resize', handleResize, { passive: true });

    return () => {
      alive = false;
      window.clearTimeout(safetyTimer);
      window.clearTimeout(fontStartTimer);
      cancelAnimationFrame(rafId);
      themeObserver?.disconnect();
      themeObserver = null;
      window.removeEventListener('resize', handleResize);
    };
  }, [text, as, delayMs, duration, showLabels]);

  const showNativeText = phase !== 'drafting' && !(phase === 'done' && hideNativeText);

  const content = (
    <>
      <span
        ref={textSpanRef}
        className={`print:!opacity-100 ${showNativeText ? 'opacity-100' : 'opacity-0'}`}
      >
        {text}
      </span>

      {phase !== 'done' && (
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none select-none print:hidden"
          style={
            canvasBox
              ? {
                  position: 'absolute',
                  left: `${-canvasBox.bleedX}px`,
                  top: `${-canvasBox.bleedY}px`,
                  width: `${canvasBox.width}px`,
                  height: `${canvasBox.height}px`,
                  display: 'block',
                  letterSpacing: '0px',
                }
              : {
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  display: 'block',
                  letterSpacing: '0px',
                }
          }
        />
      )}

      {overlay}
    </>
  );

  if (as === 'span') {
    return (
      <span
        ref={spanHostRef}
        id={id}
        className={`relative inline-block ${className}`.trim()}
        style={style}
      >
        {content}
      </span>
    );
  }

  return (
    <h1
      ref={headingRef}
      id={id}
      className={`relative ${className}`.trim()}
      style={style}
    >
      {content}
    </h1>
  );
}

export default TechTextHeading;
