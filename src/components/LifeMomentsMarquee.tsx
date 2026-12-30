import { useEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import {
  HandHintBadge,
  LIFE_MOMENT_NOTE_BY_SRC,
  MomentDoodleIcon,
} from '../data/lifeMomentNotes';
import { playMicroHover } from '../utils/soundEngine';
import { prefersReducedMotion } from '../utils/scroll';

export interface LifeMomentItem {
  id: string;
  src: string;
  alt: string;
  sizeClass: string;
  objectClass?: string;
  cropScaleClass?: string;
}

const CLUSTER_A_TOP: readonly LifeMomentItem[] = [
  {
    id: 'cat-curious-1',
    src: '/images/life/cat-curious-1.mp4',
    alt: 'Curious tabby cat tilting its head on the studio floor',
    sizeClass: 'h-[180px] w-[180px] sm:h-[224px] sm:w-[224px]',
  },
  {
    id: 'life-4419',
    src: '/images/life/life-4419.jpg',
    alt: 'Cafeteria table lunch and laptops with friends',
    sizeClass: 'h-[180px] w-[240px] sm:h-[224px] sm:w-[300px]',
  },
  {
    id: 'gym-mirror-selfie',
    src: '/images/life/gym-mirror-selfie.jpg',
    alt: 'Post-session gym mirror selfie',
    sizeClass: 'h-[180px] w-[140px] sm:h-[224px] sm:w-[172px]',
    objectClass: 'object-bottom',
  },
];

const CLUSTER_A_BOTTOM: readonly LifeMomentItem[] = [
  {
    id: 'life-4408',
    src: '/images/life/life-4408.jpg',
    alt: 'Group photo at the airport before heading out together',
    sizeClass: 'h-[180px] w-[240px] sm:h-[224px] sm:w-[300px]',
    objectClass: 'object-[50%_30%]',
  },
  {
    id: 'life-1240',
    src: '/images/life/life-1240.jpg',
    alt: 'Scene captured by the water',
    sizeClass: 'h-[180px] w-[180px] sm:h-[224px] sm:w-[224px]',
  },
  {
    id: 'moment-3357',
    src: '/images/life/moment-3357.mp4',
    alt: 'Standing in a clear mountain river looking out at karst peaks',
    sizeClass: 'h-[180px] w-[140px] sm:h-[224px] sm:w-[172px]',
  },
];

const MDES_MATES_TALL: LifeMomentItem = {
  id: 'mdes-mates-4519',
  src: '/images/life/mdes-mates-4519.mp4',
  alt: 'M.Des classmates packed into an elevator laughing and taking a mirror selfie',
  sizeClass: 'h-[368px] w-[228px] sm:h-[456px] sm:w-[280px]',
};

const CLUSTER_B_TOP: readonly LifeMomentItem[] = [
  {
    id: 'friends-blue-room',
    src: '/images/life/friends-blue-room.jpg',
    alt: 'M.Des friends gathered together smiling in the living room',
    sizeClass: 'h-[180px] w-[180px] sm:h-[224px] sm:w-[224px]',
    objectClass: 'object-top',
  },
  {
    id: 'life-1453',
    src: '/images/life/life-1453.jpg',
    alt: 'Five friends taking a vertical mirror selfie',
    sizeClass: 'h-[180px] w-[140px] sm:h-[224px] sm:w-[172px]',
    objectClass: 'object-center',
  },
  {
    id: 'rohit-dog-1',
    src: '/images/life/rohit-dog-1.jpg',
    alt: 'Rohit kissing his dog on the cheek during studio downtime',
    sizeClass: 'h-[180px] w-[140px] sm:h-[224px] sm:w-[172px]',
  },
];

const CLUSTER_B_BOTTOM: readonly LifeMomentItem[] = [
  {
    id: 'kaju-five-expressions',
    src: '/images/life/kaju-five-expressions.mp4',
    alt: 'Kaju cycling through five playful expressions lying down',
    sizeClass: 'h-[180px] w-[180px] sm:h-[224px] sm:w-[224px]',
  },
  {
    id: 'moment-3711',
    src: '/images/life/moment-3711.mp4',
    alt: 'Cheers with sushi over dinner out with a friend',
    sizeClass: 'h-[180px] w-[140px] sm:h-[224px] sm:w-[172px]',
  },
  {
    id: 'valley-mountain-dog',
    src: '/images/life/valley-mountain-dog.jpg',
    alt: 'Sitting with a dog overlooking a misty green mountain valley',
    sizeClass: 'h-[180px] w-[140px] sm:h-[224px] sm:w-[172px]',
  },
];

const CLUSTER_C_TOP: readonly LifeMomentItem[] = [
  {
    id: 'moment-2624',
    src: '/images/life/moment-2624.mp4',
    alt: 'Dog trotting along a misty mountain village path',
    sizeClass: 'h-[180px] w-[140px] sm:h-[224px] sm:w-[172px]',
  },
  {
    id: 'combined-1-2',
    src: '/images/life/combined-1-2.mp4',
    alt: 'Grappling sparring clips stitched in sequence on the mat',
    sizeClass: 'h-[180px] w-[140px] sm:h-[224px] sm:w-[172px]',
  },
  {
    id: 'moment-4622',
    src: '/images/life/moment-4622.mp4',
    alt: 'Friends laughing around a cafe table with a mini mic',
    sizeClass: 'h-[180px] w-[140px] sm:h-[224px] sm:w-[172px]',
  },
  {
    id: 'moment-4937',
    src: '/images/life/moment-4937.mp4',
    alt: 'Glowing orange sunset sky above neighborhood rooftops',
    sizeClass: 'h-[180px] w-[140px] sm:h-[224px] sm:w-[172px]',
  },
];

const CLUSTER_C_BOTTOM: readonly LifeMomentItem[] = [
  {
    id: 'moment-0769',
    src: '/images/life/moment-0769.mp4',
    alt: 'Cheers with fresh rice paper spring rolls at dinner',
    sizeClass: 'h-[180px] w-[148px] sm:h-[224px] sm:w-[172px]',
  },
  {
    id: 'cat-rest-2',
    src: '/images/life/cat-rest-2.mp4',
    alt: 'Tabby cat lounging peacefully between work sprints',
    sizeClass: 'h-[180px] w-[180px] sm:h-[224px] sm:w-[224px]',
  },
  {
    id: 'life-1934',
    src: '/images/life/life-1934.jpg',
    alt: 'Outdoor moment shared with friends',
    sizeClass: 'h-[180px] w-[240px] sm:h-[224px] sm:w-[300px]',
  },
];

const STUDIO_CRITIQUE_TALL: LifeMomentItem = {
  id: 'moment-4862',
  src: '/images/life/moment-4862.mp4',
  alt: 'Studio critique session and remote design call',
  sizeClass: 'h-[368px] w-[228px] sm:h-[456px] sm:w-[280px]',
  objectClass: 'object-center',
  cropScaleClass: 'scale-[1.34]',
};

const MDES_ROW3_CAP: LifeMomentItem = {
  id: 'r3-mdes-cap',
  src: '/images/life/life-1453.jpg',
  alt: 'Five friends taking a vertical mirror selfie',
  sizeClass: 'h-[180px] w-[228px] sm:h-[224px] sm:w-[280px]',
  objectClass: 'object-center',
};

const STUDIO_ROW1_CAP: LifeMomentItem = {
  id: 'r1-studio-cap',
  src: '/images/life/moment-0769.mp4',
  alt: 'Cheers with fresh rice paper spring rolls at dinner',
  sizeClass: 'h-[180px] w-[228px] sm:h-[224px] sm:w-[280px]',
};

const CLUSTER_A_ROW3: readonly LifeMomentItem[] = [
  {
    id: 'r3-moment-4622',
    src: '/images/life/moment-4622.mp4',
    alt: 'Friends laughing around a cafe table with a mini mic',
    sizeClass: 'h-[180px] w-[140px] sm:h-[224px] sm:w-[172px]',
  },
  {
    id: 'r3-valley-dog',
    src: '/images/life/valley-mountain-dog.jpg',
    alt: 'Sitting with a dog overlooking a misty green mountain valley',
    sizeClass: 'h-[180px] w-[180px] sm:h-[224px] sm:w-[224px]',
  },
  {
    id: 'r3-life-1934',
    src: '/images/life/life-1934.jpg',
    alt: 'Outdoor moment shared with friends',
    sizeClass: 'h-[180px] w-[240px] sm:h-[224px] sm:w-[300px]',
  },
];

const CLUSTER_B_ROW3: readonly LifeMomentItem[] = [
  {
    id: 'r3-moment-4937',
    src: '/images/life/moment-4937.mp4',
    alt: 'Glowing orange sunset sky above neighborhood rooftops',
    sizeClass: 'h-[180px] w-[140px] sm:h-[224px] sm:w-[172px]',
  },
  {
    id: 'r3-cat-curious',
    src: '/images/life/cat-curious-1.mp4',
    alt: 'Curious tabby cat tilting its head on the studio floor',
    sizeClass: 'h-[180px] w-[180px] sm:h-[224px] sm:w-[224px]',
  },
  {
    id: 'r3-moment-3357',
    src: '/images/life/moment-3357.mp4',
    alt: 'Standing in a clear mountain river looking out at karst peaks',
    sizeClass: 'h-[180px] w-[140px] sm:h-[224px] sm:w-[172px]',
  },
];

const CLUSTER_C_ROW3: readonly LifeMomentItem[] = [
  {
    id: 'r3-friends-blue',
    src: '/images/life/friends-blue-room.jpg',
    alt: 'M.Des friends gathered together smiling in the living room',
    sizeClass: 'h-[180px] w-[180px] sm:h-[224px] sm:w-[224px]',
    objectClass: 'object-top',
  },
  {
    id: 'r3-life-4419',
    src: '/images/life/life-4419.jpg',
    alt: 'Cafeteria table lunch and laptops with friends',
    sizeClass: 'h-[180px] w-[240px] sm:h-[224px] sm:w-[300px]',
  },
  {
    id: 'r3-rohit-dog',
    src: '/images/life/rohit-dog-1.jpg',
    alt: 'Rohit kissing his dog on the cheek during studio downtime',
    sizeClass: 'h-[180px] w-[140px] sm:h-[224px] sm:w-[172px]',
  },
  {
    id: 'r3-life-1240',
    src: '/images/life/life-1240.jpg',
    alt: 'Scene captured by the water',
    sizeClass: 'h-[180px] w-[148px] sm:h-[224px] sm:w-[172px]',
  },
];

function MasonryTile({
  item,
  sizeOverride,
  notePlacement = 'above',
  onHoverChange,
}: {
  item: LifeMomentItem;
  sizeOverride?: string;
  notePlacement?: 'above' | 'below';
  onHoverChange?: (hovering: boolean) => void;
}) {
  const isVideo = /\.(mp4|webm|mov)(\?.*)?$/i.test(item.src);
  const objPos = item.objectClass ?? 'object-center';
  const noteSpec = LIFE_MOMENT_NOTE_BY_SRC.get(item.src);
  const hasNote = Boolean(noteSpec && noteSpec.note.trim().length > 0);
  const [revealed, setRevealed] = useState(false);

  return (
    <figure
      onMouseEnter={() => {
        setRevealed(true);
        onHoverChange?.(true);
        playMicroHover();
      }}
      onMouseLeave={() => {
        setRevealed(false);
        onHoverChange?.(false);
      }}
      onClick={(e) => {
        if (!hasNote) return;
        e.stopPropagation();
        setRevealed((prev) => !prev);
      }}
      className={`group relative shrink-0 rounded-[16px] transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.015] ${
        revealed ? 'z-30' : 'z-0'
      } ${sizeOverride ?? item.sizeClass}`}
    >
      {/* Inner clipped media container so floating notes outside are never clipped */}
      <div className="h-full w-full overflow-hidden rounded-[16px] border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)] shadow-[0_6px_22px_-10px_rgba(0,0,0,0.14)]">
        <div className={`h-full w-full ${item.cropScaleClass ?? ''}`}>
          {isVideo ? (
            <video
              src={item.src}
              autoPlay
              loop
              muted
              playsInline
              preload="metadata"
              aria-label={item.alt}
              className={`pointer-events-none h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] ${objPos}`}
            />
          ) : (
            <img
              src={item.src}
              alt={item.alt}
              loading="lazy"
              decoding="async"
              draggable={false}
              className={`pointer-events-none h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03] ${objPos}`}
            />
          )}
        </div>
      </div>

      {/* Bare frameless subtle Gochi Hand + continuously animated doodle icon */}
      {hasNote && noteSpec && (
        <figcaption
          className={`pointer-events-none absolute left-1/2 z-40 flex -translate-x-1/2 items-center gap-1.5 whitespace-nowrap text-[var(--apple-label-secondary)] transition-[opacity,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
            notePlacement === 'below' ? 'top-full mt-2' : 'bottom-full mb-2'
          } ${
            revealed
              ? 'translate-y-0 opacity-100'
              : notePlacement === 'below'
                ? '-translate-y-1 opacity-0'
                : 'translate-y-1 opacity-0'
          }`}
        >
          <motion.span
            className="inline-flex shrink-0 scale-[0.88] text-[var(--apple-label-secondary)]"
            animate={
              revealed
                ? { rotate: [0, -8, 6, -3, 0], y: [0, -1.5, 0] }
                : { rotate: 0, y: 0 }
            }
            transition={{
              duration: 1.9,
              repeat: revealed ? Infinity : 0,
              repeatDelay: 0.35,
              ease: 'easeInOut',
            }}
          >
            <MomentDoodleIcon kind={noteSpec.doodle} />
          </motion.span>
          <span
            style={{ fontFamily: '"Gochi Hand", cursive' }}
            className="text-[14.5px] leading-none tracking-[0.015em] sm:text-[15px]"
          >
            {noteSpec.note.trim()}
          </span>
        </figcaption>
      )}
    </figure>
  );
}

function MasonryCluster({
  top,
  bottom,
  row3,
  rows,
  keyPrefix,
  onTileHoverChange,
}: {
  top: readonly LifeMomentItem[];
  bottom: readonly LifeMomentItem[];
  row3?: readonly LifeMomentItem[];
  rows: 1 | 2 | 3;
  keyPrefix: string;
  onTileHoverChange?: (hovering: boolean) => void;
}) {
  return (
    <div className="flex shrink-0 flex-col gap-2">
      <div className="flex items-center gap-2">
        {top.map((item) => (
          <MasonryTile
            key={`${keyPrefix}-t-${item.id}`}
            item={item}
            notePlacement="above"
            onHoverChange={onTileHoverChange}
          />
        ))}
      </div>
      {rows >= 2 && (
        <div className="flex items-center gap-2">
          {bottom.map((item) => (
            <MasonryTile
              key={`${keyPrefix}-b-${item.id}`}
              item={item}
              notePlacement="below"
              onHoverChange={onTileHoverChange}
            />
          ))}
        </div>
      )}
      {rows === 3 && row3 && (
        <div className="flex items-center gap-2">
          {row3.map((item) => (
            <MasonryTile
              key={`${keyPrefix}-r3-${item.id}`}
              item={item}
              notePlacement="below"
              onHoverChange={onTileHoverChange}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function MasonryTrackSegment({
  segmentKey,
  rows,
  segmentRef,
  onTileHoverChange,
}: {
  segmentKey: string;
  rows: 1 | 2 | 3;
  segmentRef?: React.Ref<HTMLDivElement>;
  onTileHoverChange?: (hovering: boolean) => void;
}) {
  const tallSizeOverride =
    rows === 1
      ? 'h-[180px] w-[140px] sm:h-[224px] sm:w-[172px]'
      : undefined;

  if (rows === 1) {
    const singleRowItems: LifeMomentItem[] = [
      ...CLUSTER_A_TOP,
      MDES_MATES_TALL,
      ...CLUSTER_B_TOP,
      ...CLUSTER_A_BOTTOM,
      ...CLUSTER_C_TOP,
      STUDIO_CRITIQUE_TALL,
      ...CLUSTER_B_BOTTOM,
      ...CLUSTER_C_BOTTOM,
    ];
    return (
      <div
        ref={segmentRef}
        className="flex shrink-0 items-center gap-2 pr-2"
      >
        {singleRowItems.map((item) => (
          <MasonryTile
            key={`${segmentKey}-single-${item.id}`}
            item={item}
            onHoverChange={onTileHoverChange}
            sizeOverride={
              item.id === MDES_MATES_TALL.id || item.id === STUDIO_CRITIQUE_TALL.id
                ? tallSizeOverride
                : undefined
            }
          />
        ))}
      </div>
    );
  }

  return (
    <div
      ref={segmentRef}
      className="flex shrink-0 items-stretch gap-2 pr-2"
    >
      <MasonryCluster
        top={CLUSTER_A_TOP}
        bottom={CLUSTER_A_BOTTOM}
        row3={CLUSTER_A_ROW3}
        rows={rows}
        keyPrefix={`${segmentKey}-a`}
        onTileHoverChange={onTileHoverChange}
      />
      {rows === 3 ? (
        <div className="flex shrink-0 flex-col gap-2">
          <MasonryTile item={MDES_MATES_TALL} onHoverChange={onTileHoverChange} />
          <MasonryTile item={MDES_ROW3_CAP} onHoverChange={onTileHoverChange} />
        </div>
      ) : (
        <MasonryTile item={MDES_MATES_TALL} onHoverChange={onTileHoverChange} />
      )}
      <MasonryCluster
        top={CLUSTER_B_TOP}
        bottom={CLUSTER_B_BOTTOM}
        row3={CLUSTER_B_ROW3}
        rows={rows}
        keyPrefix={`${segmentKey}-b`}
        onTileHoverChange={onTileHoverChange}
      />
      <MasonryCluster
        top={CLUSTER_C_TOP}
        bottom={CLUSTER_C_BOTTOM}
        row3={CLUSTER_C_ROW3}
        rows={rows}
        keyPrefix={`${segmentKey}-c`}
        onTileHoverChange={onTileHoverChange}
      />
      {rows === 3 ? (
        <div className="flex shrink-0 flex-col gap-2">
          <MasonryTile item={STUDIO_ROW1_CAP} onHoverChange={onTileHoverChange} />
          <MasonryTile item={STUDIO_CRITIQUE_TALL} onHoverChange={onTileHoverChange} />
        </div>
      ) : (
        <MasonryTile item={STUDIO_CRITIQUE_TALL} onHoverChange={onTileHoverChange} />
      )}
    </div>
  );
}

const AUTO_GLIDE_PX_PER_SEC = 64;

/**
 * Balanced 2-row horizontal masonry carousel on the About page:
 * continuous auto-glide (never pauses on hover), pointer/touch dragging with momentum,
 * and IntersectionObserver video/rAF throttling when scrolled off-screen.
 */
export interface LifeMomentsMarqueeProps {
  defaultRows?: 1 | 2 | 3;
  allowRowToggle?: boolean;
  showHeader?: boolean;
}

export function LifeMomentsMarquee({
  defaultRows = 2,
  allowRowToggle = false,
  showHeader = false,
}: LifeMomentsMarqueeProps) {
  const [rows, setRows] = useState<1 | 2 | 3>(defaultRows);
  const [handEffect, setHandEffect] = useState<'ripple' | 'sparks'>('ripple');
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackViewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const firstSegmentRef = useRef<HTMLDivElement | null>(null);
  const offsetRef = useRef(0);
  const velocityRef = useRef(0);
  const isDraggingRef = useRef(false);
  const isHoveringTileRef = useRef(false);
  const isInViewportRef = useRef(true);
  const activePointerIdRef = useRef<number | null>(null);
  const lastPointerXRef = useRef(0);
  const lastPointerTimeRef = useRef(0);
  const [isDragging, setIsDragging] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section || typeof IntersectionObserver === 'undefined') return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        isInViewportRef.current = visible;
        const videos = section.querySelectorAll('video');
        videos.forEach((v) => {
          if (visible) {
            void v.play().catch(() => undefined);
          } else {
            v.pause();
          }
        });
      },
      { rootMargin: '250px 0px' },
    );

    io.observe(section);
    return () => io.disconnect();
  }, []);

  // Horizontal trackpad/mouse wheel scrolling (works even while hovering & paused!)
  useEffect(() => {
    const viewport = trackViewportRef.current;
    if (!viewport) return;
    const handleWheel = (e: WheelEvent) => {
      const horizDelta =
        Math.abs(e.deltaX) > Math.abs(e.deltaY)
          ? e.deltaX
          : e.shiftKey
            ? e.deltaY
            : 0;
      if (Math.abs(horizDelta) < 0.5) return;
      e.preventDefault();
      offsetRef.current += horizDelta;
      velocityRef.current = horizDelta * 3;
    };
    viewport.addEventListener('wheel', handleWheel, { passive: false });
    return () => viewport.removeEventListener('wheel', handleWheel);
  }, []);

  useEffect(() => {
    const reduced = prefersReducedMotion();
    let rafId = 0;
    let lastNow = performance.now();

    const tick = (now: number) => {
      rafId = window.requestAnimationFrame(tick);
      if (document.hidden || (!isInViewportRef.current && !isDraggingRef.current)) {
        lastNow = now;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - lastNow) / 1000));
      lastNow = now;

      const track = trackRef.current;
      const seg = firstSegmentRef.current;
      if (!track || !seg) return;

      const segWidth = seg.offsetWidth;
      if (segWidth <= 0) return;

      if (!isDraggingRef.current) {
        if (Math.abs(velocityRef.current) > 1) {
          offsetRef.current += velocityRef.current * dt;
          velocityRef.current *= Math.exp(-dt * 4.5);
        } else {
          velocityRef.current = 0;
        }
        if (!reduced && !isHoveringTileRef.current) {
          offsetRef.current += AUTO_GLIDE_PX_PER_SEC * dt;
        }
      }

      offsetRef.current =
        ((offsetRef.current % segWidth) + segWidth) % segWidth;

      track.style.transform = `translate3d(${-offsetRef.current.toFixed(2)}px, 0, 0)`;
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    isDraggingRef.current = true;
    activePointerIdRef.current = e.pointerId;
    lastPointerXRef.current = e.clientX;
    lastPointerTimeRef.current = performance.now();
    velocityRef.current = 0;
    setIsDragging(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic pointer capture issues
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || activePointerIdRef.current !== e.pointerId) {
      return;
    }
    const now = performance.now();
    const dx = e.clientX - lastPointerXRef.current;
    const dt = Math.max(0.004, (now - lastPointerTimeRef.current) / 1000);
    lastPointerXRef.current = e.clientX;
    lastPointerTimeRef.current = now;

    offsetRef.current -= dx;
    const instantVel = -dx / dt;
    velocityRef.current = velocityRef.current * 0.45 + instantVel * 0.55;
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDraggingRef.current || activePointerIdRef.current !== e.pointerId) {
      return;
    }
    isDraggingRef.current = false;
    activePointerIdRef.current = null;
    setIsDragging(false);
    try {
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore
    }
  };

  return (
    <section
      ref={sectionRef}
      aria-label="Life, travel, and community moments"
      className="relative overflow-x-clip overflow-y-visible bg-[var(--apple-bg)] pb-16 pt-14 sm:pb-24 sm:pt-16"
    >
      {showHeader && (
        <div className="mx-auto mb-4 flex max-w-[1320px] flex-wrap items-end justify-between gap-3 px-5 sm:px-8">
          <div>
            <p className="type-eyebrow text-[var(--apple-label-secondary)]">
              Life Outside Work
            </p>
            <p className="mt-1 text-[15px] tracking-[-0.01em] text-[var(--apple-label-tertiary)]">
              Friends, studio nights, and slow miles.
            </p>
          </div>

          {allowRowToggle && (
            <div
              role="group"
              aria-label="Gallery rows"
              className="inline-flex items-center rounded-full border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/75 p-0.5"
            >
              {([1, 2] as const).map((count) => {
                const active = rows === count;
                return (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setRows(count)}
                    aria-pressed={active}
                    className={`cursor-pointer rounded-full px-3 py-1 text-[12px] font-medium tracking-[-0.01em] transition-[background-color,color,box-shadow] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      active
                        ? 'bg-[var(--apple-bg)] text-[var(--apple-label-primary)] shadow-[0_1px_3px_rgba(0,0,0,0.08)]'
                        : 'text-[var(--apple-label-secondary)] hover:text-[var(--apple-label-primary)]'
                    }`}
                  >
                    {count === 1 ? '1 Row' : '2 Rows'}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Masked + edge-blurred draggable & horizontally scrollable 2-row masonry carousel */}
      <div className="relative">
        {/* Original animated Hand hover/tap badge with exterior ripple or radial sparks */}
        <HandHintBadge
          mode="responsive"
          effect={handEffect}
          className="absolute right-5 top-6 sm:right-10"
        />

        <div
          ref={trackViewportRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
          style={{
            touchAction: 'pan-y',
            maskImage:
              'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.6) 2.5%, black 6%, black 94%, rgba(0,0,0,0.6) 97.5%, transparent 100%)',
            WebkitMaskImage:
              'linear-gradient(to right, transparent 0%, rgba(0,0,0,0.6) 2.5%, black 6%, black 94%, rgba(0,0,0,0.6) 97.5%, transparent 100%)',
          }}
          className={`relative w-full select-none overflow-x-clip overflow-y-visible py-10 ${
            isDragging ? 'cursor-grabbing' : 'cursor-grab'
          }`}
        >
          <div
            ref={trackRef}
            className="flex w-max items-stretch will-change-transform"
          >
            <MasonryTrackSegment
              segmentKey="seg1"
              rows={rows}
              segmentRef={firstSegmentRef}
              onTileHoverChange={(hovering) => {
                isHoveringTileRef.current = hovering;
              }}
            />
            <MasonryTrackSegment
              segmentKey="seg2"
              rows={rows}
              onTileHoverChange={(hovering) => {
                isHoveringTileRef.current = hovering;
              }}
            />
          </div>
        </div>

        {/* Soft optical edge blur + atmospheric dissolve */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-0 z-10 w-[5%] backdrop-blur-[4px]"
          style={{
            maskImage: 'linear-gradient(to right, black 0%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to right, black 0%, transparent 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 z-10 w-[5%] backdrop-blur-[4px]"
          style={{
            maskImage: 'linear-gradient(to left, black 0%, transparent 100%)',
            WebkitMaskImage: 'linear-gradient(to left, black 0%, transparent 100%)',
          }}
        />
      </div>

      {/* Subtle toggle between Exterior Ripple vs Circular Radiating Sparks */}
      <div className="mt-2 flex justify-center px-5">
        <div
          role="group"
          aria-label="Hand tap effect"
          className="inline-flex items-center gap-1.5 text-[11px] text-[var(--apple-label-tertiary)]"
        >
          {(
            [
              { id: 'ripple', label: 'Ripple' },
              { id: 'sparks', label: 'Sparks' },
            ] as const
          ).map((opt, idx) => (
            <span key={opt.id} className="inline-flex items-center gap-1.5">
              {idx > 0 && <span aria-hidden="true">·</span>}
              <button
                type="button"
                onClick={() => setHandEffect(opt.id)}
                aria-pressed={handEffect === opt.id}
                className={`cursor-pointer transition-colors ${
                  handEffect === opt.id
                    ? 'font-medium text-[var(--apple-label-primary)]'
                    : 'hover:text-[var(--apple-label-secondary)]'
                }`}
              >
                {opt.label}
              </button>
            </span>
          ))}
        </div>
      </div>
    </section>
  );
}
