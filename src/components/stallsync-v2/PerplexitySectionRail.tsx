import { useLayoutEffect, useRef, useState } from 'react';
import { motion } from 'motion/react';
import type { TocChapter } from '../TableOfContents';
import { prefersReducedMotion } from '../../utils/scroll';
import { playTick } from '../../utils/soundEngine';

interface PerplexitySectionRailProps {
  chapters: readonly TocChapter[];
  activeChapter: string;
  pinned: boolean;
  onTogglePin: () => void;
  onSelectChapter: (chapterId: string) => void;
}

/**
 * Upright pushpin SVG matching Perplexity's exact section-rail pin icon.
 * Hollow stroke when unpinned; solid fill when pinned.
 */
function UprightPinIcon({ pinned }: { pinned: boolean }) {
  return (
    <svg
      width="15"
      height="15"
      viewBox="0 0 16 16"
      fill={pinned ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d="M5.2 2.5h5.6l-.8 3.6 1.8 2v1.4H4.2V8.1l1.8-2-.8-3.6Z" />
      <path d="M8 9.5v4.2" />
    </svg>
  );
}

/**
 * Perplexity-inspired expandable/pinnable section rail built with portfolio typography & tokens.
 * - Resting (unpinned): folds cleanly to a fine tick strip + sleek vertical rotated active pill.
 * - Hovered (unpinned): floats open over a frosted surface with "Sections" header & upright Pin button.
 * - Pinned: stays locked open with filled pin indicator and shifts content cleanly aside.
 */
export function PerplexitySectionRail({
  chapters,
  activeChapter,
  pinned,
  onTogglePin,
  onSelectChapter,
}: PerplexitySectionRailProps) {
  const [hovered, setHovered] = useState(false);
  const [focusedWithin, setFocusedWithin] = useState(false);
  const [activeCenterY, setActiveCenterY] = useState<number>(60);

  const navRef = useRef<HTMLElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});
  const reduced = prefersReducedMotion();

  const isExpanded = pinned || hovered || focusedWithin;

  useLayoutEffect(() => {
    const navEl = navRef.current;
    const activeBtn = itemRefs.current[activeChapter];
    if (!navEl || !activeBtn) return;

    const navRect = navEl.getBoundingClientRect();
    const btnRect = activeBtn.getBoundingClientRect();
    if (navRect.height <= 0 || btnRect.height <= 0) return;

    setActiveCenterY(btnRect.top - navRect.top + btnRect.height / 2);
  }, [activeChapter, chapters, isExpanded]);

  const activeChapterObj =
    chapters.find((ch) => ch.id === activeChapter) ?? chapters[0];

  const transitionTiming = reduced
    ? 'duration-[10ms]'
    : 'duration-[340ms] ease-[cubic-bezier(0.22,1,0.36,1)]';

  return (
    <nav
      ref={navRef}
      aria-label="Sections"
      data-open={isExpanded ? '' : undefined}
      data-pinned={pinned ? '' : undefined}
      data-folded={!isExpanded ? '' : undefined}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocusedWithin(true)}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
          setFocusedWithin(false);
        }
      }}
      style={{
        clipPath: isExpanded
          ? 'inset(0px 0px 0px -48px round 16px)'
          : 'inset(0px calc(100% - 42px) 0px -48px round 16px)',
      }}
      className={`relative z-40 w-[212px] select-none rounded-[16px] px-3.5 pt-2 pb-3 transition-[clip-path] ${transitionTiming}`}
    >
      {/* Frosted glass backdrop */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 -z-10 rounded-[16px] bg-[var(--apple-bg-secondary)]/90 ring-1 ring-inset ring-[var(--apple-separator)] backdrop-blur-xl transition-opacity ${transitionTiming} dark:bg-[var(--apple-surface-elevated)]/90 ${
          isExpanded ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Sleek rotated vertical active pill protruding on the outer left when folded */}
      {activeChapterObj && (
        <motion.span
          aria-hidden={isExpanded}
          initial={false}
          animate={{
            top: activeCenterY,
            opacity: isExpanded ? 0 : 1,
            scale: isExpanded ? 0.94 : 1,
          }}
          transition={
            reduced
              ? { duration: 0.01 }
              : {
                  top: { type: 'spring', stiffness: 320, damping: 30, mass: 0.6 },
                  opacity: { duration: isExpanded ? 0.14 : 0.24, ease: [0.22, 1, 0.36, 1] },
                  scale: { duration: 0.2, ease: [0.22, 1, 0.36, 1] },
                }
          }
          style={{
            writingMode: 'vertical-rl',
            transform: 'translateY(-50%) rotate(180deg)',
          }}
          className="pointer-events-none absolute right-[calc(100%-6px)] inline-flex w-[22px] items-center justify-center whitespace-nowrap rounded-full bg-[var(--apple-bg-secondary)]/90 px-[4px] py-2.5 text-[11px] font-medium leading-none tracking-[0.015em] text-[var(--apple-label-primary)] ring-1 ring-inset ring-[var(--apple-separator)] backdrop-blur-md dark:bg-[var(--apple-surface-elevated)]/90"
        >
          {activeChapterObj.num} {activeChapterObj.label}
        </motion.span>
      )}

      {/* Rail header: Sections + upright Pin toggle */}
      <div
        className={`mb-1 flex h-7 items-center justify-between gap-4 transition-opacity ${transitionTiming} ${
          isExpanded ? 'opacity-100' : 'pointer-events-none opacity-0'
        }`}
      >
        <span className="pl-0.5 text-[11px] font-medium tabular-nums tracking-[0.01em] text-[var(--apple-label-tertiary)]">
          Sections
        </span>
        <button
          type="button"
          onClick={() => {
            playTick();
            onTogglePin();
          }}
          aria-label={pinned ? 'Let sections close' : 'Keep sections open'}
          aria-pressed={pinned}
          className={`grid h-7 w-7 cursor-pointer place-items-center rounded-full border-0 transition-[color,background-color] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] ${
            pinned
              ? 'bg-[var(--apple-label-primary)]/10 text-[var(--apple-label-primary)]'
              : 'bg-transparent text-[var(--apple-label-tertiary)] hover:bg-[var(--apple-label-primary)]/[0.06] hover:text-[var(--apple-label-primary)]'
          }`}
        >
          <UprightPinIcon pinned={pinned} />
        </button>
      </div>

      {/* Chapter links list */}
      <ul className="flex flex-col gap-0.5">
        {chapters.map((chapter) => {
          const isActive = chapter.id === activeChapter;
          return (
            <li key={chapter.id}>
              <button
                ref={(el) => {
                  itemRefs.current[chapter.id] = el;
                }}
                type="button"
                onClick={() => {
                  playTick();
                  onSelectChapter(chapter.id);
                }}
                aria-current={isActive ? 'location' : undefined}
                aria-label={`${chapter.num} ${chapter.label}`}
                className={`group flex h-7 w-full cursor-pointer items-center gap-2 rounded-full pr-1.5 text-left text-[13px] font-medium tracking-[-0.01em] transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] ${
                  isActive
                    ? 'text-[var(--apple-label-primary)]'
                    : 'text-[var(--apple-label-secondary)] hover:text-[var(--apple-label-primary)]'
                }`}
              >
                {/* Compact, refined tick track */}
                <span
                  aria-hidden="true"
                  className="flex h-full w-[18px] flex-none items-center"
                >
                  <span
                    className={`block rounded-full transition-[width,height,opacity,background-color] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] ${
                      isActive
                        ? 'h-[2px] w-[16px] bg-[var(--apple-link)] opacity-100'
                        : 'h-[1.25px] w-[7px] bg-current opacity-35 group-hover:w-[11px] group-hover:opacity-75'
                    }`}
                  />
                </span>

                {/* Portfolio-styled tabular index + unclipped label */}
                <span
                  className={`flex min-w-0 items-center gap-2 py-0.5 leading-[1.35] transition-opacity ${transitionTiming} ${
                    isExpanded ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  <span
                    className={`min-w-[2ch] text-[11px] font-medium tabular-nums tracking-[-0.01em] ${
                      isActive
                        ? 'text-[var(--apple-link)]'
                        : 'text-[var(--apple-label-tertiary)]'
                    }`}
                  >
                    {chapter.num}
                  </span>
                  <span className="whitespace-nowrap">{chapter.label}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
