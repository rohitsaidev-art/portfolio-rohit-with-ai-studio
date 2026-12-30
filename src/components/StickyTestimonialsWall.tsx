import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { StickyNote, STICKY_COLOR_THEMES, type StickyCurlSide } from './StickyNote';
import {
  STICKY_WALL_TESTIMONIALS,
  type ClassicStickyColor,
  type StickyWallTestimonial,
} from '../data/stickyTestimonials';
import { COLLABORATORS_DATABASE, COLLABORATOR_BY_NAME } from '../data/collaborators';
import { playTick } from '../utils/soundEngine';

type CanvasMode = 'scroll' | 'open' | 'infinite';
type NoteStyleVersion = 'v1' | 'v2' | 'v3';

const NOTE_COLORS: readonly ClassicStickyColor[] = ['yellow', 'pink', 'blue'];
const NOTE_CURLS: readonly StickyCurlSide[] = ['right', 'left', 'both'];

/**
 * Full 14-record wall roster derived from COLLABORATORS_DATABASE (preserving
 * tuned styling for the original 6 and cleanly adding all remaining collaborators
 * including Aishwarya T · StallSync with the uploaded brand logo).
 */
const ALL_WALL_NOTES: readonly StickyWallTestimonial[] = (() => {
  const existingByName = new Map(STICKY_WALL_TESTIMONIALS.map((n) => [n.authorName, n]));
  return COLLABORATORS_DATABASE.map((collab, idx) => {
    const existing = existingByName.get(collab.name);
    if (existing) return existing;
    const rotatePattern = [-2.6, 2.2, -1.8, 2.8, -2.2, 1.9];
    return {
      id: `note-${collab.id}`,
      quote: collab.quote,
      highlightPhrase: collab.highlightPhrase,
      authorName: collab.name,
      designation: collab.roleLine,
      avatarUrl: collab.avatarUrl ?? '',
      theme: NOTE_COLORS[idx % NOTE_COLORS.length],
      fontPreset: 'gochi',
      fontSize: collab.quote.length > 82 ? 14.5 : 15.5,
      lineHeight: 1.44,
      letterSpacing: 0.015,
      textAlign: 'left',
      verticalAlign: idx % 2 === 0 ? 'flex-start' : 'center',
      footerAlign: 'left',
      padding: 26,
      curlSide: NOTE_CURLS[idx % NOTE_CURLS.length],
      restCurl: idx % 3 === 0 ? 0 : 2.6,
      hoverCurl: 1.15,
      curlOpacity: 0.82,
      paperContrast: 1.18,
      restRotate: rotatePattern[idx % rotatePattern.length],
      hoverRotate: idx % 2 === 0 ? -0.4 : 0.4,
      width: 248,
      height: 226,
      ruledLines: false,
      paperGrain: true,
      glueBand: false,
      desktopAnchor: 'left',
      desktopOffsetPct: 0,
      desktopTopPx: 0,
      baseZ: 2 + (idx % 4),
      mobileAlign: idx % 2 === 0 ? 'start' : 'end',
    } satisfies StickyWallTestimonial;
  });
})();

function mod(n: number, m: number): number {
  return ((n % m) + m) % m;
}

function NoteAuthorFooter({
  note,
  styleVersion,
}: {
  note: StickyWallTestimonial;
  styleVersion: NoteStyleVersion;
}) {
  const palette = STICKY_COLOR_THEMES[note.theme];
  const collab = COLLABORATOR_BY_NAME.get(note.authorName);

  const isV2 = styleVersion === 'v2';
  const isV3 = styleVersion === 'v3';
  const avatarSize = isV3 ? 32 : 36;
  const roleText = collab
    ? isV2
      ? `${collab.designation} @${collab.company}`
      : isV3
        ? collab.designation
        : collab.roleLine
    : note.designation;

  return (
    <div
      className={`flex flex-row items-center justify-start gap-2.5 text-left ${
        isV3 ? 'border-t border-black/[0.08] pt-2.5' : ''
      }`}
    >
      <div className="relative flex shrink-0 items-center">
        {note.avatarUrl ? (
          isV2 ? (
            <div
              style={{ width: avatarSize, height: avatarSize }}
              className="relative z-10 shrink-0 overflow-hidden rounded-[8px] bg-white shadow-[0_2px_6px_rgba(0,0,0,0.14)] ring-1 ring-black/10"
            >
              <img
                src={note.avatarUrl}
                alt={note.authorName}
                width={avatarSize}
                height={avatarSize}
                loading="lazy"
                decoding="async"
                referrerPolicy="no-referrer"
                draggable={false}
                style={{ objectPosition: collab?.avatarPosition ?? '50% 25%' }}
                className="h-full w-full object-cover"
              />
            </div>
          ) : (
            <img
              src={note.avatarUrl}
              alt={note.authorName}
              width={avatarSize}
              height={avatarSize}
              loading="lazy"
              decoding="async"
              referrerPolicy="no-referrer"
              draggable={false}
              style={{
                width: avatarSize,
                height: avatarSize,
                objectPosition: collab?.avatarPosition ?? '50% 25%',
              }}
              className="relative z-10 shrink-0 rounded-full object-cover ring-1 ring-black/12"
            />
          )
        ) : (
          <span
            aria-hidden="true"
            style={{
              width: avatarSize,
              height: avatarSize,
              color: palette.suggestedText,
            }}
            className="relative z-10 inline-flex shrink-0 items-center justify-center rounded-full bg-black/10 text-[11px] font-semibold tracking-tight ring-1 ring-black/12"
          >
            {collab?.initials ??
              note.authorName
                .split(' ')
                .map((p) => p[0])
                .join('')
                .slice(0, 2)
                .toUpperCase()}
          </span>
        )}
        {collab?.companyLogoUrl && (
          <img
            src={collab.companyLogoUrl}
            alt={collab.company}
            draggable={false}
            style={{ width: avatarSize, height: avatarSize }}
            className={`relative z-0 shrink-0 rounded-full bg-white object-cover ring-1 ring-black/10 shadow-[0_2px_5px_rgba(0,0,0,0.12)] ${
              isV3 ? '-ml-2.5' : '-ml-3'
            }`}
          />
        )}
      </div>
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <p
            className="truncate text-[12.5px] font-semibold leading-[1.2] tracking-[-0.012em]"
            style={{ color: '#3F3C38' }}
          >
            {note.authorName}
          </p>
          {isV3 && collab?.company && (
            <span className="shrink-0 rounded-full bg-black/[0.06] px-1.5 py-[1px] text-[9.5px] font-medium leading-tight text-[#44403C]">
              {collab.company}
            </span>
          )}
        </div>
        <p
          className="mt-[2px] truncate text-[11px] font-medium leading-[1.25] tracking-[-0.004em]"
          style={{ color: '#57534E' }}
        >
          {roleText}
        </p>
      </div>
    </div>
  );
}

/**
 * Infinite modulo-wrapping 2D draggable canvas (inspired by Framer InfiniteCardCanvas).
 * Drag anywhere to pan endlessly across the repeating staggered wall with smooth inertia.
 * Vertical wheel scrolling passes cleanly through to the main page.
 */
function InfiniteWallCanvas({
  notes,
  renderNote,
}: {
  notes: readonly StickyWallTestimonial[];
  renderNote: (note: StickyWallTestimonial) => React.ReactNode;
}) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const offsetRef = useRef({ x: 0, y: 0 });
  const velRef = useRef({ x: 0, y: 0 });
  const dragRef = useRef<{
    active: boolean;
    lastX: number;
    lastY: number;
    lastTime: number;
  } | null>(null);
  const rafRef = useRef<number | null>(null);
  const [size, setSize] = useState({ w: 1280, h: 520 });
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);

  const CELL_W = 304;
  const CELL_H = 294;
  const GRID_COLS = 7;
  const GRID_ROWS = 2; // 7 × 2 = 14 unique cards per repeating tile
  const STAGGER_Y = 66;

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      if (entry) {
        setSize({
          w: Math.max(320, Math.round(entry.contentRect.width)),
          h: Math.max(360, Math.round(entry.contentRect.height)),
        });
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const stopInertia = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const startInertia = useCallback(() => {
    stopInertia();
    const tick = () => {
      velRef.current.x *= 0.92;
      velRef.current.y *= 0.92;
      if (Math.abs(velRef.current.x) < 0.08 && Math.abs(velRef.current.y) < 0.08) {
        velRef.current = { x: 0, y: 0 };
        rafRef.current = null;
        return;
      }
      offsetRef.current.x += velRef.current.x;
      offsetRef.current.y += velRef.current.y;
      setPan({ x: offsetRef.current.x, y: offsetRef.current.y });
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [stopInertia]);

  useEffect(() => () => stopInertia(), [stopInertia]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = viewportRef.current;
    if (!el || (e.button !== 0 && e.pointerType === 'mouse')) return;
    stopInertia();
    velRef.current = { x: 0, y: 0 };
    dragRef.current = {
      active: true,
      lastX: e.clientX,
      lastY: e.clientY,
      lastTime: performance.now(),
    };
    setIsPanning(true);
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = dragRef.current;
    if (!s?.active) return;
    const now = performance.now();
    const dx = e.clientX - s.lastX;
    const dy = e.clientY - s.lastY;
    const dt = Math.max(8, now - s.lastTime);
    offsetRef.current.x += dx;
    offsetRef.current.y += dy;
    velRef.current = {
      x: (dx / dt) * 16.6,
      y: (dy / dt) * 16.6,
    };
    s.lastX = e.clientX;
    s.lastY = e.clientY;
    s.lastTime = now;
    setPan({ x: offsetRef.current.x, y: offsetRef.current.y });
  };

  const onPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = viewportRef.current;
    if (el) {
      try {
        if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    }
    if (!dragRef.current?.active) return;
    dragRef.current = null;
    setIsPanning(false);
    startInertia();
  };

  // Allow horizontal trackpad/wheel pan without hijacking vertical page scroll
  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.1 && Math.abs(e.deltaX) > 2) {
      stopInertia();
      offsetRef.current.x -= e.deltaX;
      setPan({ x: offsetRef.current.x, y: offsetRef.current.y });
    }
  };

  const visibleSlots = useMemo(() => {
    const minCol = Math.floor((-pan.x - CELL_W) / CELL_W);
    const maxCol = Math.ceil((-pan.x + size.w + CELL_W) / CELL_W);
    const minRow = Math.floor((-pan.y - CELL_H) / CELL_H);
    const maxRow = Math.ceil((-pan.y + size.h + CELL_H) / CELL_H);

    const items: Array<{
      key: string;
      x: number;
      y: number;
      note: StickyWallTestimonial;
    }> = [];

    for (let c = minCol; c <= maxCol; c += 1) {
      for (let r = minRow; r <= maxRow; r += 1) {
        const mc = mod(c, GRID_COLS);
        const mr = mod(r, GRID_ROWS);
        const noteIdx = (mr * GRID_COLS + mc) % notes.length;
        const stagger = mc % 2 === 1 ? STAGGER_Y : 0;
        items.push({
          key: `${c}:${r}`,
          x: c * CELL_W + pan.x + 28,
          y: r * CELL_H + pan.y + stagger + 16,
          note: notes[noteIdx],
        });
      }
    }
    return items;
  }, [notes, pan.x, pan.y, size.h, size.w]);

  return (
    <div
      ref={viewportRef}
      role="region"
      aria-label="Infinite draggable sticky notes canvas"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onWheel={onWheel}
      className={`relative h-[500px] w-full overflow-hidden select-none sm:h-[540px] ${
        isPanning ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      style={{
        touchAction: 'pan-y',
        maskImage:
          'linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 8%, black 92%, transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 8%, black 92%, transparent 100%)',
        maskComposite: 'intersect',
        WebkitMaskComposite: 'source-in',
      }}
    >
      {visibleSlots.map((slot) => (
        <div
          key={slot.key}
          className="absolute left-0 top-0 will-change-transform"
          style={{ transform: `translate3d(${Math.round(slot.x)}px, ${Math.round(slot.y)}px, 0)` }}
        >
          {renderNote(slot.note)}
        </div>
      ))}
    </div>
  );
}

/**
 * Bounded unique-cards 2D draggable open canvas (inspired by canvas.learnframer.site).
 * Renders each of the 14 collaborator notes ONCE (no duplicates) with smooth pointer
 * drag + inertia momentum inside a 4-edge faded viewport. Vertical wheel scroll
 * continues naturally down the page.
 */
function OpenUniqueWallCanvas({
  notes,
  renderNote,
}: {
  notes: readonly StickyWallTestimonial[];
  renderNote: (note: StickyWallTestimonial) => React.ReactNode;
}) {
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const offsetRef = useRef({ x: 0, y: 0 });
  const velRef = useRef({ x: 0, y: 0 });
  const dragRef = useRef<{
    active: boolean;
    lastX: number;
    lastY: number;
    lastTime: number;
  } | null>(null);
  const rafRef = useRef<number | null>(null);
  const [size, setSize] = useState({ w: 1280, h: 520 });
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isPanning, setIsPanning] = useState(false);

  const CANVAS_W = 2240;
  const CANVAS_H = 660;
  const COLS = 7;
  const CELL_W = 304;
  const ROW_H = 290;

  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      if (entry) {
        setSize({
          w: Math.max(320, Math.round(entry.contentRect.width)),
          h: Math.max(360, Math.round(entry.contentRect.height)),
        });
      }
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const clampPan = useCallback(
    (x: number, y: number) => {
      const minX = Math.min(0, size.w - CANVAS_W);
      const minY = Math.min(0, size.h - CANVAS_H);
      return {
        x: Math.max(minX - 60, Math.min(60, x)),
        y: Math.max(minY - 40, Math.min(40, y)),
      };
    },
    [size.h, size.w],
  );

  const stopInertia = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const startInertia = useCallback(() => {
    stopInertia();
    const tick = () => {
      velRef.current.x *= 0.91;
      velRef.current.y *= 0.91;
      if (Math.abs(velRef.current.x) < 0.08 && Math.abs(velRef.current.y) < 0.08) {
        velRef.current = { x: 0, y: 0 };
        rafRef.current = null;
        return;
      }
      const next = clampPan(
        offsetRef.current.x + velRef.current.x,
        offsetRef.current.y + velRef.current.y,
      );
      offsetRef.current = next;
      setPan(next);
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
  }, [clampPan, stopInertia]);

  useEffect(() => () => stopInertia(), [stopInertia]);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = viewportRef.current;
    if (!el || (e.button !== 0 && e.pointerType === 'mouse')) return;
    stopInertia();
    velRef.current = { x: 0, y: 0 };
    dragRef.current = {
      active: true,
      lastX: e.clientX,
      lastY: e.clientY,
      lastTime: performance.now(),
    };
    setIsPanning(true);
    try {
      el.setPointerCapture(e.pointerId);
    } catch {
      // Ignore synthetic events
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = dragRef.current;
    if (!s?.active) return;
    const now = performance.now();
    const dx = e.clientX - s.lastX;
    const dy = e.clientY - s.lastY;
    const dt = Math.max(8, now - s.lastTime);
    const next = clampPan(offsetRef.current.x + dx, offsetRef.current.y + dy);
    offsetRef.current = next;
    velRef.current = {
      x: (dx / dt) * 16.6,
      y: (dy / dt) * 16.6,
    };
    s.lastX = e.clientX;
    s.lastY = e.clientY;
    s.lastTime = now;
    setPan(next);
  };

  const onPointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = viewportRef.current;
    if (el) {
      try {
        if (el.hasPointerCapture(e.pointerId)) el.releasePointerCapture(e.pointerId);
      } catch {
        // Ignore
      }
    }
    if (!dragRef.current?.active) return;
    dragRef.current = null;
    setIsPanning(false);
    startInertia();
  };

  // Horizontal trackpad/wheel pan without hijacking vertical page scroll
  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) * 1.1 && Math.abs(e.deltaX) > 2) {
      stopInertia();
      const next = clampPan(offsetRef.current.x - e.deltaX, offsetRef.current.y);
      offsetRef.current = next;
      setPan(next);
    }
  };

  return (
    <div
      ref={viewportRef}
      role="region"
      aria-label="Open draggable sticky notes canvas"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerEnd}
      onPointerCancel={onPointerEnd}
      onWheel={onWheel}
      className={`relative h-[500px] w-full overflow-hidden select-none sm:h-[540px] ${
        isPanning ? 'cursor-grabbing' : 'cursor-grab'
      }`}
      style={{
        touchAction: 'pan-y',
        maskImage:
          'linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 8%, black 92%, transparent 100%)',
        WebkitMaskImage:
          'linear-gradient(to right, transparent 0%, black 7%, black 93%, transparent 100%), linear-gradient(to bottom, transparent 0%, black 8%, black 92%, transparent 100%)',
        maskComposite: 'intersect',
        WebkitMaskComposite: 'source-in',
      }}
    >
      <div
        className="relative will-change-transform"
        style={{
          width: CANVAS_W,
          height: CANVAS_H,
          transform: `translate3d(${Math.round(pan.x)}px, ${Math.round(pan.y)}px, 0)`,
        }}
      >
        {notes.map((note, idx) => {
          const col = idx % COLS;
          const row = Math.floor(idx / COLS);
          const x = 48 + col * CELL_W + (row % 2 === 1 ? 26 : 0);
          const y = 38 + row * ROW_H + (col % 2 === 1 ? 46 : 0);
          return (
            <div
              key={note.id}
              className="absolute left-0 top-0"
              style={{ transform: `translate3d(${x}px, ${y}px, 0)` }}
            >
              {renderNote(note)}
            </div>
          );
        })}
      </div>
    </div>
  );
}

const STAMP_SRC = {
  thumbs: '/images/stamps/thumbs.png',
  'plus-one': '/images/stamps/plus-one.png',
  star: '/images/stamps/star.png',
  heart: '/images/stamps/heart.png',
  check: '/images/stamps/check.png',
  eyes: '/images/stamps/eyes.png',
} as const;

type StampKind = keyof typeof STAMP_SRC;

function FigJamStamp({
  kind,
  className = '',
}: {
  kind: StampKind;
  className?: string;
}) {
  return (
    <img
      src={STAMP_SRC[kind]}
      alt=""
      aria-hidden="true"
      draggable={false}
      className={`pointer-events-none select-none object-contain ${className}`}
    />
  );
}

/**
 * Uploaded FigJam stamp PNGs placed directly overlapping sticky note corners/edges.
 * Uses the `eyes` stamp sparingly (only once across the entire wall).
 */
const NOTE_STAMP_OVERLAYS: Record<
  string,
  { kind: StampKind; posClass: string }
> = {
  'note-milan': { kind: 'thumbs', posClass: '-right-5 -top-5 h-12 w-12 rotate-[6deg]' },
  'note-tanya': { kind: 'heart', posClass: '-right-4 top-2 h-11 w-11 rotate-[8deg]' },
  'note-simran': { kind: 'plus-one', posClass: '-left-5 -top-4 h-12 w-12 -rotate-[6deg]' },
  'note-kalyan': { kind: 'star', posClass: '-right-4 -bottom-4 h-12 w-12 -rotate-[8deg]' },
  'note-achyuth': { kind: 'check', posClass: '-left-4 bottom-4 h-11 w-11 rotate-[5deg]' },
  'note-bhaskar': { kind: 'thumbs', posClass: '-right-4 -top-5 h-11 w-11 -rotate-[7deg]' },
  'note-aishwarya-t': { kind: 'heart', posClass: '-right-4 -top-4 h-11 w-11 rotate-[9deg]' },
  'note-ravi-tej': { kind: 'eyes', posClass: '-right-4 -bottom-3.5 h-12 w-12 rotate-[6deg]' },
  'note-swathi-kirthyvasan': { kind: 'star', posClass: '-right-4 -top-4 h-11 w-11 rotate-[10deg]' },
};

/**
 * "Notes from the wall" testimonial showcase with:
 * - Whisper-subtle canvas mode switcher: Horizontal / Open Canvas (unique cards) / Infinite Canvas (repeating wrap)
 * - Ultra-subtle V1 / V2 / V3 sticky-note attribution style switcher
 * - Authentic FigJam stamps stamped directly overlapping sticky note corners/edges
 * - Drag pans the canvas (never individual sticky notes); vertical page scroll passes straight through
 */
export function StickyTestimonialsWall() {
  const [canvasMode, setCanvasMode] = useState<CanvasMode>('open');
  const [noteStyle, setNoteStyle] = useState<NoteStyleVersion>('v2');

  const renderWallNote = useCallback(
    (note: StickyWallTestimonial) => {
      const stamp = NOTE_STAMP_OVERLAYS[note.id];
      return (
        <div className="relative">
          <StickyNote
            text={`“${note.quote}”`}
            highlightPhrase={note.highlightPhrase}
            theme={note.theme}
            paperContrast={note.paperContrast}
            textColor="#44403C"
            fontPreset={note.fontPreset}
            fontSize={note.fontSize}
            lineHeight={note.lineHeight}
            letterSpacing={note.letterSpacing}
            textAlign={note.textAlign}
            verticalAlign={note.verticalAlign}
            padding={note.padding}
            width={note.width + 10}
            height={note.height + 10}
            curlSide={note.curlSide}
            restCurl={note.restCurl}
            hoverCurl={note.hoverCurl}
            curlOpacity={note.curlOpacity}
            restRotate={note.restRotate}
            hoverRotate={note.hoverRotate}
            hoverLift={6}
            tilt3D={3}
            shadowIntensity={1}
            ruledLines={false}
            paperGrain={note.paperGrain}
            glueBand={false}
            footer={<NoteAuthorFooter note={note} styleVersion={noteStyle} />}
          />
          {stamp && (
            <FigJamStamp
              kind={stamp.kind}
              className={`absolute z-20 ${stamp.posClass}`}
            />
          )}
        </div>
      );
    },
    [noteStyle],
  );

  return (
    <section
      aria-labelledby="sticky-wall-heading"
      className="relative overflow-x-clip bg-[var(--apple-bg)] py-10 sm:py-14"
    >
      {/* Subtle Figma / Miro dotted whiteboard texture (fades cleanly at top & bottom) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            'radial-gradient(circle, var(--apple-separator-strong) 1.2px, transparent 1.2px)',
          backgroundSize: '22px 22px',
          maskImage:
            'linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)',
          WebkitMaskImage:
            'linear-gradient(to bottom, transparent 0%, black 12%, black 88%, transparent 100%)',
        }}
      />

      <div className="relative z-10 mx-auto max-w-[1320px] px-5 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="max-w-[560px]">
            <h2
              id="sticky-wall-heading"
              className="type-title-2 measure-title [text-wrap:balance]"
            >
              Notes from the wall
            </h2>
            <p className="type-callout mt-1.5 text-[var(--apple-label-secondary)] [text-wrap:pretty]">
              Quick words from founders, designers, and collaborators.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            {/* Ultra-subtle V1 / V2 / V3 sticky-note attribution style toggle */}
            <div
              role="group"
              aria-label="Sticky note style"
              className="inline-flex items-center text-[10px] opacity-35 transition-opacity duration-200 hover:opacity-85"
            >
              {(['v1', 'v2', 'v3'] as const).map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => {
                    playTick();
                    setNoteStyle(v);
                  }}
                  className={`cursor-pointer px-1.5 py-0.5 font-medium uppercase leading-none tracking-[0.03em] transition-colors ${
                    noteStyle === v
                      ? 'text-[var(--apple-label-primary)] underline decoration-[var(--apple-label-tertiary)] underline-offset-2'
                      : 'text-[var(--apple-label-tertiary)] hover:text-[var(--apple-label-secondary)]'
                  }`}
                >
                  {v}
                </button>
              ))}
            </div>

            {/* Whisper-subtle canvas mode switcher (no heavy dark pill) */}
            <div
              role="group"
              aria-label="Wall canvas mode"
              className="inline-flex items-center gap-1 text-[10.5px] opacity-45 transition-opacity duration-200 hover:opacity-95"
            >
              {(
                [
                  ['scroll', 'Horizontal'],
                  ['open', 'Open'],
                  ['infinite', 'Infinite'],
                ] as const
              ).map(([mode, label]) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => {
                    playTick();
                    setCanvasMode(mode);
                  }}
                  className={`cursor-pointer rounded-md px-2 py-0.5 font-medium leading-tight transition-colors ${
                    canvasMode === mode
                      ? 'bg-[var(--apple-bg-secondary)] text-[var(--apple-label-primary)]'
                      : 'text-[var(--apple-label-tertiary)] hover:text-[var(--apple-label-secondary)]'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Mode 1: Horizontal Scroll */}
        {canvasMode === 'scroll' && (
          <div className="relative mt-6 -mx-5 sm:-mx-8">
            <div
              role="region"
              aria-label="Scrollable sticky notes canvas"
              className="flex items-start gap-6 overflow-x-auto px-5 pb-8 pt-6 sm:px-8"
              style={{
                scrollbarWidth: 'thin',
                overscrollBehaviorX: 'contain',
              }}
            >
              {ALL_WALL_NOTES.map((note, idx) => (
                <div
                  key={note.id}
                  className={`shrink-0 transition-transform duration-300 ${
                    idx % 2 === 1 ? 'mt-7' : ''
                  }`}
                >
                  {renderWallNote(note)}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Mode 2: Bounded Unique-Cards Draggable Open Canvas */}
        {canvasMode === 'open' && (
          <div className="relative mt-4">
            <OpenUniqueWallCanvas notes={ALL_WALL_NOTES} renderNote={renderWallNote} />
          </div>
        )}

        {/* Mode 3: Repeating Modulo-Wrapped Infinite 2D Canvas */}
        {canvasMode === 'infinite' && (
          <div className="relative mt-4">
            <InfiniteWallCanvas notes={ALL_WALL_NOTES} renderNote={renderWallNote} />
          </div>
        )}
      </div>
    </section>
  );
}
