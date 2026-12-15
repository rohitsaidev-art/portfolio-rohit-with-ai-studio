import { useState } from 'react';
import { motion } from 'motion/react';
import type { TocVariant } from '../../utils/portfolio';
import { TableOfContents, type TocChapter } from '../TableOfContents';
import { prefersReducedMotion } from '../../utils/scroll';
import { playTick } from '../../utils/soundEngine';
import { RuixenChapterScrubber } from './RuixenChapterScrubber';

interface WaterWaveTocProps {
  chapters: readonly TocChapter[];
  activeChapter: string;
  readingProgress: number;
  tocVariant: TocVariant;
  onSelectChapter: (chapterId: string) => void;
}

type LeftTocMode = 'scrubber' | 'wave' | 'classic';

const TOC_MODE_STORAGE_KEY = 'stallsync_v2_toc_mode';

function loadInitialTocMode(): LeftTocMode {
  try {
    const saved = window.localStorage.getItem(TOC_MODE_STORAGE_KEY);
    if (saved === 'wave' || saved === 'scrubber' || saved === 'classic') return saved;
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
}: WaterWaveTocProps) {
  const [tocMode, setTocMode] = useState<LeftTocMode>(() => loadInitialTocMode());
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const reduced = prefersReducedMotion();

  const handleModeChange = (nextMode: LeftTocMode) => {
    if (tocMode === nextMode) return;
    playTick();
    setTocMode(nextMode);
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

      {/* Subtle TOC style switcher at the bottom */}
      <div className="mt-4 flex flex-col gap-1.5 text-[10.5px] tracking-[-0.01em] text-[var(--apple-label-tertiary)] opacity-50 transition-opacity duration-200 hover:opacity-100 focus-within:opacity-100">
        <div role="group" aria-label="TOC style" className="inline-flex items-center gap-1.5">
          {(
            [
              { id: 'scrubber', label: 'Scrubber' },
              { id: 'wave', label: 'Wave' },
              { id: 'classic', label: 'Classic' },
            ] as const
          ).map((item, index) => (
            <span key={item.id} className="inline-flex items-center gap-1.5">
              {index > 0 && (
                <span aria-hidden="true" className="opacity-50">
                  ·
                </span>
              )}
              <button
                type="button"
                onClick={() => handleModeChange(item.id)}
                aria-pressed={tocMode === item.id}
                className={`cursor-pointer transition-colors duration-150 focus-visible:outline-none focus-visible:underline ${
                  tocMode === item.id
                    ? 'font-medium text-[var(--apple-label-primary)]'
                    : 'hover:text-[var(--apple-label-secondary)]'
                }`}
              >
                {item.label}
              </button>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
