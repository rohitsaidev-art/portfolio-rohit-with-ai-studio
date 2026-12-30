import { motion, useReducedMotion } from 'motion/react';
import { playTick } from '../utils/soundEngine';

export interface V2TocChapter {
  id: string;
  label: string;
}

interface V2CaseStudyTocProps {
  chapters: readonly V2TocChapter[];
  activeChapter: string;
  onSelectChapter: (chapterId: string) => void;
  /** True when the V2 liquid cursor is currently inside the TOC zone */
  cursorInZone?: boolean;
}

/**
 * Clean vertical Table of Contents modeled on prateekgarg.in/work/beyboxed:
 * - Zero dashes, ticks, numbers, or borders.
 * - Typography strictly Geist (13.5px / 20px / -0.018em).
 * - Smooth vertical sliding #F5F5F5 active pill tracking scroll position up & down.
 * - Seamlessly hands off to V2LiquidCursor when hovered (zero double-gray overlap).
 */
export function V2CaseStudyToc({
  chapters,
  activeChapter,
  onSelectChapter,
  cursorInZone = false,
}: V2CaseStudyTocProps) {
  const prefersReducedMotion = useReducedMotion();

  return (
    <nav
      aria-label="Table of contents"
      data-v2-cursor-zone="v2-toc"
      className="flex flex-col items-start gap-0.5 py-1"
    >
      {chapters.map((chapter) => {
        const isActive = chapter.id === activeChapter;
        return (
          <button
            key={chapter.id}
            type="button"
            data-v2-cursor-target="8"
            aria-current={isActive ? 'true' : undefined}
            onClick={() => {
              playTick();
              onSelectChapter(chapter.id);
            }}
            className={`relative inline-flex h-8 w-full cursor-pointer items-center rounded-[8px] border-0 bg-transparent px-2.5 text-left text-[13.5px] leading-[20px] tracking-[-0.018em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] ${
              isActive
                ? 'font-medium text-[#171717] dark:text-[#FAF8F6]'
                : 'font-normal text-[#71717A] hover:text-[#171717] dark:text-[#9E9EA8] dark:hover:text-[#FAF8F6]'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="v2-toc-scroll-pill"
                aria-hidden="true"
                initial={false}
                animate={{ opacity: cursorInZone ? 0 : 1 }}
                transition={
                  prefersReducedMotion
                    ? { duration: 0 }
                    : {
                        layout: { duration: 0.32, ease: [0.22, 1, 0.36, 1] },
                        opacity: { duration: 0.16, ease: 'easeOut' },
                      }
                }
                className="pointer-events-none absolute inset-0 rounded-[8px] bg-[#F5F5F5] dark:bg-white/[0.11]"
              />
            )}
            <span className="relative z-10 truncate">{chapter.label}</span>
          </button>
        );
      })}
    </nav>
  );
}
