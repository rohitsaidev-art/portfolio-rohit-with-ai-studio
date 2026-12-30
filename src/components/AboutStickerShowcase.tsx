import { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { motion, useInView, useReducedMotion } from 'motion/react';
import { ChevronRight } from 'lucide-react';
import { SITE_CONFIG } from '../data/site';
import { DesignerPortrait } from './DesignerPortrait';
import { HandDrawnDoodleIcon } from './LocalTimeClock';
import { MomentDoodleIcon } from '../data/lifeMomentNotes';
import { playBookThudSoft, playStickerPasteSoft } from '../utils/soundEngine';

/**
 * Measures every child SVG geometry element's exact path length and genuinely
 * draws each vector stroke on hover (len -> 0) instead of guessing dasharray.
 */
function DrawStrokeIcon({
  active,
  delay,
  children,
}: {
  active: boolean;
  delay: number;
  children: React.ReactNode;
}) {
  const wrapRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const shapes = el.querySelectorAll<SVGGeometryElement>(
      'path, circle, ellipse, rect, polyline, polygon, line',
    );
    shapes.forEach((shape, i) => {
      let len = 80;
      try {
        if (typeof shape.getTotalLength === 'function') {
          len = Math.max(1, shape.getTotalLength());
        }
      } catch {
        // Fallback length
      }
      shape.style.strokeDasharray = `${len}`;
      shape.style.transitionProperty = 'stroke-dashoffset, opacity';
      shape.style.transitionDuration = active ? '0.62s' : '0.28s';
      shape.style.transitionTimingFunction = 'cubic-bezier(0.22, 1, 0.36, 1)';
      shape.style.transitionDelay = active ? `${Math.round((delay + i * 0.04) * 1000)}ms` : '0ms';
      if (active) {
        shape.style.strokeDashoffset = '0';
        shape.style.opacity = '1';
      } else {
        shape.style.strokeDashoffset = `${len}`;
        shape.style.opacity = '0';
      }
    });
  }, [active, delay]);

  return (
    <div ref={wrapRef} className="flex h-7 w-7 items-center justify-center">
      {children}
    </div>
  );
}

/**
 * Intentional, organically clustered portrait hover doodles:
 * - In V3 Hybrid: Wave 1 (odd indices) eases out first; Wave 2 (even indices)
 *   path-draws in staggered beats (2 → 1 → 2 → 1 → 2) finishing inside ~2.2s.
 * - V3 color ratio: mostly blue (#3B6FD4), few gray (#71717A / #7C7C84),
 *   very few warm orange (#C2833E, just 2 icons).
 * - Soft blur applied ONLY to the 2 icons sitting directly near the right-side copy gap.
 */
const HYBRID_DRAW_DELAYS: Record<string, number> = {
  // Pair A (draw together after V1 icons settle)
  paw: 0.52,
  spark: 0.52,
  // Solo
  wave: 0.78,
  // Pair B
  bowl: 0.98,
  pin: 0.98,
  // Solo
  moon: 1.24,
  // Pair C
  glass: 1.42,
  brush: 1.42,
  // Final solo
  bolt: 1.66,
};

const HYBRID_BLUE_IDS = new Set([
  'paw',
  'wave',
  'coffee',
  'pin',
  'plane',
  'moon',
  'mic',
  'spark',
  'camera',
  'heart',
]);
const HYBRID_ORANGE_IDS = new Set(['sun', 'bolt']);
const PORTRAIT_POP_DOODLES: {
  id: string;
  x: number;
  y: number;
  rotate: number;
  color: string;
  delay: number;
  blur?: boolean;
  anim: { x?: number[]; y?: number[]; rotate?: number[]; scale?: number[] };
  render: () => React.ReactNode;
}[] = [
  // Top-left tight editorial pair
  {
    id: 'paw',
    x: -148,
    y: -158,
    rotate: -14,
    color: '#71717A',
    delay: 0.01,
    anim: { rotate: [-6, 8, -6], scale: [1, 1.08, 1] },
    render: () => <HandDrawnDoodleIcon kind="paw" />,
  },
  {
    id: 'sun',
    x: -108,
    y: -186,
    rotate: 8,
    color: '#C2833E', // ochre 1/2
    delay: 0.03,
    anim: { rotate: [0, 14, 0], scale: [0.97, 1.08, 0.97] },
    render: () => <MomentDoodleIcon kind="sun" />,
  },
  {
    id: 'bowl',
    x: -54,
    y: -198,
    rotate: -6,
    color: '#7C7C84',
    delay: 0.05,
    anim: { y: [0, -3, 0], rotate: [-4, 4, -4] },
    render: () => <HandDrawnDoodleIcon kind="bowl" />,
  },
  // Mid-left intentional cluster
  {
    id: 'coffee',
    x: -176,
    y: -78,
    rotate: -10,
    color: '#71717A',
    delay: 0.035,
    anim: { y: [0, -4, 0], rotate: [-4, 5, -4] },
    render: () => <HandDrawnDoodleIcon kind="coffee" />,
  },
  {
    id: 'wave',
    x: -152,
    y: -36,
    rotate: 4,
    color: '#3B6FD4', // blue 1/3
    delay: 0.055,
    anim: { x: [0, -3, 0], y: [0, 2, 0] },
    render: () => <MomentDoodleIcon kind="wave" />,
  },
  {
    id: 'pin',
    x: -188,
    y: 12,
    rotate: 12,
    color: '#7C7C84',
    delay: 0.065,
    anim: { rotate: [0, 12, 0], scale: [0.95, 1.07, 0.95] },
    render: () => <MomentDoodleIcon kind="pin" />,
  },
  {
    id: 'plane',
    x: -162,
    y: 62,
    rotate: 14,
    color: '#71717A',
    delay: 0.08,
    anim: { x: [0, 4, 0], y: [0, -3, 0] },
    render: () => <MomentDoodleIcon kind="plane" />,
  },
  // Bottom-left cluster
  {
    id: 'moon',
    x: -148,
    y: 142,
    rotate: -12,
    color: '#71717A',
    delay: 0.09,
    anim: { rotate: [-8, 6, -8], scale: [1, 1.06, 1] },
    render: () => <HandDrawnDoodleIcon kind="moon" />,
  },
  {
    id: 'mic',
    x: -102,
    y: 180,
    rotate: 8,
    color: '#7C7C84',
    delay: 0.1,
    anim: { rotate: [-4, 6, -4], y: [0, -3, 0] },
    render: () => <MomentDoodleIcon kind="mic" />,
  },
  {
    id: 'glass',
    x: -54,
    y: 196,
    rotate: -8,
    color: '#71717A',
    delay: 0.115,
    anim: { y: [0, -3, 0], rotate: [-5, 5, -5] },
    render: () => <MomentDoodleIcon kind="glass" />,
  },
  // Top-right pair (clean, NO blur — clear of paragraph!)
  {
    id: 'spark',
    x: 132,
    y: -168,
    rotate: 14,
    color: '#3B6FD4', // blue 2/3
    delay: 0.02,
    anim: { scale: [0.96, 1.13, 0.96], rotate: [0, 12, 0] },
    render: () => <HandDrawnDoodleIcon kind="spark" />,
  },
  {
    id: 'crown',
    x: 92,
    y: -194,
    rotate: 10,
    color: '#7C7C84',
    delay: 0.045,
    anim: { y: [0, -3, 0], rotate: [6, 14, 6] },
    render: () => <MomentDoodleIcon kind="crown" />,
  },
  // Right gap — ONLY these 2 icons touching the paragraph edge receive subtle blur
  {
    id: 'brush',
    x: 164,
    y: -52,
    rotate: -12,
    color: '#71717A',
    delay: 0.06,
    blur: true,
    anim: { rotate: [-9, 9, -9], y: [0, -3, 0] },
    render: () => <HandDrawnDoodleIcon kind="brush" />,
  },
  {
    id: 'camera',
    x: 168,
    y: 18,
    rotate: 8,
    color: '#7C7C84',
    delay: 0.08,
    blur: true,
    anim: { scale: [1, 1.09, 1], rotate: [-4, 5, -4] },
    render: () => <MomentDoodleIcon kind="camera" />,
  },
  // Bottom-right (clean, NO blur — below text baseline!)
  {
    id: 'bolt',
    x: 138,
    y: 146,
    rotate: 12,
    color: '#C2833E', // ochre 2/2
    delay: 0.1,
    anim: { y: [0, -4, 0], scale: [1, 1.1, 1] },
    render: () => <HandDrawnDoodleIcon kind="bolt" />,
  },
  {
    id: 'heart',
    x: 88,
    y: 184,
    rotate: -8,
    color: '#3B6FD4', // blue 3/3
    delay: 0.115,
    anim: { scale: [0.96, 1.09, 0.96], rotate: [-5, 5, -5] },
    render: () => <MomentDoodleIcon kind="heart" />,
  },
];

const LazyAboutJournalBook = lazy(() =>
  import('./AboutJournalBook').then((m) => ({
    default: m.AboutJournalBook,
  })),
);

/** Tactile sticker peel-and-paste stagger across the desk cluster (~0.08s → ~0.94s). */
const EASE_STICKER = [0.22, 1, 0.36, 1] as const;
const stickerDelay = (index: number) => 0.08 + 0.16 * index;
const captionDelay = (index: number) => stickerDelay(index) + 0.24;
/** Book launches from below right after all 4 watercolor stickers finish pressing down. */
const BOOK_DROP_DELAY = 0.96;

/** Module-level flag so the desk sticker/journal entrance plays strictly once per session. */
let hasPlayedAboutStickerEntrance = false;

interface StickerPieceProps {
  src: string;
  alt: string;
  imgClassName: string;
  initialRotate: number;
  delay: number;
  reducedMotion: boolean;
  skipEntrance: boolean;
  peelFromLeft?: boolean;
}

function StickerPiece({
  src,
  alt,
  imgClassName,
  initialRotate,
  delay,
  reducedMotion,
  skipEntrance,
  peelFromLeft = false,
}: StickerPieceProps) {
  return (
    <motion.div
      className="relative"
      style={{
        transformPerspective: 900,
        transformOrigin: peelFromLeft ? '18% 82%' : '82% 82%',
      }}
      initial={
        skipEntrance
          ? false
          : reducedMotion
            ? { opacity: 0 }
            : {
                scale: 1.16,
                rotateZ: initialRotate * 2.1 + (peelFromLeft ? -4.5 : 4.5),
                rotateX: 20,
                rotateY: peelFromLeft ? -11 : 11,
                opacity: 0,
                y: -26,
              }
      }
      whileInView={
        skipEntrance || reducedMotion
          ? { opacity: 1 }
          : {
              scale: [1.16, 0.985, 1],
              rotateZ: [initialRotate * 2.1 + (peelFromLeft ? -4.5 : 4.5), initialRotate * -0.18, 0],
              rotateX: [20, -2, 0],
              rotateY: [peelFromLeft ? -11 : 11, 0, 0],
              opacity: [0, 1, 1],
              y: [-26, 2, 0],
            }
      }
      viewport={{ once: true, amount: 0.2 }}
      transition={{
        duration: skipEntrance ? 0 : reducedMotion ? 0.24 : 0.42,
        times: reducedMotion ? undefined : [0, 0.72, 1],
        ease: EASE_STICKER,
        delay: skipEntrance || reducedMotion ? 0 : delay,
      }}
    >
      <img src={src} alt={alt} decoding="async" className={imgClassName} />
    </motion.div>
  );
}

interface CaptionLabelProps {
  text: string;
  delay: number;
  className?: string;
  skipEntrance: boolean;
}

function CaptionLabel({ text, delay, className = '', skipEntrance }: CaptionLabelProps) {
  return (
    <motion.span
      initial={skipEntrance ? false : { opacity: 0, filter: 'blur(2px)' }}
      whileInView={{ opacity: 1, filter: 'blur(0px)' }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: skipEntrance ? 0 : 0.32, delay: skipEntrance ? 0 : delay, ease: 'easeOut' }}
      style={{ fontFamily: '"Gochi Hand", cursive' }}
      className={`block text-[1rem] font-normal leading-[1.2] text-stone-500 ${className}`}
    >
      {text}
    </motion.span>
  );
}

interface AboutStickerShowcaseProps {
  bookVisible: boolean;
  bookTriggerRef: React.RefObject<HTMLDivElement | null>;
  onNavigate: (path: string) => void;
}

/**
 * 1:1 structural replica of the shreyaspatil.net About journal + watercolor
 * sticker desk layout:
 * - Book starts flat at rest, then after ~1s in viewport (or immediately when
 *   cursor enters the tight sticker-cluster proximity zone) levitates gently
 *   upward toward the viewer and cracks open ~22%, returning smoothly when leaving
 * - Pointer inside the sticker zone reacts with light/shadow/tilt
 * - Human-drawn offset felt-tip circle + thicker arc arrow nudged higher
 * - Concise editorial About portrait & write-up directly below
 */
const ENTRANCE_DUST_WISPS = [
  { x: -102, y: 12, dx: -34, dy: -6, s: 46, delay: 0.0 },
  { x: -58, y: 16, dx: -18, dy: 12, s: 52, delay: 0.02 },
  { x: -12, y: 18, dx: -2, dy: 18, s: 56, delay: 0.01 },
  { x: 34, y: 16, dx: 18, dy: 12, s: 50, delay: 0.025 },
  { x: 86, y: 12, dx: 34, dy: -4, s: 44, delay: 0.0 },
  { x: -116, y: -22, dx: -28, dy: -12, s: 36, delay: 0.03 },
  { x: 112, y: -20, dx: 28, dy: -10, s: 36, delay: 0.03 },
] as const;

export function AboutStickerShowcase({
  bookVisible,
  bookTriggerRef,
  onNavigate,
}: AboutStickerShowcaseProps) {
  const prefersReducedMotion = Boolean(useReducedMotion());
  const stickerStageRef = useRef<HTMLDivElement | null>(null);
  const stageInView = useInView(stickerStageRef, { once: true, amount: 0.22 });
  const [skipStickerEntrance] = useState<boolean>(() => hasPlayedAboutStickerEntrance);

  // Play autoplay-safe tactile sticker paste brushes & book touchdown thud strictly once in view
  useEffect(() => {
    if (!stageInView) return;
    const timers: number[] = [];
    if (!skipStickerEntrance && !prefersReducedMotion) {
      [0, 1, 2, 3].forEach((i) => {
        timers.push(
          window.setTimeout(() => playStickerPasteSoft(), Math.round((stickerDelay(i) + 0.16) * 1000)),
        );
      });
      timers.push(
        window.setTimeout(() => playBookThudSoft(), Math.round((BOOK_DROP_DELAY + 0.38) * 1000)),
      );
    }
    timers.push(
      window.setTimeout(() => {
        hasPlayedAboutStickerEntrance = true;
      }, 2200),
    );
    return () => timers.forEach((id) => window.clearTimeout(id));
  }, [stageInView, skipStickerEntrance, prefersReducedMotion]);

  const [inStickerProximity, setInStickerProximity] = useState(false);
  const [postCloseRequireFreshMove, setPostCloseRequireFreshMove] = useState(false);
  const [bookEngineReady, setBookEngineReady] = useState(false);
  const [entranceFallbackDone, setEntranceFallbackDone] = useState(false);
  const [isPortraitHovered, setIsPortraitHovered] = useState(false);
  const [doodleRevealMode, setDoodleRevealMode] = useState<'ease' | 'draw' | 'hybrid'>('hybrid');

  // Avoid dropping frames on localhost: allow WebGL shader compile to settle (or fallback after 1.1s)
  useEffect(() => {
    if (!stageInView) return;
    const t = window.setTimeout(() => setEntranceFallbackDone(true), 1100);
    return () => window.clearTimeout(t);
  }, [stageInView]);

  // Clear hover elevation whenever the user scrolls away so the book returns flat to rest
  useEffect(() => {
    if (!inStickerProximity) return;
    const onScroll = () => setInStickerProximity(false);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [inStickerProximity]);

  const handleBookClosed = () => {
    setInStickerProximity(false);
    setPostCloseRequireFreshMove(true);
  };

  const shouldStartBookDrop =
    skipStickerEntrance || (stageInView && (bookEngineReady || entranceFallbackDone));
  const shouldLevitate = inStickerProximity;

  return (
    <section
      aria-label="About Rohit Sai"
      className="relative z-20 overflow-x-clip bg-[var(--apple-bg)] pb-24 pt-40 sm:pb-32 sm:pt-48 lg:pb-36 lg:pt-52"
    >
      <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center justify-center px-4 sm:px-8">
        {/* Tight proximity zone hugging strictly the sticker collage + book */}
        <div
          ref={stickerStageRef}
          onMouseEnter={() => {
            if (!postCloseRequireFreshMove) setInStickerProximity(true);
          }}
          onMouseMove={() => {
            if (postCloseRequireFreshMove) setPostCloseRequireFreshMove(false);
            if (!inStickerProximity) setInStickerProximity(true);
          }}
          onMouseLeave={() => {
            setPostCloseRequireFreshMove(false);
            setInStickerProximity(false);
          }}
          className="relative px-4 py-3 md:px-6"
        >
          {/* Exact 800×320 isolate stage (1:1 geometry from shreyaspatil.net) */}
          <div className="isolate relative z-10 flex h-80 w-full items-center justify-center md:w-[800px] md:scale-[0.78] lg:scale-[0.94] xl:scale-100">
            {/* Subtle warm-stone landing dust burst underneath the book when entrance drop hits the desk */}
            {!skipStickerEntrance && !prefersReducedMotion && shouldStartBookDrop && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute left-1/2 bottom-0 z-10 -translate-x-1/2 md:-translate-x-[calc(50%+16px)]"
              >
                {ENTRANCE_DUST_WISPS.map((w, idx) => (
                  <motion.span
                    key={idx}
                    initial={{ opacity: 0, x: w.x, y: w.y, scale: 0.4 }}
                    animate={{
                      opacity: [0, 0.32, 0],
                      x: [w.x, w.x + w.dx * 0.65, w.x + w.dx],
                      y: [w.y, w.y + w.dy * 0.55 - 4, w.y + w.dy - 8],
                      scale: [0.4, 1.15, 1.55],
                    }}
                    transition={{
                      duration: 0.62,
                      times: [0, 0.22, 1],
                      delay:
                        (bookEngineReady ? Math.max(0.12, BOOK_DROP_DELAY - 0.35) : 0) +
                        0.42 +
                        w.delay,
                      ease: 'easeOut',
                    }}
                    style={{
                      width: w.s,
                      height: w.s,
                      marginLeft: -w.s / 2,
                      marginTop: -w.s / 2,
                      background:
                        'radial-gradient(circle, rgba(164,154,140,0.42) 0%, rgba(178,170,158,0.16) 45%, rgba(186,178,166,0) 76%)',
                    }}
                    className="absolute left-0 top-0 rounded-full"
                  />
                ))}
              </div>
            )}

            {/* Centerpiece — Calm smaller idle book (228×304) that lifts dramatically larger (~1.24×) on hover */}
            <motion.div
              ref={bookTriggerRef}
              style={{ willChange: 'transform, opacity' }}
              initial={
                skipStickerEntrance
                  ? false
                  : prefersReducedMotion
                    ? { opacity: 0 }
                    : {
                        opacity: 0,
                        y: 96,
                        scale: 1.12,
                        rotateZ: -3.2,
                      }
              }
              animate={
                shouldStartBookDrop
                  ? skipStickerEntrance || prefersReducedMotion
                    ? { opacity: 1, y: 0, scale: 1, rotateZ: 0 }
                    : {
                        opacity: [0, 1, 1, 1],
                        y: [96, -8, 3, 0],
                        scale: [1.12, 1.045, 0.986, 1],
                        rotateZ: [-3.2, 0.65, -0.18, 0],
                      }
                  : undefined
              }
              transition={{
                duration: skipStickerEntrance ? 0 : prefersReducedMotion ? 0.25 : 0.68,
                times: prefersReducedMotion ? undefined : [0, 0.56, 0.78, 1],
                delay:
                  skipStickerEntrance || prefersReducedMotion
                    ? 0
                    : bookEngineReady
                      ? Math.max(0.12, BOOK_DROP_DELAY - 0.35)
                      : 0,
                ease: prefersReducedMotion
                  ? 'easeOut'
                  : [
                      [0.18, 0.9, 0.32, 1],
                      [0.42, 0, 0.2, 1],
                      [0.22, 1, 0.36, 1],
                    ],
              }}
              className="relative z-20 md:-translate-x-4"
            >
              {bookVisible ? (
                <Suspense
                  fallback={
                    <div
                      aria-hidden="true"
                      className="h-[304px] w-[228px] rounded-[12px] bg-transparent"
                    />
                  }
                >
                  <LazyAboutJournalBook
                    collapsedWidth={228}
                    collapsedHeight={304}
                    caption=""
                    sectionRef={stickerStageRef}
                    restPeek={shouldLevitate ? 0.22 : 0}
                    levitate={shouldLevitate}
                    stickerDelayMs={skipStickerEntrance ? 260 : 1480}
                    onBookReady={() => setBookEngineReady(true)}
                    onBookClosed={handleBookClosed}
                  />
                </Suspense>
              ) : (
                <div
                  aria-hidden="true"
                  className="h-[304px] w-[228px] rounded-[12px] bg-transparent"
                />
              )}
            </motion.div>

            {/* Desktop/Tablet Sticker Layer (hidden on mobile < 768px) */}
            <div className="pointer-events-none contents select-none">
              {/* 1. Mission Peak — Far Left */}
              <div className="absolute top-1/2 left-0 hidden -translate-x-1/2 -translate-y-1/2 gap-2 md:flex">
                <StickerPiece
                  src="/images/stickers/ref-shreyas/mission-peak.webp"
                  alt="Mission Peak sticker"
                  imgClassName="z-[0] h-[400px] w-[400px] object-contain"
                  initialRotate={-2.4}
                  delay={stickerDelay(0)}
                  reducedMotion={prefersReducedMotion}
                  skipEntrance={skipStickerEntrance}
                  peelFromLeft
                />
                <div className="absolute top-20 left-[15%] whitespace-nowrap text-left text-stone-500">
                  <CaptionLabel text="Mission Peak" delay={captionDelay(0)} skipEntrance={skipStickerEntrance} />
                </div>
              </div>

              {/* 2. Pune — Mid Left */}
              <div className="absolute top-[70%] left-[28%] z-[0] hidden -translate-x-1/2 -translate-y-1/2 gap-2 md:flex">
                <div className="absolute -bottom-8 left-[14%] z-10 -rotate-3 whitespace-nowrap text-left text-stone-500">
                  <CaptionLabel text="Based in Pune" delay={captionDelay(1)} skipEntrance={skipStickerEntrance} />
                </div>
                <StickerPiece
                  src="/images/stickers/ref-shreyas/pune.webp"
                  alt="Shaniwar Wada, Pune, sticker"
                  imgClassName="h-auto w-[26rem] object-contain"
                  initialRotate={3.6}
                  delay={stickerDelay(1)}
                  reducedMotion={prefersReducedMotion}
                  skipEntrance={skipStickerEntrance}
                  peelFromLeft
                />
              </div>

              {/* 3. Thicker arc arrow + single human-drawn offset circle + nudged higher */}
              <motion.div
                initial={skipStickerEntrance ? false : { opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: skipStickerEntrance ? 0 : 0.34,
                  ease: 'easeOut',
                  delay: skipStickerEntrance || prefersReducedMotion ? 0 : BOOK_DROP_DELAY + 0.72,
                }}
                aria-hidden="true"
                className="pointer-events-none absolute -top-[42px] left-[63.5%] z-30 hidden items-end gap-2 text-stone-500 md:flex"
              >
                <svg
                  width="36"
                  height="30"
                  viewBox="0 0 36 30"
                  fill="none"
                  className="shrink-0 translate-y-2.5"
                >
                  <path
                    d="M32 6.5C20.5 4.2 11.8 10.2 5.2 23.2"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                  />
                  <path
                    d="M3 17.5L4.9 24L11 20.6"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>

                <div className="relative px-4 py-2 text-left">
                  {/* Single natural human-drawn oval with slight end gap / offset */}
                  <svg
                    viewBox="0 0 176 70"
                    fill="none"
                    className="pointer-events-none absolute -inset-x-3.5 -inset-y-2.5 h-[calc(100%+18px)] w-[calc(100%+26px)] text-stone-500"
                    preserveAspectRatio="none"
                  >
                    <path
                      d="M38 11C74 2 142 5 162 21C177 33 164 56 126 62C84 68 24 62 11 45C0 31 12 16 46 11C62 9 76 9 86 11"
                      stroke="currentColor"
                      strokeWidth="1.65"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      opacity="0.78"
                    />
                  </svg>

                  <span
                    style={{ fontFamily: '"Gochi Hand", cursive' }}
                    className="block whitespace-nowrap text-[17.5px] leading-[1.12] tracking-[0.01em]"
                  >
                    Click to know
                    <br />
                    more about me
                  </span>
                </div>
              </motion.div>

              {/* 4. RIT Ritchie — Mid Right */}
              <div className="absolute top-2/3 right-[20%] -z-[1] hidden translate-x-1/2 -translate-y-1/2 md:flex">
                <div className="absolute bottom-[20%] left-1/2 z-10 mt-2 w-36 text-left text-stone-500">
                  <CaptionLabel
                    text="MS in HCI @ RIT"
                    delay={captionDelay(2)}
                    skipEntrance={skipStickerEntrance}
                  />
                </div>
                <StickerPiece
                  src="/images/stickers/ref-shreyas/rit-ritchie.webp"
                  alt="RIT Ritchie sticker"
                  imgClassName="h-[560px] w-[560px] object-contain"
                  initialRotate={-3.2}
                  delay={stickerDelay(2)}
                  reducedMotion={prefersReducedMotion}
                  skipEntrance={skipStickerEntrance}
                />
              </div>

              {/* 5. Cricket — Far Right */}
              <div className="absolute top-1/2 -right-[60px] -z-[2] hidden translate-x-1/2 -translate-y-1/2 md:flex">
                <StickerPiece
                  src="/images/stickers/ref-shreyas/cricket.webp"
                  alt="Cricket sticker"
                  imgClassName="h-[480px] w-auto max-w-none object-contain"
                  initialRotate={2.4}
                  delay={stickerDelay(3)}
                  reducedMotion={prefersReducedMotion}
                  skipEntrance={skipStickerEntrance}
                />
              </div>
            </div>
          </div>
        </div>

        {/* Mobile hint under the standalone book (stickers hidden on mobile) */}
        <p
          style={{ fontFamily: '"Gochi Hand", cursive' }}
          className="mt-4 text-center text-[16.5px] text-stone-500 md:hidden"
        >
          Tap the journal to know more about me
        </p>

        {/* Restored Editorial About Intro (Larger Portrait + Stroke-Only Animated Doodles + More Breathing Room) */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.54, ease: [0.22, 1, 0.36, 1] }}
          className="mx-auto mt-28 grid w-full max-w-[840px] grid-cols-1 items-center gap-10 sm:mt-32 sm:grid-cols-[auto_1fr] sm:gap-14 md:mt-40"
        >
          <div className="relative mx-auto flex flex-col items-center sm:mx-0">
            <div
              className="relative flex items-center justify-center"
              onMouseEnter={() => setIsPortraitHovered(true)}
              onMouseLeave={() => setIsPortraitHovered(false)}
            >
              {/* Stroke-only hand-drawn doodles closely hugging & animating around the portrait on hover */}
              {PORTRAIT_POP_DOODLES.map((doodle, idx) => {
                // In Hybrid V3, Wave 1 (odd indices) eases out first (0–0.38s),
                // then Wave 2 (even indices) path-draws in place in staggered beats (2 → 1 → 2 → 1 → 2).
                const isDrawForThis =
                  doodleRevealMode === 'draw' ||
                  (doodleRevealMode === 'hybrid' && idx % 2 === 0);
                const resolvedColor =
                  doodleRevealMode === 'hybrid'
                    ? HYBRID_ORANGE_IDS.has(doodle.id)
                      ? '#D47A2F'
                      : HYBRID_BLUE_IDS.has(doodle.id)
                        ? '#3B6FD4'
                        : '#71717A'
                    : doodle.color;
                const drawDelay =
                  doodleRevealMode === 'hybrid'
                    ? (HYBRID_DRAW_DELAYS[doodle.id] ?? 0.65)
                    : doodle.delay;

                return (
                  <motion.div
                    key={`${doodle.id}-${doodleRevealMode}`}
                    aria-hidden="true"
                    initial={false}
                    animate={
                      isDrawForThis
                        ? {
                            opacity: 1,
                            scale: isPortraitHovered ? 1.1 : 1.0,
                            x: doodle.x,
                            y: doodle.y,
                            rotate: doodle.rotate,
                          }
                        : isPortraitHovered
                          ? { opacity: 1, scale: 1.12, x: doodle.x, y: doodle.y, rotate: doodle.rotate }
                          : { opacity: 0, scale: 0.6, x: doodle.x * 0.52, y: doodle.y * 0.52, rotate: doodle.rotate * 0.5 }
                    }
                    transition={{
                      duration: isDrawForThis ? 0.32 : 0.44,
                      ease: [0.22, 1, 0.36, 1],
                      delay:
                        isPortraitHovered && !isDrawForThis
                          ? doodleRevealMode === 'hybrid'
                            ? Math.min(0.28, doodle.delay * 2.2)
                            : doodle.delay
                          : 0,
                    }}
                    className="pointer-events-none absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2"
                  >
                    <motion.div
                      animate={
                        isPortraitHovered && !prefersReducedMotion
                          ? doodle.anim
                          : { x: 0, y: 0, rotate: 0, scale: 1 }
                      }
                      transition={{
                        duration: 2.1,
                        repeat: Infinity,
                        ease: 'easeInOut',
                        delay: doodle.delay * 1.8,
                      }}
                      style={{
                        color: resolvedColor,
                        filter: doodle.blur ? 'blur(1.2px)' : undefined,
                        opacity: doodle.blur ? 0.62 : 0.92,
                      }}
                      className="flex h-7 w-7 items-center justify-center"
                    >
                      {isDrawForThis ? (
                        <DrawStrokeIcon active={isPortraitHovered} delay={drawDelay}>
                          {doodle.render()}
                        </DrawStrokeIcon>
                      ) : (
                        doodle.render()
                      )}
                    </motion.div>
                  </motion.div>
                );
              })}

              <DesignerPortrait className="w-[196px] shrink-0 rounded-[20px] sm:w-[224px] md:w-[244px]" />
            </div>

            {/* Subtle toggle comparing V1 Ease, V2 Draw, and V3 Hybrid hover reveal */}
            <div
              role="group"
              aria-label="Portrait doodle hover style"
              className="mt-3 inline-flex items-center gap-0.5 text-[9.5px] opacity-35 transition-opacity duration-200 hover:opacity-85"
            >
              {(
                [
                  ['ease', 'V1 Ease'],
                  ['draw', 'V2 Draw'],
                  ['hybrid', 'V3 Hybrid'],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setDoodleRevealMode(mode)}
                  className={`cursor-pointer px-1.5 py-0.5 font-medium uppercase leading-none tracking-[0.04em] transition-colors ${
                    doodleRevealMode === mode
                      ? 'text-[var(--apple-label-primary)] underline decoration-[var(--apple-label-tertiary)] underline-offset-2'
                      : 'text-[var(--apple-label-tertiary)] hover:text-[var(--apple-label-secondary)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>

          <div className="min-w-0 text-center sm:text-left">
            <h2
              id="about-preview-heading"
              className="type-title-2 measure-title"
            >
              {SITE_CONFIG.aboutPreview.heading}
            </h2>
            <div className="mt-3 max-w-[46ch] space-y-2.5 text-[14.5px] leading-[1.52] tracking-[-0.004em] text-[var(--apple-label-secondary)] sm:text-[15px]">
              {SITE_CONFIG.aboutPreview.paragraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-4 flex justify-center sm:justify-start">
              <a
                href="/about"
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate('/about');
                }}
                className="apple-link group inline-flex items-center gap-1 text-[15px] font-medium tracking-[-0.012em] text-[var(--apple-link)]"
              >
                <span className="group-hover:underline">
                  {SITE_CONFIG.aboutPreview.ctaLabel}
                </span>
                <ChevronRight
                  size={15}
                  strokeWidth={1.75}
                  aria-hidden="true"
                  className="transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-1"
                />
              </a>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
