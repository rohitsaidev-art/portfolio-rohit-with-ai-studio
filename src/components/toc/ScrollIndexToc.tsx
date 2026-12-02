import {
  type KeyboardEvent,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { AudioLines } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { getLenisInstance } from '../../utils/smoothScroll';
import {
  ANCHOR_BREATHING_ROOM_PX,
  STICKY_HEADER_HEIGHT_PX,
} from '../../utils/scroll';
import { playTick } from '../../utils/soundEngine';

export interface ScrollIndexChapter {
  id: string;
  num: string;
  label: string;
  subtitle?: string;
}

export type ScrollIndexLineStyle = 'standard' | 'micro' | 'none';

export interface ScrollIndexTocProps {
  chapters: readonly ScrollIndexChapter[];
  activeChapter: string;
  readingProgress?: number;
  narratingChapterId?: string | null;
  onSelectChapter: (id: string) => void;
  /** Visual simplification presets for idle/active indicator lines */
  lineStyle?: ScrollIndexLineStyle;
  /** Optional override for interactive previews (TOC Lab) */
  previewCollapsed?: boolean;
  className?: string;
}

interface MeasuredSection {
  id: string;
  num: string;
  text: string;
  at: number;
  pos: number;
}

// Compact rail geometry & restrained hover swell (zero line-to-label collision)
const RAIL_HEIGHT = 168;
const JUMP_OFFSET = STICKY_HEADER_HEIGHT_PX + ANCHOR_BREATHING_ROOM_PX;
const REACH = 20;
const SNAP_PX = 16;

function markTicks(ticks: (HTMLButtonElement | null)[], activeIndex: number) {
  ticks.forEach((tick, i) => {
    if (!tick) return;
    let state = 'ahead';
    if (i === activeIndex) {
      state = 'current';
    } else if (i < activeIndex) {
      state = 'passed';
    }
    tick.dataset.state = state;
    tick.tabIndex = i === Math.max(activeIndex, 0) ? 0 : -1;
    if (i === activeIndex) {
      tick.setAttribute('aria-current', 'location');
    } else {
      tick.removeAttribute('aria-current');
    }
  });
}

/**
 * Minimalist Compact Scroll Index Table of Contents.
 * - Completely transparent floating typography + ticks directly on the canvas (zero hover box, border, or backdrop).
 * - On Overview (first chapter): displays all chapter labels cleanly.
 * - Past Overview: fades inactive chapter labels away, keeping the current active chapter visible until hovered or focused.
 * - Guaranteed horizontal clearance so ticks never collide with chapter labels.
 */
export function ScrollIndexToc({
  chapters,
  activeChapter,
  narratingChapterId = null,
  onSelectChapter,
  lineStyle = 'standard',
  previewCollapsed,
  className,
}: ScrollIndexTocProps) {
  const railRef = useRef<HTMLDivElement>(null);
  const tickRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const onSelectRef = useRef(onSelectChapter);
  onSelectRef.current = onSelectChapter;

  const activeChapterRef = useRef(activeChapter);
  activeChapterRef.current = activeChapter;

  const [isHovered, setIsHovered] = useState(false);
  const [isFocusWithin, setIsFocusWithin] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [hoveredChapterIndex, setHoveredChapterIndex] = useState<number | null>(null);

  const fallbackSections = useMemo(
    () =>
      chapters.map((ch, i) => ({
        id: ch.id,
        num: ch.num,
        text: ch.label,
        pos: chapters.length <= 1 ? 0 : i / (chapters.length - 1),
      })),
    [chapters],
  );

  const [sections, setSections] = useState<
    { id: string; num: string; text: string; pos: number }[]
  >(fallbackSections);

  const activeIndex = useMemo(() => {
    const idx = sections.findIndex((c) => c.id === activeChapter);
    return idx >= 0 ? idx : 0;
  }, [sections, activeChapter]);

  const activeIndexRef = useRef(activeIndex);
  activeIndexRef.current = activeIndex;

  const schedulePaintRef = useRef<(() => void) | null>(null);

  const swellFactor = lineStyle === 'micro' ? 1.25 : lineStyle === 'none' ? 0 : 0.4;
  const activeRestSwell = lineStyle === 'micro' ? 2.0 : 1;

  const api = useRef<{
    jump: (index: number) => void;
    focusIndex: (index: number) => void;
    resetHover: () => void;
  }>({
    jump: () => undefined,
    focusIndex: () => undefined,
    resetHover: () => undefined,
  });

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;

    const reduceMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let list: MeasuredSection[] = [];
    let hasDomAnchors = false;
    let start = 0;
    let end = 1;
    let height = RAIL_HEIGHT;
    let raf = 0;
    let lastPaintMs = 0;
    let hover: number | null = null;
    let lastScrubbedId: string | null = null;
    let drag: {
      id: number;
      moved: boolean;
      startY: number;
      y: number;
      t: number;
      v: number;
    } | null = null;
    const swell: number[] = [];

    const setWindowScrollImmediate = (value: number) => {
      const clamped = Math.max(0, value);
      const lenis = getLenisInstance();
      if (lenis) {
        lenis.scrollTo(clamped, { immediate: true });
      } else {
        window.scrollTo(0, clamped);
      }
    };

    const measure = () => {
      const scrollY = window.scrollY;
      const domItems = chapters
        .map((ch) => ({
          ch,
          el: document.getElementById(ch.id),
        }))
        .filter(
          (entry): entry is { ch: ScrollIndexChapter; el: HTMLElement } =>
            entry.el !== null,
        );

      height = rail.clientHeight || RAIL_HEIGHT;

      if (domItems.length === chapters.length && domItems.length > 0) {
        hasDomAnchors = true;
        const firstRect = domItems[0].el.getBoundingClientRect();
        const lastRect = domItems[domItems.length - 1].el.getBoundingClientRect();

        const firstTop = firstRect.top + scrollY;
        const lastBottom = lastRect.bottom + scrollY;
        const maxDocScroll = Math.max(
          document.documentElement.scrollHeight - window.innerHeight,
          0,
        );

        start = Math.max(firstTop - JUMP_OFFSET, 0);
        end = Math.max(
          Math.min(lastBottom - window.innerHeight * 0.45, maxDocScroll),
          start + 1,
        );

        const rawList = domItems.map(({ ch, el }) => {
          const at = Math.min(
            Math.max(el.getBoundingClientRect().top + scrollY - JUMP_OFFSET, start),
            end,
          );
          return {
            id: ch.id,
            num: ch.num,
            text: ch.label,
            at,
            pos: Math.min(Math.max((at - start) / (end - start), 0), 1),
          };
        });

        const minGap =
          rawList.length > 1
            ? Math.min(0.155, 0.94 / (rawList.length - 1))
            : 0;
        for (let i = 1; i < rawList.length; i++) {
          if (rawList[i].pos - rawList[i - 1].pos < minGap) {
            rawList[i].pos = rawList[i - 1].pos + minGap;
          }
        }
        const maxPos = rawList[rawList.length - 1]?.pos ?? 1;
        if (maxPos > 1) {
          for (let i = 0; i < rawList.length; i++) {
            rawList[i].pos = rawList[i].pos / maxPos;
          }
        }

        list = rawList;
      } else {
        hasDomAnchors = false;
        start = 0;
        end = 1;
        list = chapters.map((ch, i) => {
          const pos = chapters.length <= 1 ? 0 : i / (chapters.length - 1);
          return {
            id: ch.id,
            num: ch.num,
            text: ch.label,
            at: pos,
            pos,
          };
        });
      }

      setSections(
        list.map(({ id, num, text, pos }) => ({ id, num, text, pos })),
      );
    };

    const nearest = (y: number) => {
      let best = -1;
      let distance = Number.POSITIVE_INFINITY;
      list.forEach((s, i) => {
        const d = Math.abs(s.pos * height - y);
        if (d < distance) {
          distance = d;
          best = i;
        }
      });
      return { index: best, distance };
    };

    const paint = (nowMs = performance.now()) => {
      raf = 0;
      const dt = lastPaintMs ? Math.min((nowMs - lastPaintMs) / 1000, 0.05) : 1 / 60;
      lastPaintMs = nowMs;
      const damp = reduceMotion ? 1 : 1 - Math.exp(-dt * 11);
      let moving = false;

      tickRefs.current.forEach((tick, i) => {
        if (!tick) return;
        const y = (list[i]?.pos ?? 0) * height;
        const restTarget = i === activeIndexRef.current ? activeRestSwell : 1;
        const hoverTarget =
          hover === null || reduceMotion || swellFactor === 0
            ? 1
            : 1 + swellFactor * Math.exp(-((hover - y) ** 2) / (2 * REACH * REACH));
        const target = Math.max(restTarget, hoverTarget);
        const current = swell[i] ?? restTarget;
        const value = current + (target - current) * damp;
        swell[i] = Math.abs(value - target) < 0.004 ? target : value;
        moving ||= swell[i] !== target;
        const bar = tick.firstElementChild as HTMLElement | null;
        if (bar) {
          bar.style.transform = `translate3d(0, -50%, 0) scaleX(${swell[i].toFixed(3)})`;
        }
      });

      if (moving) {
        schedule();
      } else {
        lastPaintMs = 0;
      }
    };

    function schedule() {
      if (!raf) {
        raf = window.requestAnimationFrame(paint);
      }
    }

    schedulePaintRef.current = schedule;

    api.current = {
      jump: (index) => {
        const section = list[index];
        if (!section) return;
        playTick();
        onSelectRef.current(section.id);
      },
      focusIndex: (index) => {
        hover = (list[index]?.pos ?? 0) * height;
        setHoveredChapterIndex(index);
        schedule();
      },
      resetHover: () => {
        if (drag) return;
        hover = null;
        setHoveredChapterIndex(null);
        schedule();
      },
    };

    const railY = (event: PointerEvent) =>
      Math.min(Math.max(event.clientY - rail.getBoundingClientRect().top, 0), height);

    const scrub = (y: number) => {
      if (hasDomAnchors) {
        setWindowScrollImmediate(start + (y / height) * (end - start));
      } else {
        const hit = nearest(y);
        const section = list[hit.index];
        if (section && section.id !== lastScrubbedId) {
          lastScrubbedId = section.id;
          onSelectRef.current(section.id);
        }
      }
    };

    const onDown = (event: PointerEvent) => {
      if (drag || event.button !== 0) return;
      event.preventDefault();
      rail.setPointerCapture(event.pointerId);
      const y = railY(event);
      lastScrubbedId = null;
      drag = {
        id: event.pointerId,
        moved: false,
        startY: y,
        y,
        t: event.timeStamp,
        v: 0,
      };
      hover = y;
      rail.dataset.dragging = '';
      setIsDragging(true);
      setHoveredChapterIndex(nearest(y).index);
      schedule();
    };

    const onMove = (event: PointerEvent) => {
      const y = railY(event);
      if (drag && event.pointerId === drag.id) {
        const dt = Math.max(event.timeStamp - drag.t, 1);
        drag.v = drag.v * 0.4 + ((y - drag.y) / dt) * 0.6;
        drag.moved ||= Math.abs(y - drag.startY) > 5;
        drag.y = y;
        drag.t = event.timeStamp;
        if (drag.moved) {
          scrub(y);
        }
      } else if (event.pointerType !== 'mouse') {
        return;
      }
      hover = y;
      setHoveredChapterIndex(nearest(y).index);
      schedule();
    };

    const onUp = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.id) return;
      const { moved, y, v } = drag;
      drag = null;
      delete rail.dataset.dragging;
      setIsDragging(false);
      if (event.pointerType !== 'mouse') {
        hover = null;
        setHoveredChapterIndex(null);
      }

      const projected = moved ? y + v * 120 : y;
      const hit = nearest(projected);
      if (hit.index >= 0 && (!moved || hit.distance < SNAP_PX)) {
        api.current.jump(hit.index);
      }
      schedule();
    };

    const onLeave = () => {
      if (drag) return;
      hover = null;
      setHoveredChapterIndex(null);
      schedule();
    };

    measure();
    paint();

    const resizeObserver = new ResizeObserver(() => {
      measure();
      schedule();
    });
    resizeObserver.observe(document.body);
    window.addEventListener('resize', measure, { passive: true });
    rail.addEventListener('pointerdown', onDown);
    rail.addEventListener('pointermove', onMove);
    rail.addEventListener('pointerup', onUp);
    rail.addEventListener('pointercancel', onUp);
    rail.addEventListener('pointerleave', onLeave);

    return () => {
      schedulePaintRef.current = null;
      window.cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      window.removeEventListener('resize', measure);
      rail.removeEventListener('pointerdown', onDown);
      rail.removeEventListener('pointermove', onMove);
      rail.removeEventListener('pointerup', onUp);
      rail.removeEventListener('pointercancel', onUp);
      rail.removeEventListener('pointerleave', onLeave);
    };
  }, [chapters, swellFactor, activeRestSwell]);

  useEffect(() => {
    tickRefs.current.length = sections.length;
    markTicks(tickRefs.current, activeIndex);
    schedulePaintRef.current?.();
  }, [activeIndex, sections.length]);

  const onTickKey = (index: number, event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const next = Math.min(
      Math.max(index + (event.key === 'ArrowDown' ? 1 : -1), 0),
      sections.length - 1,
    );
    tickRefs.current[next]?.focus();
  };

  const isRailEngaged = isHovered || isFocusWithin || isDragging;
  const showAllLabels = previewCollapsed === true ? isRailEngaged : true;

  const isPureType = lineStyle === 'none';
  const isMicro = lineStyle === 'micro';

  const labelLeftClass = isPureType ? 'left-0' : isMicro ? 'left-[18px]' : 'left-6';
  const tickBaseWidthClass = isMicro ? 'w-[4px]' : 'w-[10px]';
  const railWidthClass = isMicro ? 'w-4' : 'w-5';

  return (
    <nav
      aria-label="Table of contents"
      data-line-style={lineStyle}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        api.current.resetHover();
      }}
      onFocus={() => setIsFocusWithin(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsFocusWithin(false);
          api.current.resetHover();
        }
      }}
      className={cn(
        'relative z-10 flex w-[156px] flex-col items-start',
        className,
      )}
    >
      <div className="relative w-full" style={{ height: RAIL_HEIGHT }}>
        {/* Left interactive scrub rail (hidden visually when lineStyle === 'none') */}
        <div
          ref={railRef}
          className={cn(
            'absolute inset-y-0 left-0 z-20 touch-none select-none data-[dragging]:cursor-grabbing',
            isPureType ? 'pointer-events-none w-0 overflow-hidden opacity-0' : `${railWidthClass} cursor-pointer`,
          )}
        >
          {sections.map((section, index) => (
            <button
              key={section.id}
              type="button"
              aria-label={section.text}
              data-state="ahead"
              tabIndex={index === 0 ? 0 : -1}
              style={{ top: `${(section.pos * 100).toFixed(3)}%` }}
              ref={(el) => {
                tickRefs.current[index] = el;
              }}
              onFocus={() => api.current.focusIndex(index)}
              onClick={(event) => {
                if (event.detail === 0) {
                  api.current.jump(index);
                }
              }}
              onKeyDown={(event) => onTickKey(index, event)}
              className={cn(
                'group absolute left-0 h-4 -translate-y-1/2 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)]',
                tickBaseWidthClass,
              )}
            >
              <span
                style={{ transform: 'translate3d(0, -50%, 0) scaleX(1)' }}
                className={cn(
                  'absolute left-0 top-1/2 w-full origin-left rounded-full transition-colors duration-[360ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none',
                  isMicro ? 'h-[2px]' : 'h-[1.5px]',
                  'bg-[var(--apple-separator-strong)] group-data-[state=current]:bg-[var(--apple-blue)] group-data-[state=passed]:bg-[var(--apple-label-primary)]/45',
                )}
              />
            </button>
          ))}
        </div>

        {/* Positioned chapter labels */}
        <div className={cn('pointer-events-none absolute inset-y-0 right-0', labelLeftClass)}>
          {sections.map((section, index) => {
            const isActive = index === activeIndex;
            const isRowHovered = hoveredChapterIndex === index;
            const isVisible = isActive || showAllLabels;
            const isNarrating = narratingChapterId === section.id;

            const targetOpacity = isActive
              ? 1
              : isVisible
                ? isRowHovered
                  ? 1
                  : isRailEngaged
                    ? 0.68
                    : 0.42
                : 0;

            return (
              <button
                key={section.id}
                type="button"
                tabIndex={-1}
                aria-hidden={!isVisible}
                onMouseEnter={() => {
                  setHoveredChapterIndex(index);
                  api.current.focusIndex(index);
                }}
                onMouseLeave={() => {
                  setHoveredChapterIndex((prev) => (prev === index ? null : prev));
                }}
                onClick={() => api.current.jump(index)}
                style={{
                  top: `${(section.pos * 100).toFixed(3)}%`,
                  opacity: targetOpacity,
                  transform: isVisible
                    ? 'translate3d(0, -50%, 0)'
                    : 'translate3d(-4px, -50%, 0)',
                }}
                className={cn(
                  'absolute left-0 right-0 flex items-center gap-1.5 py-0.5 pl-0.5 text-left text-[11.5px] font-medium leading-[1.2] tracking-[-0.012em] will-change-[transform,opacity] transition-[opacity,transform,color] duration-[360ms] ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none',
                  isVisible ? 'pointer-events-auto cursor-pointer' : 'pointer-events-none',
                  isActive
                    ? isPureType
                      ? 'text-[var(--apple-blue)]'
                      : 'text-[var(--apple-label-primary)]'
                    : isRowHovered
                      ? 'text-[var(--apple-label-primary)]'
                      : 'text-[var(--apple-label-secondary)]',
                )}
              >
                <span className="truncate">{section.text}</span>
                {isNarrating && (
                  <AudioLines
                    size={11}
                    strokeWidth={2}
                    aria-hidden="true"
                    className="shrink-0 text-[var(--apple-blue)]"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

export default ScrollIndexToc;
