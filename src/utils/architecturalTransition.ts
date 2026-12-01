export interface ArchitecturalPhaseSpec {
  readonly step: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;
  readonly id: string;
  readonly label: string;
  readonly startMs: number;
  readonly endMs: number;
}

export interface ArchitecturalLineSpec {
  readonly id: string;
  readonly x1: number;
  readonly y1: number;
  readonly x2: number;
  readonly y2: number;
  readonly delayMs: number;
  readonly durationMs: number;
  readonly strokeWidth: number;
  readonly tone: 'axis' | 'guide' | 'sketch';
}

export interface ArchitecturalPathSpec {
  readonly id: string;
  readonly d: string;
  readonly delayMs: number;
  readonly durationMs: number;
  readonly strokeWidth: number;
  readonly tone: 'arc-primary' | 'arc-secondary' | 'sketch';
}

export interface ArchitecturalNodeSpec {
  readonly id: string;
  readonly cx: number;
  readonly cy: number;
  readonly r: number;
  readonly delayMs: number;
}

/**
 * Total baseline duration in milliseconds at 1x speed:
 * 1. Outgoing page fades to near-black charcoal (0 -> 280ms)
 * 2. Subtle blue-grey radial glow rises at center (140 -> 560ms)
 * 3. Existing wordmark reveals very faintly (250 -> 520ms)
 * 4. Technical H/V datum lines draw in staggered sequence (320 -> 880ms)
 * 5. Geometric arcs, circles, alignment guides & sketch ticks draw (430 -> 1140ms)
 * 6. Wordmark strengthens deliberately alongside developing geometry (680 -> 1220ms)
 * 7. Brief calm hold on completed composition (1220 -> 1480ms)
 * 8. Fade cleanly into destination page (1480 -> 1820ms)
 */
export const ARCHITECTURAL_TOTAL_DURATION_MS = 1820;
export const ARCHITECTURAL_SWAP_AT_MS = 290;
export const ARCHITECTURAL_REDUCED_DURATION_MS = 480;
export const ARCHITECTURAL_REDUCED_SWAP_AT_MS = 170;

export const ARCHITECTURAL_TRANSITION_PHASES: readonly ArchitecturalPhaseSpec[] = [
  {
    step: 1,
    id: 'charcoal-veil',
    label: 'Fade to charcoal',
    startMs: 0,
    endMs: 280,
  },
  {
    step: 2,
    id: 'center-glow',
    label: 'Blue-grey radial glow',
    startMs: 140,
    endMs: 560,
  },
  {
    step: 3,
    id: 'faint-wordmark',
    label: 'Faint wordmark reveal',
    startMs: 250,
    endMs: 520,
  },
  {
    step: 4,
    id: 'datum-lines',
    label: 'Horizontal & vertical axes',
    startMs: 320,
    endMs: 880,
  },
  {
    step: 5,
    id: 'geometric-arcs',
    label: 'Arcs, guides & sketch strokes',
    startMs: 430,
    endMs: 1140,
  },
  {
    step: 6,
    id: 'wordmark-strengthen',
    label: 'Wordmark focus swell',
    startMs: 680,
    endMs: 1220,
  },
  {
    step: 7,
    id: 'composition-hold',
    label: 'Architectural hold',
    startMs: 1220,
    endMs: 1480,
  },
  {
    step: 8,
    id: 'destination-fade',
    label: 'Dissolve to destination',
    startMs: 1480,
    endMs: 1820,
  },
] as const;

/**
 * Coordinate space: 640 x 320 centered at (320, 160).
 * Non-uniform organic stagger gaps (narrowing intervals, varied stroke lengths)
 * preserve hand-drafted architectural precision instead of robotic uniform steps.
 */
export const ARCHITECTURAL_DATUM_LINES: readonly ArchitecturalLineSpec[] = [
  // Step 4: Horizontal cap-height & baseline datum hairlines around centered wordmark
  { id: 'h-baseline', x1: 72, y1: 179, x2: 568, y2: 179, delayMs: 320, durationMs: 520, strokeWidth: 0.85, tone: 'axis' },
  { id: 'h-capline', x1: 568, y1: 141, x2: 72, y2: 141, delayMs: 365, durationMs: 490, strokeWidth: 0.85, tone: 'axis' },
  // Vertical bounding verticals flanking "Rohit Sai"
  { id: 'v-left-inner', x1: 234, y1: 48, x2: 234, y2: 272, delayMs: 410, durationMs: 440, strokeWidth: 0.85, tone: 'axis' },
  { id: 'v-right-inner', x1: 406, y1: 272, x2: 406, y2: 48, delayMs: 445, durationMs: 430, strokeWidth: 0.85, tone: 'axis' },
  // Outer proportional margin lines & center axis
  { id: 'h-mid-axis', x1: 146, y1: 160, x2: 494, y2: 160, delayMs: 485, durationMs: 390, strokeWidth: 0.65, tone: 'guide' },
  { id: 'v-center-axis', x1: 320, y1: 28, x2: 320, y2: 292, delayMs: 515, durationMs: 380, strokeWidth: 0.65, tone: 'guide' },
  { id: 'h-outer-top', x1: 176, y1: 108, x2: 464, y2: 108, delayMs: 550, durationMs: 350, strokeWidth: 0.65, tone: 'guide' },
  { id: 'h-outer-bot', x1: 464, y1: 212, x2: 176, y2: 212, delayMs: 575, durationMs: 340, strokeWidth: 0.65, tone: 'guide' },
  { id: 'v-left-outer', x1: 168, y1: 72, x2: 168, y2: 248, delayMs: 600, durationMs: 310, strokeWidth: 0.6, tone: 'guide' },
  { id: 'v-right-outer', x1: 472, y1: 248, x2: 472, y2: 72, delayMs: 620, durationMs: 310, strokeWidth: 0.6, tone: 'guide' },
  // Diagonal alignment vectors intersecting the wordmark frame
  { id: 'diag-nw-se', x1: 196, y1: 66, x2: 444, y2: 254, delayMs: 665, durationMs: 420, strokeWidth: 0.6, tone: 'guide' },
  { id: 'diag-sw-ne', x1: 196, y1: 254, x2: 444, y2: 66, delayMs: 705, durationMs: 400, strokeWidth: 0.6, tone: 'guide' },
  // Short sketch-like drafting extension strokes & calibration ticks
  { id: 'sketch-top-l', x1: 226, y1: 141, x2: 244, y2: 141, delayMs: 790, durationMs: 170, strokeWidth: 1.05, tone: 'sketch' },
  { id: 'sketch-top-r', x1: 396, y1: 141, x2: 414, y2: 141, delayMs: 815, durationMs: 170, strokeWidth: 1.05, tone: 'sketch' },
  { id: 'sketch-bot-l', x1: 226, y1: 179, x2: 244, y2: 179, delayMs: 838, durationMs: 170, strokeWidth: 1.05, tone: 'sketch' },
  { id: 'sketch-bot-r', x1: 396, y1: 179, x2: 414, y2: 179, delayMs: 860, durationMs: 170, strokeWidth: 1.05, tone: 'sketch' },
  { id: 'sketch-tick-top', x1: 320, y1: 96, x2: 320, y2: 116, delayMs: 885, durationMs: 165, strokeWidth: 0.85, tone: 'sketch' },
  { id: 'sketch-tick-bot', x1: 320, y1: 204, x2: 320, y2: 224, delayMs: 905, durationMs: 165, strokeWidth: 0.85, tone: 'sketch' },
  { id: 'sketch-margin-nw', x1: 160, y1: 108, x2: 176, y2: 108, delayMs: 930, durationMs: 150, strokeWidth: 0.75, tone: 'sketch' },
  { id: 'sketch-margin-se', x1: 464, y1: 212, x2: 480, y2: 212, delayMs: 950, durationMs: 150, strokeWidth: 0.75, tone: 'sketch' },
] as const;

/**
 * Concentric compass circles, tangential drafting arcs, and corner calibration curves.
 * Authored as explicit SVG paths so stroke-dashoffset traces along authentic start/end angles.
 */
export const ARCHITECTURAL_ARCS: readonly ArchitecturalPathSpec[] = [
  // Primary central construction circle (r = 86 around 320,160, starting top-right)
  {
    id: 'circle-main-86',
    d: 'M 380.8 99.2 A 86 86 0 1 1 380.7 99.1',
    delayMs: 430,
    durationMs: 620,
    strokeWidth: 0.85,
    tone: 'arc-primary',
  },
  // Inner proportional circle framing the wordmark height (r = 52, counter-clockwise)
  {
    id: 'circle-inner-52',
    d: 'M 283.2 123.2 A 52 52 0 1 0 283.3 123.1',
    delayMs: 495,
    durationMs: 560,
    strokeWidth: 0.7,
    tone: 'arc-secondary',
  },
  // Outer sweeping architectural orbit arc (r = 128)
  {
    id: 'arc-outer-upper',
    d: 'M 208 98 A 128 128 0 0 1 432 98',
    delayMs: 560,
    durationMs: 490,
    strokeWidth: 0.7,
    tone: 'arc-secondary',
  },
  {
    id: 'arc-outer-lower',
    d: 'M 432 222 A 128 128 0 0 1 208 222',
    delayMs: 595,
    durationMs: 490,
    strokeWidth: 0.7,
    tone: 'arc-secondary',
  },
  // Left & right flanking compass construction arcs centered on vertical inner bounds
  {
    id: 'arc-flank-left',
    d: 'M 234 94 A 66 66 0 0 0 234 226',
    delayMs: 650,
    durationMs: 430,
    strokeWidth: 0.75,
    tone: 'arc-primary',
  },
  {
    id: 'arc-flank-right',
    d: 'M 406 226 A 66 66 0 0 0 406 94',
    delayMs: 685,
    durationMs: 430,
    strokeWidth: 0.75,
    tone: 'arc-primary',
  },
  // Small hand-drafted tangential registration arcs near top-left & bottom-right corners
  {
    id: 'sketch-arc-nw',
    d: 'M 220 141 A 14 14 0 0 1 234 127',
    delayMs: 840,
    durationMs: 240,
    strokeWidth: 0.85,
    tone: 'sketch',
  },
  {
    id: 'sketch-arc-se',
    d: 'M 420 179 A 14 14 0 0 1 406 193',
    delayMs: 875,
    durationMs: 240,
    strokeWidth: 0.85,
    tone: 'sketch',
  },
  // Subtle baseline overshoot caliper stroke
  {
    id: 'sketch-caliper-top',
    d: 'M 294 64 Q 320 55 346 64',
    delayMs: 920,
    durationMs: 210,
    strokeWidth: 0.7,
    tone: 'sketch',
  },
  {
    id: 'sketch-caliper-bot',
    d: 'M 346 256 Q 320 265 294 256',
    delayMs: 945,
    durationMs: 210,
    strokeWidth: 0.7,
    tone: 'sketch',
  },
] as const;

export const ARCHITECTURAL_NODES: readonly ArchitecturalNodeSpec[] = [
  { id: 'node-nw', cx: 234, cy: 141, r: 1.65, delayMs: 810 },
  { id: 'node-ne', cx: 406, cy: 141, r: 1.65, delayMs: 845 },
  { id: 'node-sw', cx: 234, cy: 179, r: 1.65, delayMs: 875 },
  { id: 'node-se', cx: 406, cy: 179, r: 1.65, delayMs: 910 },
  { id: 'node-top', cx: 320, cy: 74, r: 1.45, delayMs: 945 },
  { id: 'node-bot', cx: 320, cy: 246, r: 1.45, delayMs: 970 },
] as const;

export function sanitizeTransitionSpeed(speed?: number): number {
  if (typeof speed !== 'number' || !Number.isFinite(speed)) return 1;
  return Math.min(2, Math.max(0.25, speed));
}

export function scaleTransitionMs(ms: number, speed = 1): number {
  return Math.round(ms / sanitizeTransitionSpeed(speed));
}

export function getArchitecturalPhaseAtElapsed(
  elapsedMs: number,
): ArchitecturalPhaseSpec {
  const clamped = Math.max(0, Math.min(ARCHITECTURAL_TOTAL_DURATION_MS, elapsedMs));
  // Prefer the latest phase whose startMs has already been reached
  for (let i = ARCHITECTURAL_TRANSITION_PHASES.length - 1; i >= 0; i -= 1) {
    if (clamped >= ARCHITECTURAL_TRANSITION_PHASES[i].startMs) {
      return ARCHITECTURAL_TRANSITION_PHASES[i];
    }
  }
  return ARCHITECTURAL_TRANSITION_PHASES[0];
}

export function computeStrokeScrubOffset(
  elapsedMs: number,
  delayMs: number,
  durationMs: number,
): number {
  if (elapsedMs <= delayMs) return 102;
  if (elapsedMs >= delayMs + durationMs) return 0;
  const t = (elapsedMs - delayMs) / Math.max(1, durationMs);
  // Approximate cubic-bezier(0.32, 0.72, 0, 1) ease-out curve for crisp scrub preview
  const eased = 1 - Math.pow(1 - t, 2.8);
  return Number((102 * (1 - eased)).toFixed(2));
}

export function computeOpacityScrubRamp(
  elapsedMs: number,
  startMs: number,
  endMs: number,
  from: number,
  to: number,
): number {
  if (elapsedMs <= startMs) return from;
  if (elapsedMs >= endMs) return to;
  const t = (elapsedMs - startMs) / Math.max(1, endMs - startMs);
  const eased = 1 - Math.pow(1 - t, 2.4);
  return Number((from + (to - from) * eased).toFixed(4));
}

export function computeArchitecturalOverlayOpacity(elapsedMs: number): number {
  if (elapsedMs <= 280) {
    return computeOpacityScrubRamp(elapsedMs, 0, 280, 0, 1);
  }
  if (elapsedMs >= 1480) {
    return computeOpacityScrubRamp(
      elapsedMs,
      1480,
      ARCHITECTURAL_TOTAL_DURATION_MS,
      1,
      0,
    );
  }
  return 1;
}

export function computeArchitecturalWordmarkOpacity(elapsedMs: number): number {
  if (elapsedMs < 250) return 0;
  if (elapsedMs < 520) {
    return computeOpacityScrubRamp(elapsedMs, 250, 520, 0, 0.16);
  }
  if (elapsedMs < 680) return 0.16;
  if (elapsedMs < 1220) {
    return computeOpacityScrubRamp(elapsedMs, 680, 1220, 0.16, 0.96);
  }
  return 0.96;
}
