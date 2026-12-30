import React, { useEffect, useId, useMemo, useRef, useState } from 'react';

export type StickyThemeId =
  | 'yellow'
  | 'pink'
  | 'blue'
  | 'green'
  | 'orange'
  | 'lavender'
  | 'mint'
  | 'coral'
  | 'cream'
  | 'charcoal'
  | 'custom';

export type StickyCurlSide = 'right' | 'left' | 'both';

export type StickyFontPreset =
  | 'gochi'
  | 'patrick'
  | 'kalam'
  | 'caveat'
  | 'shantell'
  | 'handlee'
  | 'architects'
  | 'indie'
  | 'shadows'
  | 'comingsoon';

export type StickyTextAlign = 'left' | 'center' | 'right';
export type StickyVerticalAlign = 'flex-start' | 'center' | 'flex-end';

export interface StickyFontOption {
  id: StickyFontPreset;
  label: string;
  family: string;
  note: string;
}

/** Curated set of popular, highly legible Google Fonts handwritten typefaces */
export const STICKY_HANDWRITTEN_FONTS: StickyFontOption[] = [
  {
    id: 'gochi',
    label: 'Gochi Hand',
    family: '"Gochi Hand", cursive',
    note: 'Felt pen',
  },
  {
    id: 'patrick',
    label: 'Patrick Hand',
    family: '"Patrick Hand", cursive',
    note: 'Clean print',
  },
  {
    id: 'kalam',
    label: 'Kalam',
    family: '"Kalam", cursive',
    note: 'Ballpoint',
  },
  {
    id: 'caveat',
    label: 'Caveat',
    family: '"Caveat", cursive',
    note: 'Natural brush',
  },
  {
    id: 'shantell',
    label: 'Shantell Sans',
    family: '"Shantell Sans", cursive',
    note: 'Bouncy marker',
  },
  {
    id: 'handlee',
    label: 'Handlee',
    family: '"Handlee", cursive',
    note: 'Warm note',
  },
  {
    id: 'architects',
    label: 'Architects Daughter',
    family: '"Architects Daughter", cursive',
    note: 'Drafting pen',
  },
  {
    id: 'indie',
    label: 'Indie Flower',
    family: '"Indie Flower", cursive',
    note: 'Rounded journal',
  },
  {
    id: 'shadows',
    label: 'Shadows Into Light',
    family: '"Shadows Into Light", cursive',
    note: 'Tall marker',
  },
  {
    id: 'comingsoon',
    label: 'Coming Soon',
    family: '"Coming Soon", cursive',
    note: 'Crisp neat',
  },
];

export interface StickyPalette {
  label: string;
  paperTop: string;
  paperMiddle: string;
  paperBottom: string;
  curlLight: string;
  curlDark: string;
  suggestedText: string;
}

export const STICKY_COLOR_THEMES: Record<Exclude<StickyThemeId, 'custom'>, StickyPalette> = {
  yellow: {
    label: 'Canary Yellow',
    paperTop: '#FFF1A3',
    paperMiddle: '#FFF6BF',
    paperBottom: '#FFF0A0',
    curlLight: '#FFF8C8',
    curlDark: '#F4D968',
    suggestedText: '#1A1812',
  },
  pink: {
    label: 'Blush Pink',
    paperTop: '#FFD6E7',
    paperMiddle: '#FFE5F0',
    paperBottom: '#FFC6DD',
    curlLight: '#FFEAF3',
    curlDark: '#F3A2C3',
    suggestedText: '#23131A',
  },
  blue: {
    label: 'Sky Blue',
    paperTop: '#BFE3FF',
    paperMiddle: '#D8F0FF',
    paperBottom: '#AAD9FA',
    curlLight: '#E7F6FF',
    curlDark: '#79BDEB',
    suggestedText: '#0D2131',
  },
  green: {
    label: 'Lime Leaf',
    paperTop: '#CFF6B8',
    paperMiddle: '#E1FBCF',
    paperBottom: '#B9EFA1',
    curlLight: '#ECFFE1',
    curlDark: '#8ED26F',
    suggestedText: '#142611',
  },
  orange: {
    label: 'Apricot',
    paperTop: '#FFD39B',
    paperMiddle: '#FFE2BA',
    paperBottom: '#FFC478',
    curlLight: '#FFEBD1',
    curlDark: '#E8A34F',
    suggestedText: '#2A1806',
  },
  lavender: {
    label: 'Soft Lavender',
    paperTop: '#E2D6FF',
    paperMiddle: '#EFE8FF',
    paperBottom: '#D6C4FF',
    curlLight: '#F6F1FF',
    curlDark: '#B399F2',
    suggestedText: '#1D1433',
  },
  mint: {
    label: 'Seafoam Mint',
    paperTop: '#C1F5E5',
    paperMiddle: '#DAFBF0',
    paperBottom: '#ADEED9',
    curlLight: '#EAFFF8',
    curlDark: '#73CCB0',
    suggestedText: '#0C2920',
  },
  coral: {
    label: 'Warm Coral',
    paperTop: '#FFCCC2',
    paperMiddle: '#FFE0DA',
    paperBottom: '#FFB9AC',
    curlLight: '#FFF0ED',
    curlDark: '#EE8F7D',
    suggestedText: '#2D120D',
  },
  cream: {
    label: 'Vellum Cream',
    paperTop: '#F3ECE0',
    paperMiddle: '#FAF5EC',
    paperBottom: '#EBE2D2',
    curlLight: '#FFFDF8',
    curlDark: '#D3C5AE',
    suggestedText: '#27231C',
  },
  charcoal: {
    label: 'Charcoal Slate',
    paperTop: '#26282C',
    paperMiddle: '#303339',
    paperBottom: '#212327',
    curlLight: '#454952',
    curlDark: '#16171A',
    suggestedText: '#F4F1EA',
  },
};

export interface StickyNoteConfig {
  text: string;
  theme: StickyThemeId;
  customColor: string;
  paperContrast: number;
  curlSide: StickyCurlSide;
  width: number;
  height: number;
  padding: number;
  fontPreset: StickyFontPreset;
  fontSize: number;
  lineHeight: number;
  letterSpacing: number;
  fontWeight: 400 | 500 | 600 | 700;
  textColor: string;
  textAlign: StickyTextAlign;
  verticalAlign: StickyVerticalAlign;
  restRotate: number;
  hoverRotate: number;
  hoverLift: number;
  restCurl: number;
  hoverCurl: number;
  curlOpacity: number;
  tilt3D: number;
  shadowIntensity: number;
  stiffness: number;
  damping: number;
  ruledLines: boolean;
  paperGrain: boolean;
  glueBand: boolean;
  pinCurled: boolean;
}

export const DEFAULT_STICKY_TEXT =
  'Sticky note\n\nPick a color\nCustomize type\nHover to curl';

export const DEFAULT_STICKY_CONFIG: StickyNoteConfig = {
  text: DEFAULT_STICKY_TEXT,
  theme: 'yellow',
  customColor: '#E5DCFF',
  paperContrast: 1,
  curlSide: 'right',
  width: 280,
  height: 300,
  padding: 34,
  fontPreset: 'gochi',
  fontSize: 19,
  lineHeight: 1.35,
  letterSpacing: 0,
  fontWeight: 400,
  textColor: '#141413',
  textAlign: 'left',
  verticalAlign: 'flex-start',
  restRotate: -1.5,
  hoverRotate: 1,
  hoverLift: 8,
  restCurl: 1,
  hoverCurl: 1,
  curlOpacity: 0.55,
  tilt3D: 5,
  shadowIntensity: 1,
  stiffness: 140,
  damping: 18,
  ruledLines: false,
  paperGrain: false,
  glueBand: false,
  pinCurled: false,
};

function mixHex(hex: string, targetHex: string, amount: number): string {
  const clean = (h: string) => {
    const raw = h.replace('#', '').trim();
    if (raw.length === 3) {
      return raw
        .split('')
        .map((c) => c + c)
        .join('');
    }
    return raw.length === 6 ? raw : 'fff6bf';
  };
  const a = clean(hex);
  const b = clean(targetHex);
  const clampedAmt = Math.max(0, Math.min(1, amount));
  const clamp = (n: number) => Math.max(0, Math.min(255, Math.round(n)));
  const r = clamp(
    parseInt(a.slice(0, 2), 16) * (1 - clampedAmt) +
      parseInt(b.slice(0, 2), 16) * clampedAmt,
  );
  const g = clamp(
    parseInt(a.slice(2, 4), 16) * (1 - clampedAmt) +
      parseInt(b.slice(2, 4), 16) * clampedAmt,
  );
  const bl = clamp(
    parseInt(a.slice(4, 6), 16) * (1 - clampedAmt) +
      parseInt(b.slice(4, 6), 16) * clampedAmt,
  );
  return `#${[r, g, bl].map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

function resolvePalette(
  theme: StickyThemeId,
  customColor: string,
  contrast: number,
): StickyPalette {
  const base =
    theme === 'custom'
      ? {
          label: 'Custom Paper',
          paperTop: mixHex(customColor, '#000000', 0.045),
          paperMiddle: mixHex(customColor, '#ffffff', 0.24),
          paperBottom: mixHex(customColor, '#000000', 0.08),
          curlLight: mixHex(customColor, '#ffffff', 0.44),
          curlDark: mixHex(customColor, '#000000', 0.25),
          suggestedText: '#141413',
        }
      : STICKY_COLOR_THEMES[theme] || STICKY_COLOR_THEMES.yellow;

  if (Math.abs(contrast - 1) < 0.02) return base;

  const k = Math.max(0.25, Math.min(2, contrast));
  const pull = (hex: string, strength: number) =>
    mixHex(base.paperMiddle, hex, Math.max(0, Math.min(1, strength)));

  return {
    ...base,
    paperTop:
      k < 1 ? pull(base.paperTop, k) : mixHex(base.paperTop, '#000000', (k - 1) * 0.08),
    paperBottom:
      k < 1
        ? pull(base.paperBottom, k)
        : mixHex(base.paperBottom, '#000000', (k - 1) * 0.1),
    curlLight:
      k < 1
        ? pull(base.curlLight, k)
        : mixHex(base.curlLight, '#ffffff', (k - 1) * 0.22),
    curlDark:
      k < 1
        ? pull(base.curlDark, k)
        : mixHex(base.curlDark, '#000000', (k - 1) * 0.24),
  };
}

function fontStackForSticky(preset: StickyFontPreset): string {
  return (
    STICKY_HANDWRITTEN_FONTS.find((f) => f.id === preset)?.family ||
    STICKY_HANDWRITTEN_FONTS[0].family
  );
}

// Right-corner peel knots (t=0.25 subtle rest, t=1.0 curled, t=1.5 deep roll)
const PAPER_RIGHT_KNOTS: { t: number; pts: number[] }[] = [
  { t: 0, pts: [20, 18, 380, 18, 380, 502, 260, 502, 140, 502, 20, 502] },
  { t: 0.25, pts: [20, 18, 380, 18, 380, 498, 260, 506, 140, 510, 20, 502] },
  { t: 1, pts: [20, 18, 380, 18, 380, 462, 342, 482, 270, 498, 20, 502] },
  { t: 1.5, pts: [20, 18, 380, 18, 380, 434, 362, 466, 298, 494, 20, 502] },
];

// Double-corner peel knots when both bottom-left & bottom-right curl together
const PAPER_BOTH_KNOTS: { t: number; pts: number[] }[] = [
  { t: 0, pts: [20, 18, 380, 18, 380, 502, 260, 502, 140, 502, 20, 502] },
  { t: 0.25, pts: [20, 18, 380, 18, 380, 497, 275, 510, 125, 510, 20, 497] },
  { t: 1, pts: [20, 18, 380, 18, 380, 465, 312, 496, 88, 496, 20, 465] },
  { t: 1.5, pts: [20, 18, 380, 18, 380, 438, 322, 492, 78, 492, 20, 438] },
];

// Single corner underside curl flap (right side; mirrored around x=200 for left side)
const CURL_FLAP_KNOTS: { t: number; pts: number[] }[] = [
  { t: 0, pts: [380, 502, 380, 502, 380, 502, 380, 502, 380, 502, 380, 502, 380, 502] },
  {
    t: 0.25,
    pts: [317, 496, 335, 466, 362, 438.5, 380, 434.5, 380, 492, 357, 494.5, 338.5, 495],
  },
  {
    t: 1,
    pts: [304, 482, 328, 424, 360, 400.5, 380, 394.5, 380, 459, 356, 470.5, 329.5, 477],
  },
  {
    t: 1.5,
    pts: [292, 470, 320, 398, 356, 372, 380, 364, 380, 431, 352, 448, 322, 461],
  },
];

function sampleKnots(knots: { t: number; pts: number[] }[], rawT: number): number[] {
  const t = Math.max(0, Math.min(1.5, rawT));
  for (let i = 0; i < knots.length - 1; i++) {
    const a = knots[i];
    const b = knots[i + 1];
    if (t <= b.t || i === knots.length - 2) {
      const local = b.t === a.t ? 0 : (t - a.t) / (b.t - a.t);
      return a.pts.map((v, idx) => v + (b.pts[idx] - v) * local);
    }
  }
  return knots[knots.length - 1].pts;
}

function formatPaperPath(t: number, side: StickyCurlSide): string {
  if (side === 'both') {
    const p = sampleKnots(PAPER_BOTH_KNOTS, t);
    return `M${p[0]} ${p[1]} L${p[2]} ${p[3]} L${p[4].toFixed(1)} ${p[5].toFixed(1)} C${p[6].toFixed(1)} ${p[7].toFixed(1)} ${p[8].toFixed(1)} ${p[9].toFixed(1)} ${p[10]} ${p[11].toFixed(1)} Z`;
  }
  const p = sampleKnots(PAPER_RIGHT_KNOTS, t);
  if (side === 'left') {
    const brX = 400 - p[10];
    const brY = p[11];
    const c1X = 400 - p[8];
    const c1Y = p[9];
    const c2X = 400 - p[6];
    const c2Y = p[7];
    const blX = 400 - p[4];
    const blY = p[5];
    return `M${p[0]} ${p[1]} L${p[2]} ${p[3]} L${brX.toFixed(1)} ${brY.toFixed(1)} C${c1X.toFixed(1)} ${c1Y.toFixed(1)} ${c2X.toFixed(1)} ${c2Y.toFixed(1)} ${blX.toFixed(1)} ${blY.toFixed(1)} Z`;
  }
  return `M${p[0]} ${p[1]} L${p[2]} ${p[3]} L${p[4].toFixed(1)} ${p[5].toFixed(1)} C${p[6].toFixed(1)} ${p[7].toFixed(1)} ${p[8].toFixed(1)} ${p[9].toFixed(1)} ${p[10]} ${p[11]} Z`;
}

function formatCurlPath(t: number, corner: 'right' | 'left'): string {
  const raw = sampleKnots(CURL_FLAP_KNOTS, t);
  const p =
    corner === 'left'
      ? raw.map((val, idx) => (idx % 2 === 0 ? 400 - val : val))
      : raw;
  return `M${p[0].toFixed(1)} ${p[1].toFixed(1)} C${p[2].toFixed(1)} ${p[3].toFixed(1)} ${p[4].toFixed(1)} ${p[5].toFixed(1)} ${p[6].toFixed(1)} ${p[7].toFixed(1)} L${p[8].toFixed(1)} ${p[9].toFixed(1)} C${p[10].toFixed(1)} ${p[11].toFixed(1)} ${p[12].toFixed(1)} ${p[13].toFixed(1)} ${p[0].toFixed(1)} ${p[1].toFixed(1)} Z`;
}

const STICKY_GOOGLE_FONTS_HREF =
  'https://fonts.googleapis.com/css2?family=Architects+Daughter&family=Caveat:wght@400;500;600&family=Coming+Soon&family=Gochi+Hand&family=Handlee&family=Indie+Flower&family=Kalam:wght@400;700&family=Patrick+Hand&family=Shadows+Into+Light&family=Shantell+Sans:wght@400;500;600&display=swap';

export interface StickyNoteProps extends Partial<StickyNoteConfig> {
  config?: Partial<StickyNoteConfig>;
  /** Optional phrase within text to accent with a translucent highlighter stroke */
  highlightPhrase?: string;
  /** Optional custom RGBA highlighter stroke tint */
  highlightColor?: string;
  /** Optional rich footer rendered inside the paper safe-zone (e.g. avatar + author attribution) */
  footer?: React.ReactNode;
  className?: string;
  style?: React.CSSProperties;
  onHoverChange?: (hovered: boolean) => void;
  onTogglePin?: () => void;
  onClick?: () => void;
}

function defaultHighlighterTint(theme: StickyThemeId): string {
  switch (theme) {
    case 'yellow':
      return 'rgba(255, 168, 208, 0.36)';
    case 'pink':
      return 'rgba(255, 224, 92, 0.46)';
    case 'blue':
      return 'rgba(255, 228, 108, 0.44)';
    case 'green':
      return 'rgba(255, 226, 94, 0.46)';
    default:
      return 'rgba(255, 220, 96, 0.40)';
  }
}

function renderStickyQuoteText(
  text: string,
  highlightPhrase: string | undefined,
  theme: StickyThemeId,
  highlightColor?: string,
): React.ReactNode {
  if (!highlightPhrase) return text;
  const idx = text.toLowerCase().indexOf(highlightPhrase.toLowerCase());
  if (idx === -1) return text;

  const before = text.slice(0, idx);
  const match = text.slice(idx, idx + highlightPhrase.length);
  const after = text.slice(idx + highlightPhrase.length);
  const tint = highlightColor ?? defaultHighlighterTint(theme);

  return (
    <>
      {before}
      <mark
        style={{
          background: `linear-gradient(104deg, transparent 0%, ${tint} 4%, ${tint} 95%, transparent 100%)`,
          color: 'inherit',
          padding: '0.02em 0.16em',
          margin: '0 -0.06em',
          borderRadius: '0.24em 0.16em 0.22em 0.14em',
          boxDecorationBreak: 'clone',
          WebkitBoxDecorationBreak: 'clone',
        }}
      >
        {match}
      </mark>
      {after}
    </>
  );
}

export function StickyNote({
  config: partialConfig,
  highlightPhrase,
  highlightColor,
  footer,
  className,
  style,
  onHoverChange,
  onTogglePin,
  onClick,
  ...directConfigProps
}: StickyNoteProps) {
  const cfg: StickyNoteConfig = {
    ...DEFAULT_STICKY_CONFIG,
    ...directConfigProps,
    ...partialConfig,
  };
  const uid = useId().replace(/[^a-z0-9-]/gi, '');
  const paperId = `sticky-paper-${uid}`;
  const curlRightId = `sticky-curl-r-${uid}`;
  const curlLeftId = `sticky-curl-l-${uid}`;
  const grainId = `sticky-grain-${uid}`;

  // Load handwritten Google Fonts stylesheet once on mount
  useEffect(() => {
    if (typeof document === 'undefined') return;
    const existing = document.getElementById('sticky-note-google-fonts');
    if (existing) return;
    const links = Array.from(
      document.querySelectorAll<HTMLLinkElement>('link[rel="stylesheet"]'),
    );
    if (
      links.some((l) => l.href.includes('Gochi+Hand') && l.href.includes('Shantell+Sans'))
    ) {
      return;
    }
    const link = document.createElement('link');
    link.id = 'sticky-note-google-fonts';
    link.rel = 'stylesheet';
    link.href = STICKY_GOOGLE_FONTS_HREF;
    document.head.appendChild(link);
  }, []);

  const palette = useMemo(
    () => resolvePalette(cfg.theme, cfg.customColor, cfg.paperContrast),
    [cfg.theme, cfg.customColor, cfg.paperContrast],
  );

  const [hovered, setHovered] = useState(false);
  const isActive = hovered || cfg.pinCurled;

  const cardRef = useRef<HTMLDivElement>(null);
  const blobRef = useRef<HTMLDivElement>(null);
  const paperPathRef = useRef<SVGPathElement>(null);
  const clipPaperPathRef = useRef<SVGPathElement>(null);
  const curlRightPathRef = useRef<SVGPathElement>(null);
  const curlLeftPathRef = useRef<SVGPathElement>(null);
  const wakeRef = useRef<() => void>(() => {});

  const pointerTiltTarget = useRef({ rx: 0, ry: 0 });
  const cfgRef = useRef(cfg);
  cfgRef.current = cfg;
  const activeRef = useRef(isActive);
  activeRef.current = isActive;

  const animRef = useRef({
    curl: cfg.pinCurled ? cfg.hoverCurl : cfg.restCurl * 0.25,
    curlVel: 0,
    lift: cfg.pinCurled ? 1 : 0,
    liftVel: 0,
    rx: 0,
    rxVel: 0,
    ry: 0,
    ryVel: 0,
  });

  useEffect(() => {
    const win = cardRef.current?.ownerDocument.defaultView;
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    let raf = 0;
    let last = 0;

    const applyVisuals = () => {
      const c = cfgRef.current;
      const st = animRef.current;

      const rot = c.restRotate + (c.hoverRotate - c.restRotate) * st.lift;
      const yOffset = -c.hoverLift * st.lift;

      if (cardRef.current) {
        cardRef.current.style.transform = `translate3d(0, ${yOffset.toFixed(2)}px, 0) rotate(${rot.toFixed(2)}deg) rotateX(${st.rx.toFixed(2)}deg) rotateY(${st.ry.toFixed(2)}deg)`;
      }

      if (blobRef.current) {
        const blobOpacity = (0.22 + 0.12 * st.lift) * c.shadowIntensity;
        const magX = 8 + 10 * st.lift;
        const blobX =
          c.curlSide === 'left' ? -magX : c.curlSide === 'both' ? 0 : magX;
        const blobSx = (c.curlSide === 'both' ? 1.05 : 0.82) + 0.18 * st.lift;
        const blobSy = 0.55 + 0.13 * st.lift;
        blobRef.current.style.opacity = String(
          Math.max(0, Math.min(0.65, blobOpacity)).toFixed(3),
        );
        blobRef.current.style.transform = `translate3d(${blobX.toFixed(2)}px, 0, 0) scale(${blobSx.toFixed(3)}, ${blobSy.toFixed(3)})`;
      }

      if (paperPathRef.current || clipPaperPathRef.current) {
        const nextD = formatPaperPath(st.curl, c.curlSide);
        paperPathRef.current?.setAttribute('d', nextD);
        clipPaperPathRef.current?.setAttribute('d', nextD);
      }

      const baseOp =
        st.curl <= 0.25
          ? (st.curl / 0.25) * 0.3
          : 0.3 + ((st.curl - 0.25) / 0.75) * (c.curlOpacity - 0.3);
      const clampedOp = String(Math.max(0, Math.min(0.95, baseOp)).toFixed(3));

      if (curlRightPathRef.current) {
        curlRightPathRef.current.setAttribute('d', formatCurlPath(st.curl, 'right'));
        curlRightPathRef.current.setAttribute('opacity', clampedOp);
      }
      if (curlLeftPathRef.current) {
        curlLeftPathRef.current.setAttribute('d', formatCurlPath(st.curl, 'left'));
        curlLeftPathRef.current.setAttribute('opacity', clampedOp);
      }
    };

    const tick = (now: number) => {
      raf = 0;
      const dt = last ? Math.min(0.032, (now - last) / 1000) : 1 / 60;
      last = now;

      const c = cfgRef.current;
      const st = animRef.current;
      const active = activeRef.current;

      const targetCurl = active ? c.hoverCurl : c.restCurl * 0.25;
      const targetLift = active ? 1 : 0;
      const targetRx = active ? pointerTiltTarget.current.rx : 0;
      const targetRy = active ? pointerTiltTarget.current.ry : 0;

      if (reduced) {
        st.curl = targetCurl;
        st.lift = targetLift;
        st.rx = targetRx;
        st.ry = targetRy;
        applyVisuals();
        return;
      }

      const kCurl = Math.max(40, c.stiffness * 0.86);
      const dCurl = Math.max(6, c.damping * 1.08);
      const stepSpring = (
        val: number,
        vel: number,
        target: number,
        k: number,
        d: number,
      ) => {
        const accel = -k * (val - target) - d * vel;
        const nextVel = vel + accel * dt;
        const nextVal = val + nextVel * dt;
        return [nextVal, nextVel] as const;
      };

      [st.curl, st.curlVel] = stepSpring(st.curl, st.curlVel, targetCurl, kCurl, dCurl);
      [st.lift, st.liftVel] = stepSpring(
        st.lift,
        st.liftVel,
        targetLift,
        c.stiffness,
        c.damping,
      );
      [st.rx, st.rxVel] = stepSpring(
        st.rx,
        st.rxVel,
        targetRx,
        c.stiffness * 1.15,
        c.damping * 1.05,
      );
      [st.ry, st.ryVel] = stepSpring(
        st.ry,
        st.ryVel,
        targetRy,
        c.stiffness * 1.15,
        c.damping * 1.05,
      );

      const settled =
        Math.abs(st.curl - targetCurl) < 0.0008 &&
        Math.abs(st.curlVel) < 0.002 &&
        Math.abs(st.lift - targetLift) < 0.0008 &&
        Math.abs(st.liftVel) < 0.002 &&
        Math.abs(st.rx - targetRx) < 0.01 &&
        Math.abs(st.ry - targetRy) < 0.01;

      if (settled) {
        st.curl = targetCurl;
        st.curlVel = 0;
        st.lift = targetLift;
        st.liftVel = 0;
        st.rx = targetRx;
        st.rxVel = 0;
        st.ry = targetRy;
        st.ryVel = 0;
        last = 0;
      }

      applyVisuals();

      if (!settled && win) {
        raf = win.requestAnimationFrame(tick);
      }
    };

    wakeRef.current = () => {
      if (win && !raf) {
        raf = win.requestAnimationFrame(tick);
      }
    };

    if (win) {
      wakeRef.current();
    } else {
      applyVisuals();
    }

    return () => {
      wakeRef.current = () => {};
      if (win && raf) win.cancelAnimationFrame(raf);
    };
  }, [
    isActive,
    cfg.curlSide,
    cfg.restRotate,
    cfg.hoverRotate,
    cfg.hoverLift,
    cfg.restCurl,
    cfg.hoverCurl,
    cfg.curlOpacity,
    cfg.shadowIntensity,
    cfg.stiffness,
    cfg.damping,
  ]);

  const handlePointerEnter = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    setHovered(true);
    onHoverChange?.(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse' && e.pointerType !== 'pen') return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    pointerTiltTarget.current = {
      rx: -ny * cfg.tilt3D * 2,
      ry: nx * cfg.tilt3D * 2,
    };
    if (cfg.tilt3D > 0) {
      wakeRef.current();
    }
  };

  const handlePointerLeave = () => {
    setHovered(false);
    pointerTiltTarget.current = { rx: 0, ry: 0 };
    onHoverChange?.(false);
  };

  const shadowNear = (0.08 * cfg.shadowIntensity).toFixed(3);
  const shadowFar = (0.08 * cfg.shadowIntensity).toFixed(3);
  const initialT = isActive ? cfg.hoverCurl : cfg.restCurl * 0.25;
  const showRightFlap = cfg.curlSide === 'right' || cfg.curlSide === 'both';
  const showLeftFlap = cfg.curlSide === 'left' || cfg.curlSide === 'both';

  const blobAnchorStyle: React.CSSProperties =
    cfg.curlSide === 'left'
      ? { left: '8%', right: 'auto' }
      : cfg.curlSide === 'both'
        ? { left: '21%', right: 'auto' }
        : { right: '8%', left: 'auto' };

  const clickHandler = onTogglePin || onClick;

  return (
    <div
      className={className}
      onPointerEnter={handlePointerEnter}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      onClick={clickHandler}
      style={{
        width: `${cfg.width}px`,
        maxWidth: '100%',
        height: `${cfg.height}px`,
        position: 'relative',
        overflow: 'visible',
        perspective: 900,
        cursor: style?.cursor ?? (clickHandler ? 'pointer' : 'default'),
        userSelect: 'none',
        ...style,
      }}
    >
      <div
        ref={cardRef}
        style={{
          width: '100%',
          height: '100%',
          position: 'relative',
          transformStyle: 'preserve-3d',
          willChange: 'transform',
          transform: `translate3d(0, ${(-cfg.hoverLift * (isActive ? 1 : 0)).toFixed(2)}px, 0) rotate(${isActive ? cfg.hoverRotate : cfg.restRotate}deg)`,
        }}
      >
        {/* Adaptive Ground Contact Shadow */}
        <div
          ref={blobRef}
          style={{
            position: 'absolute',
            ...blobAnchorStyle,
            bottom: '-4%',
            width: '58%',
            height: '11%',
            borderRadius: '50%',
            background: 'rgba(0,0,0,0.32)',
            filter: 'blur(14px)',
            zIndex: 0,
            pointerEvents: 'none',
            willChange: 'transform, opacity',
            opacity: (isActive ? 0.34 : 0.22) * cfg.shadowIntensity,
            transform: isActive
              ? `translate3d(${cfg.curlSide === 'left' ? -18 : cfg.curlSide === 'both' ? 0 : 18}px, 0, 0) scale(1, 0.68)`
              : `translate3d(${cfg.curlSide === 'left' ? -8 : cfg.curlSide === 'both' ? 0 : 8}px, 0, 0) scale(0.82, 0.55)`,
          }}
        />

        {/* Dynamic Paper + Curled Corner(s) SVG */}
        <svg
          width="100%"
          height="100%"
          viewBox="0 0 400 520"
          preserveAspectRatio="none"
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            overflow: 'visible',
            zIndex: 1,
            filter:
              cfg.shadowIntensity > 0
                ? `drop-shadow(0px 6px 6px rgba(0,0,0,${shadowNear})) drop-shadow(0px 14px 14px rgba(0,0,0,${shadowFar}))`
                : 'none',
          }}
        >
          <defs>
            <linearGradient id={paperId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={palette.paperTop} />
              <stop offset="18%" stopColor={palette.paperMiddle} />
              <stop offset="100%" stopColor={palette.paperBottom} />
            </linearGradient>

            <linearGradient id={curlRightId} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={palette.curlLight} />
              <stop offset="100%" stopColor={palette.curlDark} />
            </linearGradient>

            <linearGradient id={curlLeftId} x1="1" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={palette.curlLight} />
              <stop offset="100%" stopColor={palette.curlDark} />
            </linearGradient>

            <clipPath id={`clip-${uid}`}>
              <path ref={clipPaperPathRef} d={formatPaperPath(initialT, cfg.curlSide)} />
            </clipPath>

            {cfg.paperGrain && (
              <filter id={grainId} x="0" y="0" width="100%" height="100%">
                <feTurbulence
                  type="fractalNoise"
                  baseFrequency="0.8"
                  numOctaves="2"
                  seed="7"
                  result="noise"
                />
                <feColorMatrix
                  type="matrix"
                  values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 0.045 0"
                />
              </filter>
            )}
          </defs>

          <path
            ref={paperPathRef}
            d={formatPaperPath(initialT, cfg.curlSide)}
            fill={`url(#${paperId})`}
          />

          <g clipPath={`url(#clip-${uid})`} pointerEvents="none">
            {cfg.glueBand && (
              <rect x="20" y="18" width="360" height="68" fill="rgba(0,0,0,0.04)" />
            )}

            {cfg.ruledLines && (
              <g opacity={0.14} stroke={cfg.textColor} strokeWidth="0.9">
                {Array.from({ length: 12 }, (_, idx) => {
                  const y = 96 + idx * 32;
                  return <line key={y} x1="44" y1={y} x2="356" y2={y} />;
                })}
              </g>
            )}

            {cfg.paperGrain && (
              <rect x="20" y="18" width="360" height="488" filter={`url(#${grainId})`} />
            )}
          </g>

          {/* Bottom-Right Curled Flap */}
          {showRightFlap && (
            <path
              ref={curlRightPathRef}
              data-curl-flap="right"
              d={formatCurlPath(initialT, 'right')}
              opacity={
                initialT <= 0.25
                  ? (initialT / 0.25) * 0.3
                  : 0.3 + ((initialT - 0.25) / 0.75) * (cfg.curlOpacity - 0.3)
              }
              fill={`url(#${curlRightId})`}
            />
          )}

          {/* Bottom-Left Curled Flap */}
          {showLeftFlap && (
            <path
              ref={curlLeftPathRef}
              data-curl-flap="left"
              d={formatCurlPath(initialT, 'left')}
              opacity={
                initialT <= 0.25
                  ? (initialT / 0.25) * 0.3
                  : 0.3 + ((initialT - 0.25) / 0.75) * (cfg.curlOpacity - 0.3)
              }
              fill={`url(#${curlLeftId})`}
            />
          )}
        </svg>

        {/* Note Typography & Optional Footer Layer */}
        <div
          style={{
            position: 'relative',
            zIndex: 2,
            padding: `${cfg.padding}px`,
            color: cfg.textColor,
            textAlign: cfg.textAlign,
            width: '100%',
            height: '100%',
            boxSizing: 'border-box',
            pointerEvents: 'none',
            display: 'flex',
            flexDirection: 'column',
            justifyContent:
              footer && cfg.verticalAlign === 'center'
                ? 'center'
                : footer
                  ? 'space-between'
                  : cfg.verticalAlign,
            gap: footer && cfg.verticalAlign === 'center' ? '22px' : footer ? '12px' : undefined,
          }}
        >
          <div
            style={{
              flex: footer && cfg.verticalAlign !== 'center' ? 1 : undefined,
              minHeight: 0,
              display: 'flex',
              flexDirection: 'column',
              justifyContent:
                footer && cfg.verticalAlign !== 'center'
                  ? cfg.verticalAlign === 'flex-end'
                    ? 'flex-start'
                    : cfg.verticalAlign
                  : undefined,
              whiteSpace: 'pre-wrap',
              wordBreak: 'break-word',
              fontFamily: fontStackForSticky(cfg.fontPreset),
              fontWeight: cfg.fontWeight,
              fontSize: `${cfg.fontSize}px`,
              lineHeight: cfg.lineHeight,
              letterSpacing: `${cfg.letterSpacing}em`,
            }}
          >
            <div style={{ width: '100%' }}>
              {renderStickyQuoteText(
                cfg.text,
                highlightPhrase,
                cfg.theme,
                highlightColor,
              )}
            </div>
          </div>

          {footer && (
            <div
              style={{
                paddingRight:
                  cfg.curlSide === 'right' ? '22px' : cfg.curlSide === 'both' ? '14px' : '0px',
                paddingLeft: cfg.textAlign === 'left' ? '0px' : cfg.curlSide === 'left' ? '22px' : '0px',
                paddingBottom: '4px',
              }}
            >
              {footer}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default StickyNote;
