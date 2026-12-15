import { useCallback, useMemo, useRef, useState } from 'react';
import {
  motion,
  useMotionValue,
  useSpring,
  useTransform,
  type MotionValue,
} from 'motion/react';
import type { TocChapter } from '../TableOfContents';
import { prefersReducedMotion } from '../../utils/scroll';
import { playTick } from '../../utils/soundEngine';

interface RuixenChapterScrubberProps {
  chapters: readonly TocChapter[];
  activeChapter: string;
  onSelectChapter: (chapterId: string) => void;
}

const ROW_STEP_PX = 8; // Vertical spacing between ticks (dense timeline feel)
const SUBDIVISIONS = 3; // Total slots per chapter interval (1 chapter tick + 2 micro-ticks)
const WAVE_RADIUS_PX = 44;
const IDLE_POINTER = -9999;

interface ScrubberTickProps {
  tickIndex: number;
  isChapterTick: boolean;
  isActiveChapter: boolean;
  isHoveredChapter: boolean;
  chapter?: TocChapter;
  pointerY: MotionValue<number>;
  showLabel: boolean;
  reduced: boolean;
  onSelect?: () => void;
}

function ScrubberTick({
  tickIndex,
  isChapterTick,
  isActiveChapter,
  isHoveredChapter,
  chapter,
  pointerY,
  showLabel,
  reduced,
  onSelect,
}: ScrubberTickProps) {
  const tickCenterY = tickIndex * ROW_STEP_PX + ROW_STEP_PX / 2;

  // Raised-cosine wave: 0.5 * (1 + cos(pi * min(1, |y - y0| / R)))
  const wave = useTransform(pointerY, (y) => {
    if (reduced || y < -1000) return 0;
    const dist = Math.abs(y - tickCenterY);
    if (dist >= WAVE_RADIUS_PX) return 0;
    return 0.5 * (1 + Math.cos((Math.PI * dist) / WAVE_RADIUS_PX));
  });

  const baseWidth = isChapterTick ? (isActiveChapter ? 18 : 11) : 6;
  const maxExtraWidth = isChapterTick ? 14 : 9;
  const width = useTransform(wave, (w) => baseWidth + w * maxExtraWidth);

  const baseOpacity = isChapterTick ? (isActiveChapter ? 1 : 0.36) : 0.16;
  const maxOpacity = isChapterTick ? 1 : 0.55;
  const opacity = useTransform(
    wave,
    (w) => baseOpacity + w * (maxOpacity - baseOpacity),
  );

  return (
    <div
      style={{ height: `${ROW_STEP_PX}px` }}
      className="relative flex items-center"
    >
      {isChapterTick && chapter ? (
        <button
          type="button"
          onClick={() => {
            playTick();
            onSelect?.();
          }}
          aria-current={isActiveChapter ? 'location' : undefined}
          aria-label={`${chapter.num} ${chapter.label}`}
          className="group relative flex h-[20px] cursor-pointer items-center py-1 pr-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] focus-visible:rounded-full"
        >
          <motion.span
            aria-hidden="true"
            style={{
              width: reduced ? `${baseWidth}px` : width,
              opacity: reduced ? baseOpacity : opacity,
            }}
            className={`block h-[1.5px] shrink-0 rounded-full transition-colors duration-200 ${
              isActiveChapter
                ? 'bg-[var(--apple-link)]'
                : 'bg-[var(--apple-label-primary)]'
            }`}
          />

          <motion.span
            aria-hidden={!showLabel}
            initial={false}
            animate={{
              opacity: showLabel ? 1 : 0,
              x: showLabel ? 8 : 2,
            }}
            transition={{
              duration: reduced ? 0.01 : 0.2,
              ease: [0.22, 1, 0.36, 1],
            }}
            className={`pointer-events-none whitespace-nowrap text-[11.5px] leading-none tracking-[-0.01em] ${
              isActiveChapter || isHoveredChapter
                ? 'font-medium text-[var(--apple-label-primary)]'
                : 'font-normal text-[var(--apple-label-secondary)]'
            }`}
          >
            {chapter.label}
          </motion.span>
        </button>
      ) : (
        <motion.span
          aria-hidden="true"
          style={{
            width: reduced ? `${baseWidth}px` : width,
            opacity: reduced ? baseOpacity : opacity,
          }}
          className="pointer-events-none block h-[1px] rounded-full bg-[var(--apple-label-primary)]"
        />
      )}
    </div>
  );
}

/**
 * Ruixen UI inspired vertical Chapter Scrubber with raised-cosine dock falloff.
 * Driven by a single spring-backed pointer MotionValue for zero per-move React renders.
 */
export function RuixenChapterScrubber({
  chapters,
  activeChapter,
  onSelectChapter,
}: RuixenChapterScrubberProps) {
  const railRef = useRef<HTMLDivElement | null>(null);
  const [hoveredChapterIndex, setHoveredChapterIndex] = useState<number | null>(null);
  const reduced = prefersReducedMotion();

  const rawPointerY = useMotionValue<number>(IDLE_POINTER);
  const smoothPointerY = useSpring(rawPointerY, {
    stiffness: 320,
    damping: 28,
    mass: 0.5,
  });

  const ticks = useMemo(() => {
    const items: Array<{
      tickIndex: number;
      isChapterTick: boolean;
      chapterIndex: number | null;
      chapter?: TocChapter;
    }> = [];

    chapters.forEach((chapter, chIdx) => {
      items.push({
        tickIndex: items.length,
        isChapterTick: true,
        chapterIndex: chIdx,
        chapter,
      });

      if (chIdx < chapters.length - 1) {
        for (let s = 1; s < SUBDIVISIONS; s += 1) {
          items.push({
            tickIndex: items.length,
            isChapterTick: false,
            chapterIndex: null,
          });
        }
      }
    });

    return items;
  }, [chapters]);

  const handleMouseMove = useCallback(
    (event: React.MouseEvent<HTMLDivElement>) => {
      if (!railRef.current) return;
      const rect = railRef.current.getBoundingClientRect();
      const y = event.clientY - rect.top;
      rawPointerY.set(y);

      const chapterSpanPx = SUBDIVISIONS * ROW_STEP_PX;
      const nearestIdx = Math.max(
        0,
        Math.min(chapters.length - 1, Math.round(y / chapterSpanPx)),
      );
      setHoveredChapterIndex((prev) => (prev === nearestIdx ? prev : nearestIdx));
    },
    [chapters.length, rawPointerY],
  );

  const handleMouseLeave = useCallback(() => {
    rawPointerY.set(IDLE_POINTER);
    setHoveredChapterIndex(null);
  }, [rawPointerY]);

  return (
    <div
      ref={railRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="relative flex flex-col py-1"
    >
      {ticks.map((tick) => {
        const isActive =
          tick.chapter !== undefined && tick.chapter.id === activeChapter;
        const isHovered =
          tick.chapterIndex !== null && tick.chapterIndex === hoveredChapterIndex;
        const showLabel = tick.isChapterTick && isHovered;

        return (
          <ScrubberTick
            key={tick.tickIndex}
            tickIndex={tick.tickIndex}
            isChapterTick={tick.isChapterTick}
            isActiveChapter={isActive}
            isHoveredChapter={isHovered}
            chapter={tick.chapter}
            pointerY={smoothPointerY}
            showLabel={showLabel}
            reduced={reduced}
            onSelect={
              tick.chapter ? () => onSelectChapter(tick.chapter!.id) : undefined
            }
          />
        );
      })}
    </div>
  );
}
