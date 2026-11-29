# Interactive Tri-Fold 3D Letter — Complete Standalone Guide & Code

A zero-dependency React + TypeScript tri-fold 3D letter component with A4 paper geometry (`210 × 297` mm), damped-spring staggered unfolding (`p1` → `p3`), refold sequencing (`p3` → `p1`), directional per-face lighting, middle-panel cast shadows, fractal-noise paper grain, faint 3D ink bleed-through on the folded back face, RAF-lerped hover tilt, keyboard accessibility (`Enter`/`Space`/`Esc`/arrows), and automatic multi-sheet pagination.

---

## 1. Prerequisites & Fonts

- **React 18+** (`react` only — no animation libraries or WebGL required)
- **Tailwind CSS** (used only for the optional multi-sheet pagination bar and your host page controls)
- **Google Fonts (`index.html` `<head>`):**

```html
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Caveat:wght@400;500;600&family=Patrick+Hand&display=swap"
  rel="stylesheet"
/>
```

---

## 2. Usage Example

```tsx
import { useState } from 'react';
import { FoldedLetter } from './letter/FoldedLetter';

export function LetterSection() {
  const [letterOpen, setLetterOpen] = useState(false);
  const [ink, setInk] = useState<'pen' | 'pencil' | 'marker'>('pen');

  return (
    <div className="flex flex-col items-center py-12">
      <div className="relative z-10 mb-6 flex items-center gap-2">
        <button
          type="button"
          onClick={() => setLetterOpen((o) => !o)}
          className="rounded-full border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-medium text-stone-700"
        >
          {letterOpen ? 'Fold Letter Back' : 'Unfold Letter'}
        </button>

        <div className="inline-flex rounded-full border border-stone-200 bg-white p-0.5 text-xs">
          {(['pen', 'pencil', 'marker'] as const).map((mode) => (
            <button
              key={mode}
              type="button"
              onClick={() => setInk(mode)}
              className={`rounded-full px-3 py-1 capitalize ${
                ink === mode ? 'bg-stone-800 text-white' : 'text-stone-500'
              }`}
            >
              {mode}
            </button>
          ))}
        </div>
      </div>

      <FoldedLetter
        width={380}
        ink={ink}
        open={letterOpen}
        onOpenChange={setLetterOpen}
        body={`Hello from your portfolio,

Write multiple paragraphs separated by blank lines.
Long letters automatically paginate into additional A4 sheets.

Best,
Your Name`}
      />
    </div>
  );
}
```

### Props Reference

| Prop | Type | Default | Description |
| --- | --- | --- | --- |
| `body` | `string` | Sample `"San Jose, 2026"` story | Paragraphs separated by `\n\n`, line breaks preserved |
| `width` | `number` | `410` | Sheet width in px (height follows A4 `210:297` ratio) |
| `defaultOpen` | `boolean` | `false` | Initial open state when uncontrolled |
| `open` | `boolean` | `undefined` | Controlled open state |
| `onOpenChange` | `(open: boolean) => void` | `undefined` | Callback fired on unfold/refold |
| `ink` | `'pen' \| 'pencil' \| 'marker'` | `'pen'` | Ink pigment and weight preset |
| `paperColor` | `string` | `'#f5f1e6'` | Warm archival stationery base color |
| `fontScale` | `number` | `1` | Handwritten font size multiplier |

---

## 3. Complete Component Source (`src/letter/FoldedLetter.tsx`)

```tsx
import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';

export interface FoldedLetterProps {
  /** Letter text (paragraphs separated by blank lines, lines separated by \n) */
  body?: string;
  /** Width of the letter in pixels (height follows A4 210:297 ratio) */
  width?: number;
  /** Whether the letter starts unfolded */
  defaultOpen?: boolean;
  /** Ink style for the handwritten text */
  ink?: 'pen' | 'pencil' | 'marker';
  /** Paper base color */
  paperColor?: string;
  /** Font size scale multiplier */
  fontScale?: number;
  /** Controlled open state (optional) */
  open?: boolean;
  /** Callback when open state changes */
  onOpenChange?: (open: boolean) => void;
}

export const DEFAULT_LETTER_BODY = `San Jose, 2026

I could have gone to New York for grad school,
but Savannah offered a bigger scholarship, so I went south.
Life slowed down there. For two years, my mind was quiet.

I still kept my old promise to Dasha.
Ever since Hamburg, I had told her I would take her to New York.
In December 2024, freezing wind and all, we finally went.

Then California called.
Five big boxes packed into the car, the car shipped west,
Georgia plate still on the back.

Zihan`;

// Exact A4 proportions (mm) from z1han reference
const PAPER_SPEC = {
  w: 210,
  h: 297,
  fold: 99,
  color: '#f5f1e6',
  padX: 0.07,
  padTop: 14,
  padBottom: 12,
  lh: 1.42,
} as const;

const FOLDED_ANGLES = { p1: -180, p3: 180 } as const;
const RESTING_CREASE = { p1: -4, p3: 3 } as const;

// Staggered fold timings matching z1han: unfold p1->p3 with spring; refold p3->p1 cleanly
const UNFOLD_SCHEDULE = { p1: [0, 600], p3: [320, 920] } as const;
const REFOLD_SCHEDULE = { p3: [0, 380], p1: [160, 580] } as const;

const INK_STYLES: Record<NonNullable<FoldedLetterProps['ink']>, { color: string; weight: number }> = {
  pencil: { color: 'rgba(64, 64, 70, 0.85)', weight: 400 },
  pen: { color: '#26303d', weight: 400 },
  marker: { color: '#1b1b1d', weight: 600 },
};

const PAPER_GRAIN_URI = `url("data:image/svg+xml,${encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .35  0 0 0 0 .32  0 0 0 0 .28  0 0 0 .9 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>"
)}")`;

// Normalized directional light vector from z1han reference: [-0.25, -0.55, 0.8]
const LIGHT_DIR = (() => {
  const x = -0.25;
  const y = -0.55;
  const z = 0.8;
  const len = Math.hypot(x, y, z);
  return [x / len, y / len, z / len] as const;
})();

const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Damped spring easing curve matching z1han's B(0.72) */
function createDampedSpring(damping = 0.72) {
  const omega = 5.5 / damping;
  const wd = omega * Math.sqrt(Math.max(1e-6, 1 - damping * damping));
  const raw =
    damping >= 1
      ? (t: number) => 1 - (1 + omega * t) * Math.exp(-omega * t)
      : (t: number) =>
          1 -
          Math.exp(-damping * omega * t) *
            (Math.cos(wd * t) + ((damping * omega) / wd) * Math.sin(wd * t));
  const endVal = raw(1);
  return (t: number) => {
    const u = clamp(t, 0, 1);
    return raw(u) + (1 - endVal) * u;
  };
}

function easeInOutCubic(t: number): number {
  const u = clamp(t, 0, 1);
  return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
}

const unfoldSpring = createDampedSpring(0.72);

/** Computes directional face lighting matching pretty-356.js lines 3180-3184 */
function computeFaceShading(angleDeg: number) {
  const rad = (angleDeg * Math.PI) / 180;
  let ny = -Math.sin(rad);
  let nz = Math.cos(rad);
  const backFacing = nz < 0;
  if (backFacing) {
    ny = -ny;
    nz = -nz;
  }
  const intensity = clamp((ny * LIGHT_DIR[1] + nz * LIGHT_DIR[2]) / LIGHT_DIR[2], 0.25, 1.3);
  const darkOpacity = intensity < 1 ? (1 - intensity) * 0.32 : 0;
  const lightOpacity = intensity > 1 ? (intensity - 1) * 0.45 : 0;
  return {
    backOpacity: backFacing ? 0.93 : 0,
    darkOpacity,
    lightOpacity,
  };
}

/** Split body text into pages based on A4 letter sheet line capacity */
function paginateLetter(body: string, widthPx: number, fontScale: number): string[] {
  const paragraphs = body.trim().split(/\n\s*\n/);
  const scale = widthPx / PAPER_SPEC.w;
  const fullHeight = PAPER_SPEC.h * scale;
  const padTop = PAPER_SPEC.padTop * scale;
  const padBottom = PAPER_SPEC.padBottom * scale;
  const padX = PAPER_SPEC.padX * widthPx;
  const fontSize = Math.max(12.5, Number((18.5 * (widthPx / 420) * fontScale).toFixed(1)));
  const lineHeight = fontSize * PAPER_SPEC.lh;
  const usableWidth = widthPx - padX * 2;
  const avgCharWidth = fontSize * 0.41;
  const charsPerLine = Math.max(20, Math.floor(usableWidth / avgCharWidth));
  const usableHeight = fullHeight - padTop - padBottom;
  const maxLinesPerSheet = Math.max(10, Math.floor(usableHeight / lineHeight));

  const pages: string[] = [];
  let currentParagraphs: string[] = [];
  let usedLines = 0;

  for (const para of paragraphs) {
    const rawLines = para.split('\n');
    let paraLines = 0;
    for (const line of rawLines) {
      paraLines += Math.max(1, Math.ceil(line.length / charsPerLine));
    }
    const spacerLines = currentParagraphs.length > 0 ? 0.52 : 0;

    if (currentParagraphs.length > 0 && usedLines + spacerLines + paraLines > maxLinesPerSheet) {
      pages.push(currentParagraphs.join('\n\n'));
      currentParagraphs = [para];
      usedLines = paraLines;
    } else {
      currentParagraphs.push(para);
      usedLines += spacerLines + paraLines;
    }
  }

  if (currentParagraphs.length > 0) {
    pages.push(currentParagraphs.join('\n\n'));
  }

  return pages.length > 0 ? pages : [body];
}

interface SheetTextProps {
  text: string;
  width: number;
  inkStyle: { color: string; weight: number };
  fontScale: number;
  interactive: boolean;
}

function SheetText({ text, width, inkStyle, fontScale, interactive }: SheetTextProps) {
  const scale = width / PAPER_SPEC.w;
  const padX = PAPER_SPEC.padX * width;
  const padTop = PAPER_SPEC.padTop * scale;
  const padBottom = PAPER_SPEC.padBottom * scale;
  const fontSize = Math.max(12.5, Number((18.5 * (width / 420) * fontScale).toFixed(1)));
  const paragraphs = useMemo(() => text.split(/\n\s*\n/), [text]);

  return (
    <div
      style={{
        width,
        height: width * (PAPER_SPEC.h / PAPER_SPEC.w),
        padding: `${padTop}px ${padX}px ${padBottom}px`,
        boxSizing: 'border-box',
        fontFamily: '"Patrick Hand", "Caveat", "Bradley Hand", "Segoe Print", cursive, sans-serif',
        fontSize,
        lineHeight: PAPER_SPEC.lh,
        fontWeight: inkStyle.weight,
        color: inkStyle.color,
        letterSpacing: '0.008em',
        userSelect: interactive ? 'text' : 'none',
        WebkitUserSelect: interactive ? 'text' : 'none',
      }}
    >
      {paragraphs.map((para, idx) => (
        <p
          key={idx}
          style={{
            margin: idx === 0 ? 0 : `${fontSize * 0.72}px 0 0`,
            whiteSpace: 'pre-line',
          }}
        >
          {para}
        </p>
      ))}
    </div>
  );
}

interface PanelOverlaysProps {
  paperColor: string;
}

function PanelOverlays({ paperColor }: PanelOverlaysProps) {
  return (
    <>
      {/* Back face cover at 0.93 opacity lets ~7% real inverted ink bleed faintly through */}
      <div
        data-face="back"
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: paperColor,
          opacity: 0,
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: PAPER_GRAIN_URI,
            opacity: 0.24,
            mixBlendMode: 'multiply',
          }}
        />
        {/* Crisp top fold edge highlight when folded */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background:
              'linear-gradient(155deg, rgba(255,255,255,0.28) 0%, rgba(255,255,255,0) 48%, rgba(60,48,32,0.06) 100%)',
          }}
        />
      </div>
      <div
        data-face="dark"
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: '#1b1a17',
          opacity: 0,
          pointerEvents: 'none',
        }}
      />
      <div
        data-face="light"
        aria-hidden
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: '#ffffff',
          opacity: 0,
          pointerEvents: 'none',
        }}
      />
    </>
  );
}

export function FoldedLetter({
  body = DEFAULT_LETTER_BODY,
  width = 410,
  defaultOpen = false,
  ink = 'pen',
  paperColor = PAPER_SPEC.color,
  fontScale = 1,
  open: controlledOpen,
  onOpenChange,
}: FoldedLetterProps) {
  const [internalOpen, setInternalOpen] = useState(defaultOpen);
  const isControlled = controlledOpen !== undefined;
  const isOpen = isControlled ? controlledOpen : internalOpen;

  const [sheetIndex, setSheetIndex] = useState(0);

  const stageRef = useRef<HTMLDivElement>(null);
  const tiltRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const p1Ref = useRef<HTMLDivElement>(null);
  const p2Ref = useRef<HTMLDivElement>(null);
  const p3Ref = useRef<HTMLDivElement>(null);
  const castRef = useRef<HTMLDivElement>(null);

  // Direct DOM animation refs (zero React re-renders during fold/unfold/hover)
  const anglesRef = useRef<{ p1: number; p3: number }>(
    defaultOpen ? { ...RESTING_CREASE } : { ...FOLDED_ANGLES }
  );
  const layoutProgressRef = useRef<number>(defaultOpen ? 1 : 0);
  const isAnimatingRef = useRef(false);
  const prevOpenRef = useRef(isOpen);
  const foldRafRef = useRef<number | null>(null);

  const hoverTargetRef = useRef({ rx: 0, ry: 0, lift: 0, hovered: false });
  const hoverCurrentRef = useRef({ rx: 0, ry: 0, lift: 0 });
  const hoverRafRef = useRef<number | null>(null);

  const pages = useMemo(() => paginateLetter(body, width, fontScale), [body, width, fontScale]);
  const totalPages = pages.length;
  const safeSheetIndex = Math.min(sheetIndex, totalPages - 1);
  const currentText = pages[safeSheetIndex] ?? '';

  const panelHeight = Math.round(width * (PAPER_SPEC.fold / PAPER_SPEC.w));
  const fullHeight = panelHeight * 3;
  const stagePad = 24;
  const perspectivePx = (3 * width).toFixed(0);
  const inkStyle = INK_STYLES[ink];
  const extraSheets = Math.min(2, totalPages - 1 - safeSheetIndex);

  const setOpenState = useCallback(
    (next: boolean) => {
      if (!isControlled) {
        setInternalOpen(next);
      }
      onOpenChange?.(next);
    },
    [isControlled, onOpenChange]
  );

  const applyTiltTransform = useCallback(() => {
    const el = tiltRef.current;
    if (!el) return;
    const { rx, ry, lift } = hoverCurrentRef.current;
    const baseTiltZ = -1.2 * (1 - layoutProgressRef.current);
    el.style.transform = `perspective(${perspectivePx}px) rotateZ(${baseTiltZ.toFixed(3)}deg) rotateX(${rx.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg) translate3d(0, ${lift.toFixed(2)}px, 0)`;
  }, [perspectivePx]);

  const applyFoldTransforms = useCallback(() => {
    const { p1, p3 } = anglesRef.current;
    const lp = layoutProgressRef.current;

    // 1. Monotone container height + sheet Y translation (always keeps folded packet centered cleanly)
    if (stageRef.current) {
      const h = panelHeight + (fullHeight - panelHeight) * lp + stagePad * 2;
      stageRef.current.style.height = `${h.toFixed(1)}px`;
    }
    if (sheetRef.current) {
      const shiftY = -panelHeight * (1 - lp) + stagePad;
      sheetRef.current.style.transform = `translate3d(0, ${shiftY.toFixed(2)}px, 0)`;
    }

    // 2. Per-panel CSS perspective(3*w) rotateX + directional shading (no preserve-3d Z-fighting)
    const updatePanel = (el: HTMLDivElement | null, angle: number) => {
      if (!el) return;
      el.style.transform = `perspective(${perspectivePx}px) rotateX(${angle.toFixed(2)}deg)`;
      const shade = computeFaceShading(angle);
      const backEl = el.querySelector<HTMLElement>(':scope > [data-face="back"]');
      const darkEl = el.querySelector<HTMLElement>(':scope > [data-face="dark"]');
      const lightEl = el.querySelector<HTMLElement>(':scope > [data-face="light"]');
      if (backEl) backEl.style.opacity = shade.backOpacity.toFixed(3);
      if (darkEl) darkEl.style.opacity = shade.darkOpacity.toFixed(3);
      if (lightEl) lightEl.style.opacity = shade.lightOpacity.toFixed(3);
    };

    updatePanel(p1Ref.current, p1);
    updatePanel(p3Ref.current, p3);

    // 3. Cast shadow from p1 flap onto middle panel p2
    if (castRef.current) {
      const cast = Math.abs(Math.sin((p1 * Math.PI) / 180)) * (p1 > -150 ? 1 : 0);
      castRef.current.style.opacity = (0.9 * cast).toFixed(3);
    }

    // 4. Crisp desk drop shadows cleanly interpolated without popping
    const openShadow = lp > 0.5;
    if (p2Ref.current) {
      p2Ref.current.style.boxShadow = openShadow
        ? '0 14px 36px -10px rgba(32, 26, 18, 0.16), 0 4px 12px -4px rgba(32, 26, 18, 0.08)'
        : '0 16px 32px -10px rgba(32, 26, 18, 0.2), 0 4px 12px -4px rgba(32, 26, 18, 0.1)';
    }

    applyTiltTransform();
  }, [applyTiltTransform, fullHeight, panelHeight, perspectivePx]);

  // Initial synchronous positioning before paint
  useLayoutEffect(() => {
    applyFoldTransforms();
  }, [applyFoldTransforms, currentText]);

  // Fold / Unfold animation loop
  useEffect(() => {
    if (prevOpenRef.current === isOpen) return;
    prevOpenRef.current = isOpen;

    if (foldRafRef.current !== null) {
      cancelAnimationFrame(foldRafRef.current);
      foldRafRef.current = null;
    }

    const targetAngles = isOpen ? RESTING_CREASE : FOLDED_ANGLES;
    const targetLayout = isOpen ? 1 : 0;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      anglesRef.current = { ...targetAngles };
      layoutProgressRef.current = targetLayout;
      isAnimatingRef.current = false;
      applyFoldTransforms();
      return;
    }

    const startAngles = { ...anglesRef.current };
    const startLayout = layoutProgressRef.current;
    const schedule = isOpen ? UNFOLD_SCHEDULE : REFOLD_SCHEDULE;
    const ease = isOpen ? unfoldSpring : easeInOutCubic;
    const totalDuration = Math.max(schedule.p1[1], schedule.p3[1]);
    const layoutDuration = isOpen ? 600 : 560;
    const t0 = performance.now();

    isAnimatingRef.current = true;
    // Gently center tilt during fold/unfold so cursor movement never fights the hinge
    hoverTargetRef.current = { rx: 0, ry: 0, lift: 0, hovered: false };

    const tick = (now: number) => {
      const elapsed = now - t0;

      const u1 = clamp((elapsed - schedule.p1[0]) / (schedule.p1[1] - schedule.p1[0]), 0, 1);
      const u3 = clamp((elapsed - schedule.p3[0]) / (schedule.p3[1] - schedule.p3[0]), 0, 1);

      anglesRef.current.p1 = startAngles.p1 + (targetAngles.p1 - startAngles.p1) * ease(u1);
      anglesRef.current.p3 = startAngles.p3 + (targetAngles.p3 - startAngles.p3) * ease(u3);

      const uLayout = clamp(elapsed / layoutDuration, 0, 1);
      layoutProgressRef.current = startLayout + (targetLayout - startLayout) * easeInOutCubic(uLayout);

      applyFoldTransforms();

      if (elapsed < totalDuration) {
        foldRafRef.current = requestAnimationFrame(tick);
      } else {
        anglesRef.current = { ...targetAngles };
        layoutProgressRef.current = targetLayout;
        isAnimatingRef.current = false;
        applyFoldTransforms();
        foldRafRef.current = null;
      }
    };

    foldRafRef.current = requestAnimationFrame(tick);

    return () => {
      if (foldRafRef.current !== null) {
        cancelAnimationFrame(foldRafRef.current);
        foldRafRef.current = null;
      }
      isAnimatingRef.current = false;
    };
  }, [applyFoldTransforms, isOpen]);

  // Smooth RAF lerp loop for hover tilt (runs only while settling toward target)
  const ensureHoverLoop = useCallback(() => {
    if (hoverRafRef.current !== null) return;
    const step = () => {
      const cur = hoverCurrentRef.current;
      const tgt = hoverTargetRef.current;
      const lerp = 0.16;
      cur.rx += (tgt.rx - cur.rx) * lerp;
      cur.ry += (tgt.ry - cur.ry) * lerp;
      cur.lift += (tgt.lift - cur.lift) * lerp;

      applyTiltTransform();

      const done =
        Math.abs(tgt.rx - cur.rx) < 0.01 &&
        Math.abs(tgt.ry - cur.ry) < 0.01 &&
        Math.abs(tgt.lift - cur.lift) < 0.02;

      if (done) {
        cur.rx = tgt.rx;
        cur.ry = tgt.ry;
        cur.lift = tgt.lift;
        applyTiltTransform();
        hoverRafRef.current = null;
      } else {
        hoverRafRef.current = requestAnimationFrame(step);
      }
    };
    hoverRafRef.current = requestAnimationFrame(step);
  }, [applyTiltTransform]);

  useEffect(() => {
    return () => {
      if (hoverRafRef.current !== null) {
        cancelAnimationFrame(hoverRafRef.current);
      }
    };
  }, []);

  // Escape & arrow keyboard shortcuts when open
  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenState(false);
      } else if (e.key === 'ArrowRight' && totalPages > 1) {
        setSheetIndex((s) => Math.min(totalPages - 1, s + 1));
      } else if (e.key === 'ArrowLeft' && totalPages > 1) {
        setSheetIndex((s) => Math.max(0, s - 1));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, setOpenState, totalPages]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isAnimatingRef.current) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = clamp((e.clientX - rect.left) / rect.width - 0.5, -0.5, 0.5);
    const ny = clamp((e.clientY - rect.top) / rect.height - 0.5, -0.5, 0.5);
    const maxTilt = isOpen ? 2.4 : 5.5;
    hoverTargetRef.current = {
      rx: -ny * maxTilt,
      ry: nx * maxTilt,
      lift: isOpen ? 0 : -4,
      hovered: true,
    };
    ensureHoverLoop();
  };

  const handleMouseLeave = () => {
    hoverTargetRef.current = { rx: 0, ry: 0, lift: 0, hovered: false };
    ensureHoverLoop();
  };

  const panelBaseStyle: React.CSSProperties = {
    position: 'absolute',
    left: 0,
    width,
    height: panelHeight,
    overflow: 'hidden',
    backgroundColor: paperColor,
    backfaceVisibility: 'visible',
    boxSizing: 'border-box',
    borderLeft: '1px solid rgba(140, 125, 102, 0.16)',
    borderRight: '1px solid rgba(140, 125, 102, 0.16)',
    pointerEvents: 'auto',
    cursor: 'pointer',
  };

  return (
    <div className="flex w-full flex-col items-center select-none">
      {/* Stage: exact folded-to-unfolded height smoothly animated via RAF */}
      <div
        ref={stageRef}
        className="relative flex w-full justify-center"
        style={{
          height: (defaultOpen ? fullHeight : panelHeight) + stagePad * 2,
          overflow: 'visible',
          pointerEvents: 'none',
        }}
      >
        <div
          role="button"
          tabIndex={0}
          aria-label={isOpen ? 'Fold letter back into tri-fold packet' : 'Click to unfold letter'}
          aria-expanded={isOpen}
          onClick={() => setOpenState(!isOpen)}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              setOpenState(!isOpen);
            }
          }}
          onMouseMove={handleMouseMove}
          onMouseLeave={handleMouseLeave}
          style={{
            position: 'relative',
            width,
            height: '100%',
            outline: 'none',
            pointerEvents: 'none',
          }}
        >
          {/* Mouse tilt wrapper */}
          <div
            ref={tiltRef}
            style={{
              position: 'relative',
              width,
              height: '100%',
              transformOrigin: '50% 50%',
              willChange: 'transform',
              pointerEvents: 'none',
            }}
          >
            {/* Full 3-panel A4 sheet container positioned smoothly via translate3d */}
            <div
              ref={sheetRef}
              style={{
                position: 'relative',
                width,
                height: fullHeight,
                willChange: 'transform',
                pointerEvents: 'none',
              }}
            >
              {/* Extra sheet peek stack behind when multi-page and open */}
              {isOpen &&
                Array.from({ length: extraSheets }).map((_, idx) => {
                  const offset = idx + 1;
                  return (
                    <div
                      key={offset}
                      aria-hidden
                      style={{
                        position: 'absolute',
                        top: offset * 5,
                        left: offset * 6,
                        width,
                        height: fullHeight,
                        backgroundColor: paperColor,
                        borderRadius: 2,
                        boxShadow: '0 2px 8px rgba(40, 32, 20, 0.08)',
                        border: '1px solid rgba(140, 125, 102, 0.14)',
                        transform: `rotate(${offset % 2 === 0 ? -0.8 : 0.8}deg)`,
                        zIndex: 0,
                        pointerEvents: 'none',
                      }}
                    />
                  );
                })}

              {/* MIDDLE PANEL (p2 - zIndex 1, anchored base at top: panelHeight) */}
              <div
                ref={p2Ref}
                style={{
                  ...panelBaseStyle,
                  top: panelHeight,
                  zIndex: 1,
                }}
              >
                <div style={{ position: 'absolute', top: -panelHeight, left: 0, width, height: fullHeight }}>
                  <SheetText
                    text={currentText}
                    width={width}
                    inkStyle={inkStyle}
                    fontScale={fontScale}
                    interactive={isOpen}
                  />
                </div>
                <div
                  aria-hidden
                  style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundImage: PAPER_GRAIN_URI,
                    opacity: 0.22,
                    mixBlendMode: 'multiply',
                    pointerEvents: 'none',
                  }}
                />
                {/* Top & bottom fold crease shading */}
                <div
                  aria-hidden
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: 0,
                    height: Math.round(panelHeight * 0.06),
                    background: 'linear-gradient(180deg, rgba(0, 0, 0, 0.06), rgba(0, 0, 0, 0))',
                    pointerEvents: 'none',
                  }}
                />
                <div
                  aria-hidden
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: 0,
                    height: Math.round(panelHeight * 0.06),
                    background: 'linear-gradient(0deg, rgba(0, 0, 0, 0.05), rgba(0, 0, 0, 0))',
                    pointerEvents: 'none',
                  }}
                />
                {/* Dynamic cast shadow from p1 flap */}
                <div
                  ref={castRef}
                  data-cast=""
                  aria-hidden
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: 0,
                    height: Math.round(panelHeight * 0.45),
                    opacity: 0,
                    background: 'linear-gradient(180deg, rgba(40, 32, 20, 0.16), rgba(40, 32, 20, 0))',
                    pointerEvents: 'none',
                  }}
                />
              </div>

              {/* BOTTOM PANEL (p3 - zIndex 2, hinges around top seam 50% 0) */}
              <div
                ref={p3Ref}
                data-fold="p3"
                style={{
                  ...panelBaseStyle,
                  top: panelHeight * 2,
                  zIndex: 2,
                  transformOrigin: '50% 0',
                  borderBottom: '1px solid rgba(140, 125, 102, 0.18)',
                  borderBottomLeftRadius: 2,
                  borderBottomRightRadius: 2,
                  willChange: 'transform',
                }}
              >
                <div style={{ position: 'absolute', top: -panelHeight * 2, left: 0, width, height: fullHeight }}>
                  <SheetText
                    text={currentText}
                    width={width}
                    inkStyle={inkStyle}
                    fontScale={fontScale}
                    interactive={isOpen}
                  />
                </div>
                <div
                  aria-hidden
                  style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundImage: PAPER_GRAIN_URI,
                    opacity: 0.22,
                    mixBlendMode: 'multiply',
                    pointerEvents: 'none',
                  }}
                />
                <div
                  aria-hidden
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    top: 0,
                    height: Math.round(panelHeight * 0.05),
                    background: 'linear-gradient(180deg, rgba(0, 0, 0, 0.06), rgba(0, 0, 0, 0))',
                    pointerEvents: 'none',
                  }}
                />
                <PanelOverlays paperColor={paperColor} />
              </div>

              {/* TOP PANEL (p1 - zIndex 3, hinges around bottom seam 50% 100%) */}
              <div
                ref={p1Ref}
                data-fold="p1"
                style={{
                  ...panelBaseStyle,
                  top: 0,
                  zIndex: 3,
                  transformOrigin: '50% 100%',
                  borderTop: '1px solid rgba(140, 125, 102, 0.18)',
                  borderTopLeftRadius: 2,
                  borderTopRightRadius: 2,
                  willChange: 'transform',
                }}
              >
                <div style={{ position: 'absolute', top: 0, left: 0, width, height: fullHeight }}>
                  <SheetText
                    text={currentText}
                    width={width}
                    inkStyle={inkStyle}
                    fontScale={fontScale}
                    interactive={isOpen}
                  />
                </div>
                <div
                  aria-hidden
                  style={{
                    position: 'absolute',
                    inset: 0,
                    backgroundImage: PAPER_GRAIN_URI,
                    opacity: 0.22,
                    mixBlendMode: 'multiply',
                    pointerEvents: 'none',
                  }}
                />
                <div
                  aria-hidden
                  style={{
                    position: 'absolute',
                    left: 0,
                    right: 0,
                    bottom: 0,
                    height: Math.round(panelHeight * 0.05),
                    background: 'linear-gradient(0deg, rgba(0, 0, 0, 0.05), rgba(0, 0, 0, 0))',
                    pointerEvents: 'none',
                  }}
                />
                <PanelOverlays paperColor={paperColor} />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Multi-sheet pagination controls (only if text overflows 1 sheet) */}
      {isOpen && totalPages > 1 && (
        <div
          className="mt-3 flex items-center gap-3 text-xs text-stone-500"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            disabled={safeSheetIndex === 0}
            onClick={() => setSheetIndex((s) => Math.max(0, s - 1))}
            className="cursor-pointer rounded-full border border-stone-200 bg-white px-3 py-1 transition hover:border-stone-300 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Prev sheet
          </button>
          <span className="tabular-nums">
            Sheet {safeSheetIndex + 1} / {totalPages}
          </span>
          <button
            type="button"
            disabled={safeSheetIndex >= totalPages - 1}
            onClick={() => setSheetIndex((s) => Math.min(totalPages - 1, s + 1))}
            className="cursor-pointer rounded-full border border-stone-200 bg-white px-3 py-1 transition hover:border-stone-300 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next sheet
          </button>
        </div>
      )}
    </div>
  );
}
```
