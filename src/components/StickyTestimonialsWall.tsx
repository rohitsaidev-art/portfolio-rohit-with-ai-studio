import { useCallback, useEffect, useRef, useState } from 'react';
import { StickyNote, STICKY_COLOR_THEMES } from './StickyNote';
import {
  STICKY_WALL_TESTIMONIALS,
  type StickyWallTestimonial,
} from '../data/stickyTestimonials';
import { playTick } from '../utils/soundEngine';

type WallLayoutTier = 'desktop' | 'tablet' | 'mobile';

interface DragOffset {
  x: number;
  y: number;
}

interface ActiveDragSession {
  id: string;
  el: HTMLDivElement;
  pointerId: number;
  startClientX: number;
  startClientY: number;
  originX: number;
  originY: number;
  moved: boolean;
}

function getWallLayoutTier(): WallLayoutTier {
  if (typeof window === 'undefined') return 'desktop';
  if (window.innerWidth >= 1120) return 'desktop';
  if (window.innerWidth >= 700) return 'tablet';
  return 'mobile';
}

function clampDragOffset(x: number, y: number): DragOffset {
  return {
    x: Math.max(-280, Math.min(280, x)),
    y: Math.max(-160, Math.min(180, y)),
  };
}

function NoteAuthorFooter({ note }: { note: StickyWallTestimonial }) {
  const palette = STICKY_COLOR_THEMES[note.theme];
  const alignClass =
    note.footerAlign === 'center'
      ? 'flex-row justify-center text-left'
      : note.footerAlign === 'right' || note.curlSide === 'left'
        ? 'flex-row-reverse text-right'
        : 'flex-row text-left';

  return (
    <div className={`flex items-center gap-2 ${alignClass}`}>
      <img
        src={note.avatarUrl}
        alt={note.authorName}
        width={30}
        height={30}
        loading="lazy"
        decoding="async"
        referrerPolicy="no-referrer"
        className="h-[30px] w-[30px] shrink-0 rounded-full object-cover ring-1 ring-black/15"
      />
      <div className="min-w-0 leading-tight">
        <p
          className="truncate text-[12px] font-semibold tracking-[-0.012em]"
          style={{ color: palette.suggestedText }}
        >
          {note.authorName}
        </p>
        <p
          className="mt-0.5 truncate text-[10.5px] font-medium tracking-[-0.006em]"
          style={{ color: palette.suggestedText, opacity: 0.72 }}
        >
          {note.designation}
        </p>
      </div>
    </div>
  );
}

/**
 * Organic "Notes from the wall" sticky-note testimonial wall for the homepage.
 * Uses classic Post-it paper colors with yellow/pink overlaps, legible handwritten
 * typefaces, realistic portraits, marker highlights, and 1:1 pointer dragging.
 */
export function StickyTestimonialsWall() {
  const [layoutTier, setLayoutTier] = useState<WallLayoutTier>(getWallLayoutTier);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [pinnedIds, setPinnedIds] = useState<Record<string, boolean>>({});
  const [offsets, setOffsets] = useState<Record<string, DragOffset>>({});
  const [stackOrder, setStackOrder] = useState<string[]>(() =>
    [...STICKY_WALL_TESTIMONIALS]
      .sort((a, b) => a.baseZ - b.baseZ)
      .map((n) => n.id),
  );

  const dragSessionRef = useRef<ActiveDragSession | null>(null);
  const suppressClickIdRef = useRef<string | null>(null);

  useEffect(() => {
    const updateTier = () => setLayoutTier(getWallLayoutTier());
    updateTier();
    window.addEventListener('resize', updateTier, { passive: true });
    return () => window.removeEventListener('resize', updateTier);
  }, []);

  const bringToFront = useCallback((id: string) => {
    setStackOrder((prev) => {
      if (prev[prev.length - 1] === id) return prev;
      return [...prev.filter((item) => item !== id), id];
    });
  }, []);

  const togglePin = useCallback(
    (id: string) => {
      if (suppressClickIdRef.current === id) {
        suppressClickIdRef.current = null;
        return;
      }
      playTick();
      bringToFront(id);
      setActiveId(id);
      setPinnedIds((prev) => ({ ...prev, [id]: !prev[id] }));
    },
    [bringToFront],
  );

  const handlePointerDown = useCallback(
    (id: string, e: React.PointerEvent<HTMLDivElement>) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      const el = e.currentTarget;
      const currentOffset = offsets[id] ?? { x: 0, y: 0 };

      bringToFront(id);
      setDraggingId(id);
      suppressClickIdRef.current = null;

      dragSessionRef.current = {
        id,
        el,
        pointerId: e.pointerId,
        startClientX: e.clientX,
        startClientY: e.clientY,
        originX: currentOffset.x,
        originY: currentOffset.y,
        moved: false,
      };

      try {
        el.setPointerCapture(e.pointerId);
      } catch {
        // Ignore synthetic environments without pointer capture
      }
    },
    [offsets, bringToFront],
  );

  const handlePointerMove = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const session = dragSessionRef.current;
    if (!session || session.pointerId !== e.pointerId) return;

    const rawDx = e.clientX - session.startClientX;
    const rawDy = e.clientY - session.startClientY;

    if (!session.moved && Math.hypot(rawDx, rawDy) > 5) {
      session.moved = true;
      suppressClickIdRef.current = session.id;
    }

    if (session.moved) {
      const clamped = clampDragOffset(
        session.originX + rawDx,
        session.originY + rawDy,
      );
      session.el.style.transform = `translate3d(${clamped.x.toFixed(1)}px, ${clamped.y.toFixed(1)}px, 0) scale(1.025)`;
    }
  }, []);

  const finishDrag = useCallback((e: React.PointerEvent<HTMLDivElement>) => {
    const session = dragSessionRef.current;
    if (!session || session.pointerId !== e.pointerId) return;

    dragSessionRef.current = null;
    setDraggingId(null);

    try {
      if (session.el.hasPointerCapture(e.pointerId)) {
        session.el.releasePointerCapture(e.pointerId);
      }
    } catch {
      // Ignore synthetic environments without pointer capture
    }

    if (session.moved) {
      const next = clampDragOffset(
        session.originX + (e.clientX - session.startClientX),
        session.originY + (e.clientY - session.startClientY),
      );
      session.el.style.transform = `translate3d(${next.x.toFixed(1)}px, ${next.y.toFixed(1)}px, 0)`;
      setOffsets((prev) => ({
        ...prev,
        [session.id]: next,
      }));
      playTick();
      window.setTimeout(() => {
        if (suppressClickIdRef.current === session.id) {
          suppressClickIdRef.current = null;
        }
      }, 80);
    } else {
      session.el.style.transform = `translate3d(${session.originX.toFixed(1)}px, ${session.originY.toFixed(1)}px, 0)`;
    }
  }, []);

  const resolveZIndex = (note: StickyWallTestimonial, isElevated: boolean, isPinned: boolean) => {
    if (draggingId === note.id) return 60;
    if (isElevated) return 45;
    const orderIdx = stackOrder.indexOf(note.id);
    const dynamicLayer = orderIdx >= 0 ? 10 + orderIdx : note.baseZ;
    return isPinned ? dynamicLayer + 6 : dynamicLayer;
  };

  return (
    <section
      aria-labelledby="sticky-wall-heading"
      className="relative overflow-x-clip bg-[var(--apple-bg)] py-10 sm:py-14"
    >
      <div className="mx-auto max-w-[1160px] px-5 sm:px-8">
        {/* Clean editorial header + tight one-line byline */}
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

        {/* Desktop (>= 1120px): Compact overlapping Post-it cluster with 1:1 dragging */}
        {layoutTier === 'desktop' && (
          <div
            className="relative mx-auto mt-6 max-w-[1070px] select-none"
            style={{ height: '332px' }}
            aria-label="Draggable sticky notes from collaborators"
          >
            {STICKY_WALL_TESTIMONIALS.map((note) => {
              const palette = STICKY_COLOR_THEMES[note.theme];
              const isPinned = Boolean(pinnedIds[note.id]);
              const isElevated = activeId === note.id;
              const isDragging = draggingId === note.id;
              const dragOffset = offsets[note.id] ?? { x: 0, y: 0 };

              const positionStyle: React.CSSProperties =
                note.desktopAnchor === 'right'
                  ? {
                      position: 'absolute',
                      right: `${note.desktopOffsetPct}%`,
                      top: `${note.desktopTopPx}px`,
                      zIndex: resolveZIndex(note, isElevated, isPinned),
                      transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0)`,
                      cursor: isDragging ? 'grabbing' : 'grab',
                      touchAction: 'none',
                      transition: isDragging
                        ? 'none'
                        : 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
                    }
                  : {
                      position: 'absolute',
                      left: `${note.desktopOffsetPct}%`,
                      top: `${note.desktopTopPx}px`,
                      zIndex: resolveZIndex(note, isElevated, isPinned),
                      transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0)`,
                      cursor: isDragging ? 'grabbing' : 'grab',
                      touchAction: 'none',
                      transition: isDragging
                        ? 'none'
                        : 'transform 180ms cubic-bezier(0.22, 1, 0.36, 1)',
                    };

              return (
                <div
                  key={note.id}
                  data-sticky-note-id={note.id}
                  style={positionStyle}
                  onPointerDown={(e) => handlePointerDown(note.id, e)}
                  onPointerMove={handlePointerMove}
                  onPointerUp={finishDrag}
                  onPointerCancel={finishDrag}
                >
                  <StickyNote
                    text={`“${note.quote}”`}
                    highlightPhrase={note.highlightPhrase}
                    theme={note.theme}
                    paperContrast={note.paperContrast}
                    textColor={palette.suggestedText}
                    fontPreset={note.fontPreset}
                    fontSize={note.fontSize}
                    lineHeight={note.lineHeight}
                    letterSpacing={note.letterSpacing}
                    textAlign={note.textAlign}
                    verticalAlign={note.verticalAlign}
                    padding={note.padding}
                    width={note.width}
                    height={note.height}
                    curlSide={note.curlSide}
                    restCurl={note.restCurl}
                    hoverCurl={note.hoverCurl}
                    curlOpacity={note.curlOpacity}
                    restRotate={note.restRotate}
                    hoverRotate={note.hoverRotate}
                    hoverLift={9}
                    tilt3D={5}
                    shadowIntensity={1}
                    ruledLines={note.ruledLines}
                    paperGrain={note.paperGrain}
                    glueBand={note.glueBand}
                    pinCurled={isPinned}
                    style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
                    onHoverChange={(hovered) => {
                      if (hovered) {
                        setActiveId(note.id);
                      } else {
                        setActiveId((curr) => (curr === note.id ? null : curr));
                      }
                    }}
                    onTogglePin={() => togglePin(note.id)}
                    footer={<NoteAuthorFooter note={note} />}
                  />
                </div>
              );
            })}
          </div>
        )}

        {/* Tablet (700px-1119px): Tight overlapping two-column scatter with dragging */}
        {layoutTier === 'tablet' && (
          <div
            className="mx-auto mt-6 grid max-w-[680px] grid-cols-2 items-start gap-x-2 gap-y-1"
            aria-label="Draggable sticky notes from collaborators"
          >
            {STICKY_WALL_TESTIMONIALS.map((note, idx) => {
              const palette = STICKY_COLOR_THEMES[note.theme];
              const isPinned = Boolean(pinnedIds[note.id]);
              const isElevated = activeId === note.id;
              const isDragging = draggingId === note.id;
              const dragOffset = offsets[note.id] ?? { x: 0, y: 0 };

              const offsetClasses = [
                'justify-self-end',
                'mt-7 justify-self-start',
                '-mt-7 justify-self-end',
                'mt-3 justify-self-start',
                '-mt-6 justify-self-end',
                'mt-2 justify-self-start',
              ][idx];

              return (
                <div
                  key={note.id}
                  data-sticky-note-id={note.id}
                  className={`relative ${offsetClasses || ''}`}
                  style={{
                    zIndex: resolveZIndex(note, isElevated, isPinned),
                    transform: `translate3d(${dragOffset.x}px, ${dragOffset.y}px, 0)`,
                    cursor: isDragging ? 'grabbing' : 'grab',
                    touchAction: 'none',
                  }}
                  onPointerDown={(e) => handlePointerDown(note.id, e)}
                  onPointerMove={handlePointerMove}
                  onPointerUp={finishDrag}
                  onPointerCancel={finishDrag}
                >
                  <StickyNote
                    text={`“${note.quote}”`}
                    highlightPhrase={note.highlightPhrase}
                    theme={note.theme}
                    paperContrast={note.paperContrast}
                    textColor={palette.suggestedText}
                    fontPreset={note.fontPreset}
                    fontSize={note.fontSize}
                    lineHeight={note.lineHeight}
                    letterSpacing={note.letterSpacing}
                    textAlign={note.textAlign}
                    verticalAlign={note.verticalAlign}
                    padding={note.padding}
                    width={note.width}
                    height={note.height}
                    curlSide={note.curlSide}
                    restCurl={note.restCurl}
                    hoverCurl={note.hoverCurl}
                    curlOpacity={note.curlOpacity}
                    restRotate={note.restRotate}
                    hoverRotate={note.hoverRotate}
                    hoverLift={8}
                    tilt3D={4}
                    shadowIntensity={1}
                    ruledLines={note.ruledLines}
                    paperGrain={note.paperGrain}
                    glueBand={note.glueBand}
                    pinCurled={isPinned}
                    style={{ cursor: isDragging ? 'grabbing' : 'grab' }}
                    onHoverChange={(hovered) => {
                      if (hovered) {
                        setActiveId(note.id);
                      } else {
                        setActiveId((curr) => (curr === note.id ? null : curr));
                      }
                    }}
                    onTogglePin={() => togglePin(note.id)}
                    footer={<NoteAuthorFooter note={note} />}
                  />
                </div>
              );
            })}
          </div>
        )}

        {/* Mobile (< 700px): Compact staggered vertical stack preserving effortless page scroll */}
        {layoutTier === 'mobile' && (
          <div
            className="mt-6 flex flex-col gap-3 px-2"
            aria-label="Sticky notes from collaborators"
          >
            {STICKY_WALL_TESTIMONIALS.map((note) => {
              const palette = STICKY_COLOR_THEMES[note.theme];
              const isPinned = Boolean(pinnedIds[note.id]);
              const alignClass =
                note.mobileAlign === 'start'
                  ? 'self-start'
                  : note.mobileAlign === 'end'
                    ? 'self-end'
                    : 'self-center';

              return (
                <div key={note.id} className={alignClass}>
                  <StickyNote
                    text={`“${note.quote}”`}
                    highlightPhrase={note.highlightPhrase}
                    theme={note.theme}
                    paperContrast={note.paperContrast}
                    textColor={palette.suggestedText}
                    fontPreset={note.fontPreset}
                    fontSize={note.fontSize}
                    lineHeight={note.lineHeight}
                    letterSpacing={note.letterSpacing}
                    textAlign={note.textAlign}
                    verticalAlign={note.verticalAlign}
                    padding={note.padding}
                    width={230}
                    height={206}
                    curlSide={note.curlSide}
                    restCurl={note.restCurl}
                    hoverCurl={note.hoverCurl}
                    curlOpacity={note.curlOpacity}
                    restRotate={note.restRotate * 0.55}
                    hoverRotate={note.hoverRotate * 0.55}
                    hoverLift={6}
                    tilt3D={0}
                    shadowIntensity={0.95}
                    ruledLines={note.ruledLines}
                    paperGrain={note.paperGrain}
                    glueBand={note.glueBand}
                    pinCurled={isPinned}
                    onTogglePin={() => togglePin(note.id)}
                    footer={<NoteAuthorFooter note={note} />}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
