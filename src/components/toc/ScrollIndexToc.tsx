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

export interface ScrollIndexTocProps {
  chapters: readonly ScrollIndexChapter[];
  activeChapter: string;
  readingProgress?: number;
  narratingChapterId?: string | null;
  onSelectChapter: (id: string) => void;
  className?: string;
}

interface MeasuredSection {
  id: string;
  num: string;
  text: string;
  at: number;
  pos: number;
}

// Proportional rail geometry & silky scroll-damping physics
const RAIL_HEIGHT = 264;
const JUMP_OFFSET = STICKY_HEADER_HEIGHT_PX + ANCHOR_BREATHING_ROOM_PX;
const SWELL = 1.45;
const REACH = 28;
const SNAP_PX = 18;

/**
 * Marks each tick ahead, current, or passed and maintains a single roving tab stop.
 */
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
 * Proportional Scroll Index Table of Contents.
 * - On Overview (first chapter): displays all chapter labels cleanly so readers immediately
 *   see the full story outline and can jump directly to any section.
 * - Past Overview: smoothly dissolves inactive chapter labels away, keeping only the
 *   current active chapter visible until hovered, focused, or scrubbed.
 * - Continuous damped 60fps playhead + per-chapter GPU cross-fade transitions ensure
 *   scrolling between chapters glides effortlessly without abrupt cuts.
 */
export function ScrollIndexToc({
  chapters,
  activeChapter,
  readingProgress = 0,
  narratingChapterId = null,
  onSelectChapter,
  className,
}: ScrollIndexTocProps) {
  const railRef = useRef<HTMLDivElement>(null);
  const headRef = useRef<HTMLSpanElement>(null);
  const tickRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const onSelectRef = useRef(onSelectChapter);
  onSelectRef.current = onSelectChapter;

  const activeChapterRef = useRef(activeChapter);
  activeChapterRef.current = activeChapter;

  const readingProgressRef = useRef(readingProgress);
  readingProgressRef.current = readingProgress;

  const [isHovered, setIsHovered] = useState(false);
  const [isFocusWithin, setIsFocusWithin] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [hoveredChapterIndex, setHoveredChapterIndex] = useState<number | null>(null);
  const [liveActiveIndex, setLiveActiveIndex] = useState<number>(() => {
    const idx = chapters.findIndex((c) => c.id === activeChapter);
    return idx >= 0 ? idx : 0;
  });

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

  const api = useRef<{
    jump: (index: number) => void;
    focusIndex: (index: number) => void;
  }>({
    jump: () => undefined,
    focusIndex: () => undefined,
  });

  useEffect(() => {
    const rail = railRef.current;
    const head = headRef.current;
    if (!(rail && head)) return;

    const reduceMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let list: MeasuredSection[] = [];
    let hasDomAnchors = false;
    let start = 0;
    let end = 1;
    let active = -1;
    let height = RAIL_HEIGHT;
    let raf = 0;
    let hover: number | null = null;
    let lastScrubbedId: string | null = null;
    let displayHeadY: number | null = null;
    let drag: {
      id: number;
      moved: boolean;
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

        // Guarantee generous vertical breathing room so all chapter labels read cleanly
        // without collisions on Overview or when expanded on hover.
        const minGap =
          rawList.length > 1
            ? Math.min(0.14, 0.92 / (rawList.length - 1))
            : 0;
        for (let i = 1; i < rawList.length; i++) {
          if (rawList[i].pos - rawList[i - 1].pos < minGap) {
            rawList[i].pos = rawList[i - 1].pos + minGap;
          }
        }
        // Normalize smoothly back into [0, 1] if spacing pushed the tail past 1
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

    const fraction = () => {
      if (!hasDomAnchors) {
        return Math.min(Math.max(readingProgressRef.current, 0), 1);
      }
      return Math.min(Math.max((window.scrollY - start) / (end - start), 0), 1);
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

    const currentIndex = () => {
      if (!hasDomAnchors) {
        const propIdx = list.findIndex((s) => s.id === activeChapterRef.current);
        return propIdx >= 0 ? propIdx : 0;
      }
      const scroll = window.scrollY + 12;
      let index = 0;
      for (let i = 0; i < list.length; i++) {
        if (list[i].at <= scroll) {
          index = i;
        }
      }
      return index;
    };

    const paint = () => {
      raf = 0;
      let moving = false;

      // Damped continuous 60fps playhead interpolation so scroll-wheel steps
      // glide like fluid rather than stepping abruptly.
      const targetHeadY = fraction() * height;
      if (displayHeadY === null || reduceMotion || drag) {
        displayHeadY = targetHeadY;
      } else {
        const delta = targetHeadY - displayHeadY;
        if (Math.abs(delta) < 0.25) {
          displayHeadY = targetHeadY;
        } else {
          displayHeadY += delta * 0.16;
          moving = true;
        }
      }
      head.style.transform = `translate3d(0, ${displayHeadY.toFixed(2)}px, 0)`;

      const now = currentIndex();
      if (now !== active) {
        active = now;
        markTicks(tickRefs.current, active);
        setLiveActiveIndex(active);
      }

      // Smooth Gaussian dock-swell magnification around pointer
      tickRefs.current.forEach((tick, i) => {
        if (!tick) return;
        const y = (list[i]?.pos ?? 0) * height;
        const target =
          hover === null || reduceMotion
            ? 1
            : 1 + SWELL * Math.exp(-((hover - y) ** 2) / (2 * REACH * REACH));
        const value = (swell[i] ?? 1) + (target - (swell[i] ?? 1)) * 0.24;
        swell[i] = Math.abs(value - target) < 0.005 ? target : value;
        moving ||= swell[i] !== target;
        tick.style.setProperty('--swell', swell[i].toFixed(3));
      });

      if (moving) {
        schedule();
      }
    };

    function schedule() {
      if (!raf) {
        raf = window.requestAnimationFrame(paint);
      }
    }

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
      drag = { id: event.pointerId, moved: false, y, t: event.timeStamp, v: 0 };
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
        drag.moved ||= Math.abs(y - drag.y) > 3;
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

      // Project flick momentum and snap magnetically to nearest chapter within SNAP_PX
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

    const onScroll = () => schedule();

    measure();
    paint();

    // Re-measure after layout settles (images, fonts, reading depth toggles)
    const resizeObserver = new ResizeObserver(() => {
      measure();
      schedule();
    });
    resizeObserver.observe(document.body);
    window.addEventListener('resize', measure, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    rail.addEventListener('pointerdown', onDown);
    rail.addEventListener('pointermove', onMove);
    rail.addEventListener('pointerup', onUp);
    rail.addEventListener('pointercancel', onUp);
    rail.addEventListener('pointerleave', onLeave);

    return () => {
      window.cancelAnimationFrame(raf);
      resizeObserver.disconnect();
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', onScroll);
      rail.removeEventListener('pointerdown', onDown);
      rail.removeEventListener('pointermove', onMove);
      rail.removeEventListener('pointerup', onUp);
      rail.removeEventListener('pointercancel', onUp);
      rail.removeEventListener('pointerleave', onLeave);
    };
  }, [chapters]);

  // Keep ticks and controlled active state synced whenever props change
  useEffect(() => {
    tickRefs.current.length = sections.length;
    const idx = sections.findIndex((c) => c.id === activeChapter);
    if (idx >= 0) {
      markTicks(tickRefs.current, idx);
      setLiveActiveIndex(idx);
    }
    if (headRef.current && sections.length > 0 && !document.getElementById(sections[0].id)) {
      const clamped = Math.min(Math.max(readingProgress, 0), 1);
      headRef.current.style.transform = `translate3d(0, ${(clamped * RAIL_HEIGHT).toFixed(2)}px, 0)`;
    }
  }, [activeChapter, readingProgress, sections]);

  const onTickKey = (index: number, event: KeyboardEvent<HTMLButtonElement>) => {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return;
    event.preventDefault();
    const next = Math.min(
      Math.max(index + (event.key === 'ArrowDown' ? 1 : -1), 0),
      sections.length - 1,
    );
    tickRefs.current[next]?.focus();
  };

  // Show every chapter label while on Overview (index 0) so readers see the complete arc,
  // then gently dissolve inactive chapters past Overview until hovered, focused, or dragged.
  const isOnOverview = liveActiveIndex === 0;
  const showAllLabels = isOnOverview || isHovered || isFocusWithin || isDragging;

  return (
    <nav
      aria-label="Table of contents"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => {
        setIsHovered(false);
        setHoveredChapterIndex(null);
      }}
      onFocus={() => setIsFocusWithin(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setIsFocusWithin(false);
          setHoveredChapterIndex(null);
        }
      }}
      className={cn('relative z-10 flex w-full max-w-[228px] flex-col items-start', className)}
    >
      <div className="relative w-full" style={{ height: RAIL_HEIGHT }}>
        {/* Left interactive scrub rail with proportional ticks and damped continuous playhead */}
        <div
          ref={railRef}
          className="absolute inset-y-0 left-0 z-20 w-9 cursor-pointer touch-none select-none data-[dragging]:cursor-grabbing"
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
              className="group absolute left-0 h-5 w-4 -translate-y-1/2 rounded-sm outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)]"
            >
              <span className="absolute left-0 top-1/2 h-[1.5px] w-full origin-left -translate-y-1/2 scale-x-[var(--swell,1)] rounded-full bg-[var(--apple-separator-strong)] transition-colors duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[state=current]:bg-[var(--apple-blue)] group-data-[state=passed]:bg-[var(--apple-label-primary)]/55" />
            </button>
          ))}

          {/* Continuous damped reading playhead — glides smoothly between chapters */}
          <span
            ref={headRef}
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-0 h-[2px] w-6 -translate-y-1/2 rounded-full bg-[var(--apple-blue)] will-change-transform"
          />
        </div>

        {/* Positioned chapter labels aligned to each tick — silky GPU cross-fade without hard cuts */}
        <div className="pointer-events-none absolute inset-y-0 left-9 right-0">
          {sections.map((section, index) => {
            const isActive = index === liveActiveIndex;
            const isRowHovered = hoveredChapterIndex === index;
            const isVisible = isActive || showAllLabels;
            const isNarrating = narratingChapterId === section.id;

            // Delicate stagger when expanding/collapsing Overview <-> deep reading
            const staggerMs = isActive ? 0 : Math.min(index * 20, 120);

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
                  opacity: isActive
                    ? 1
                    : isVisible
                      ? isRowHovered
                        ? 1
                        : 0.62
                      : 0,
                  transform: isVisible
                    ? 'translate3d(0, -50%, 0)'
                    : 'translate3d(-7px, -50%, 0)',
                  transitionDelay: `${staggerMs}ms`,
                }}
                className={cn(
                  'absolute left-0 right-0 flex items-center gap-1.5 py-1 text-left text-[13.5px] font-medium leading-[1.3] tracking-[-0.014em] will-change-[transform,opacity] transition-[opacity,transform,color] duration-[420ms] ease-[cubic-bezier(0.22,1,0.36,1)]',
                  isVisible ? 'pointer-events-auto cursor-pointer' : 'pointer-events-none',
                  isActive || isRowHovered
                    ? 'text-[var(--apple-label-primary)]'
                    : 'text-[var(--apple-label-secondary)]',
                )}
              >
                <span className="truncate">{section.text}</span>
                {isNarrating && (
                  <AudioLines
                    size={12}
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
