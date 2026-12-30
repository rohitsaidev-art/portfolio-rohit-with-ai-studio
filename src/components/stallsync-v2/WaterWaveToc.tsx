import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown } from 'lucide-react';
import { motion } from 'motion/react';
import type { TocVariant } from '../../utils/portfolio';
import { TableOfContents, type TocChapter } from '../TableOfContents';
import { prefersReducedMotion } from '../../utils/scroll';
import { playTick } from '../../utils/soundEngine';
import { RuixenChapterScrubber } from './RuixenChapterScrubber';
import { PerplexitySectionRail } from './PerplexitySectionRail';

export type LeftTocMode = 'scrubber' | 'wave' | 'classic' | 'perplexity';

interface WaterWaveTocProps {
  chapters: readonly TocChapter[];
  activeChapter: string;
  readingProgress: number;
  tocVariant: TocVariant;
  onSelectChapter: (chapterId: string) => void;
  perplexityPinned?: boolean;
  onTogglePerplexityPin?: () => void;
  onModeChange?: (mode: LeftTocMode) => void;
}

const TOC_MODE_STORAGE_KEY = 'stallsync_v2_toc_mode';

function loadInitialTocMode(): LeftTocMode {
  try {
    const saved = window.localStorage.getItem(TOC_MODE_STORAGE_KEY);
    if (
      saved === 'wave' ||
      saved === 'scrubber' ||
      saved === 'classic' ||
      saved === 'perplexity'
    ) {
      return saved;
    }
  } catch {
    // Ignore storage restrictions
  }
  return 'scrubber';
}

const WAVE_SPRING = {
  type: 'spring' as const,
  stiffness: 260,
  damping: 22,
  mass: 0.65,
};

/**
 * Left-rail Table of Contents for StallSync Brand V2.
 * Positioned directly under the left metadata column and stays sticky on scroll.
 * Includes a subtle bottom switcher across:
 * - Scrubber: Ruixen UI raised-cosine vertical tick scrubber
 * - Wave: Water-wave dot rail
 * - Classic: Initial editorial TableOfContents
 */
export function WaterWaveToc({
  chapters,
  activeChapter,
  readingProgress,
  tocVariant,
  onSelectChapter,
  perplexityPinned = false,
  onTogglePerplexityPin,
  onModeChange,
}: WaterWaveTocProps) {
  const [tocMode, setTocMode] = useState<LeftTocMode>(() => loadInitialTocMode());
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const menuContainerRef = useRef<HTMLDivElement | null>(null);
  const reduced = prefersReducedMotion();

  useEffect(() => {
    if (!menuOpen) return;
    const handlePointerDown = (e: MouseEvent) => {
      if (!menuContainerRef.current?.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [menuOpen]);

  const handleModeChange = (nextMode: LeftTocMode) => {
    setMenuOpen(false);
    if (tocMode === nextMode) return;
    playTick();
    setTocMode(nextMode);
    onModeChange?.(nextMode);
    setHoveredIndex(null);
    try {
      window.localStorage.setItem(TOC_MODE_STORAGE_KEY, nextMode);
    } catch {
      // Ignore storage restrictions
    }
  };

  return (
    <div
      data-focus-chrome="true"
      onMouseLeave={() => setHoveredIndex(null)}
      className="flex flex-col print:hidden"
    >
      {tocMode === 'classic' ? (
        <TableOfContents
          variant={tocVariant}
          chapters={chapters}
          activeChapter={activeChapter}
          readingProgress={readingProgress}
          onSelectChapter={onSelectChapter}
          layoutNamespace="case-stallsync-brand-v2"
          scrollIndexLineStyle="micro"
        />
      ) : tocMode === 'perplexity' ? (
        <PerplexitySectionRail
          chapters={chapters}
          activeChapter={activeChapter}
          pinned={perplexityPinned}
          onTogglePin={() => onTogglePerplexityPin?.()}
          onSelectChapter={onSelectChapter}
        />
      ) : tocMode === 'scrubber' ? (
        <nav aria-label="Table of contents">
          <RuixenChapterScrubber
            chapters={chapters}
            activeChapter={activeChapter}
            onSelectChapter={onSelectChapter}
          />
        </nav>
      ) : (
        <nav aria-label="Table of contents">
          <ul className="flex flex-col">
            {chapters.map((chapter, idx) => {
              const isActive = chapter.id === activeChapter;
              const isHovered = hoveredIndex === idx;
              const dist = hoveredIndex === null ? null : Math.abs(idx - hoveredIndex);

              let waveX = 0;
              let dotScale = isActive ? 1.45 : 1;
              let dotOpacity = isActive ? 1 : 0.3;

              if (dist !== null) {
                if (dist === 0) {
                  waveX = 10;
                  dotScale = 1.75;
                  dotOpacity = 1;
                } else if (dist === 1) {
                  waveX = 5;
                  dotScale = 1.38;
                  dotOpacity = isActive ? 0.95 : 0.65;
                } else if (dist === 2) {
                  waveX = 1.8;
                  dotScale = 1.15;
                  dotOpacity = isActive ? 0.85 : 0.44;
                } else {
                  waveX = 0;
                  dotScale = isActive ? 1.3 : 0.95;
                  dotOpacity = isActive ? 0.78 : 0.24;
                }
              } else if (isActive) {
                waveX = 4;
              }

              const showLabel = isHovered;
              const waveDelay = reduced || dist === null ? 0 : dist * 0.022;

              return (
                <li key={chapter.id}>
                  <button
                    type="button"
                    onMouseEnter={() => setHoveredIndex(idx)}
                    onFocus={() => setHoveredIndex(idx)}
                    onBlur={() => setHoveredIndex(null)}
                    onClick={() => {
                      playTick();
                      onSelectChapter(chapter.id);
                    }}
                    aria-current={isActive ? 'location' : undefined}
                    aria-label={`${chapter.num} ${chapter.label}`}
                    className="group relative flex min-h-[28px] cursor-pointer items-center py-1.5 pl-0.5 pr-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] focus-visible:rounded-full"
                  >
                    <motion.span
                      aria-hidden="true"
                      animate={
                        reduced
                          ? { x: 0, scale: isActive ? 1.35 : 1, opacity: dotOpacity }
                          : { x: waveX, scale: dotScale, opacity: dotOpacity }
                      }
                      transition={
                        reduced
                          ? { duration: 0.01 }
                          : { ...WAVE_SPRING, delay: waveDelay }
                      }
                      className={`block h-1.5 w-1.5 shrink-0 rounded-full transition-colors duration-300 ${
                        isActive
                          ? 'bg-[var(--apple-link)]'
                          : 'bg-[var(--apple-label-primary)]'
                      }`}
                    />

                    <motion.span
                      aria-hidden={!showLabel}
                      initial={false}
                      animate={
                        reduced
                          ? {
                              opacity: showLabel ? 1 : 0,
                              x: 10,
                            }
                          : {
                              opacity: showLabel ? 1 : 0,
                              x: showLabel ? waveX + 10 : waveX + 2,
                              scale: showLabel ? 1 : 0.96,
                            }
                      }
                      transition={
                        reduced
                          ? { duration: 0.01 }
                          : {
                              ...WAVE_SPRING,
                              opacity: {
                                duration: showLabel ? 0.24 : 0.18,
                                ease: [0.22, 1, 0.36, 1],
                              },
                            }
                      }
                      className={`pointer-events-none whitespace-nowrap text-[12px] tracking-[-0.01em] ${
                        isActive || isHovered
                          ? 'font-medium text-[var(--apple-label-primary)]'
                          : 'font-normal text-[var(--apple-label-secondary)]'
                      }`}
                    >
                      {chapter.label}
                    </motion.span>
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      )}

      {/* Subtle compact TOC style dropdown */}
      <div
        ref={menuContainerRef}
        className="relative mt-3.5 inline-block text-[10.5px] tracking-[-0.01em]"
      >
        <button
          type="button"
          onClick={() => {
            playTick();
            setMenuOpen((prev) => !prev);
          }}
          aria-haspopup="menu"
          aria-expanded={menuOpen}
          aria-label="TOC style"
          className="inline-flex cursor-pointer items-center gap-1 rounded-md px-1 py-0.5 text-[var(--apple-label-tertiary)] opacity-55 transition-opacity duration-200 hover:opacity-100 focus-visible:opacity-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)]"
        >
          <span className="capitalize">
            {tocMode === 'perplexity' ? 'Perplexity' : tocMode}
          </span>
          <ChevronDown
            size={11}
            strokeWidth={1.8}
            className={`transition-transform duration-200 ${menuOpen ? 'rotate-180' : ''}`}
            aria-hidden="true"
          />
        </button>

        {menuOpen && (
          <div
            role="menu"
            aria-label="TOC style options"
            className="absolute left-0 top-full z-50 mt-1.5 min-w-[116px] rounded-[10px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)]/95 p-1 shadow-[0_8px_24px_-6px_rgba(0,0,0,0.16)] backdrop-blur-xl dark:shadow-[0_12px_28px_-6px_rgba(0,0,0,0.65)]"
          >
            {(
              [
                { id: 'scrubber', label: 'Scrubber' },
                { id: 'wave', label: 'Wave' },
                { id: 'classic', label: 'Classic' },
                { id: 'perplexity', label: 'Perplexity' },
              ] as const
            ).map((item) => {
              const active = tocMode === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  role="menuitemradio"
                  aria-checked={active}
                  onClick={() => handleModeChange(item.id)}
                  className={`flex w-full cursor-pointer items-center justify-between gap-2 rounded-[7px] px-2 py-1 text-left text-[11px] transition-colors duration-150 ${
                    active
                      ? 'bg-[var(--apple-control-hover)] font-medium text-[var(--apple-label-primary)]'
                      : 'text-[var(--apple-label-secondary)] hover:bg-[var(--apple-control-hover)] hover:text-[var(--apple-label-primary)]'
                  }`}
                >
                  <span>{item.label}</span>
                  {active && (
                    <Check
                      size={11}
                      strokeWidth={2.2}
                      className="text-[var(--apple-link)]"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
