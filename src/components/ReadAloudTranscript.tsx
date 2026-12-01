import {
  useEffect,
  useMemo,
  useRef,
  type KeyboardEvent,
} from 'react';
import { useReducedMotion } from 'motion/react';
import {
  resolveSentenceAtRatio,
  splitTextIntoSentences,
  type TimedSentence,
} from '../utils/readAloud';

export type ReadAloudHighlightVariant = 'v1' | 'v2' | 'v3';

export const READ_ALOUD_HIGHLIGHT_VARIANTS: readonly {
  id: ReadAloudHighlightVariant;
  label: string;
  shortTitle: string;
  description: string;
}[] = [
  {
    id: 'v1',
    label: 'v1 · Gray Focus',
    shortTitle: 'Editorial Gray Focus',
    description:
      'Active sentence stays in sharp primary ink on a calm neutral wash while surrounding sentences step back into muted gray.',
  },
  {
    id: 'v2',
    label: 'v2 · Paper Yellow',
    shortTitle: 'Archival Paper Yellow',
    description:
      'Sheer translucent highlighter wash across wrapped lines of the active sentence, keeping surrounding prose crisp and legible.',
  },
  {
    id: 'v3',
    label: 'v3 · Word Sweep',
    shortTitle: 'Sentence Frame & Word Sweep',
    description:
      'Combines full sentence context framing with a smooth progressive word cadence sweep inside the active line.',
  },
] as const;

export interface ReadAloudTranscriptBlock {
  id: string;
  eyebrow?: string;
  heading?: string;
  text: string;
}

export interface ReadAloudTranscriptProps {
  /** Selected visual treatment variation ('v1' | 'v2' | 'v3'). */
  variant?: ReadAloudHighlightVariant;
  /** Whether listen mode is currently active (true shows synchronized highlight; false renders clean resting prose). */
  isListening: boolean;
  /** Normalized playback progress [0, 1] across the provided prose blocks or text. */
  progressRatio: number;
  /** Multi-paragraph or sectioned case study prose blocks. */
  blocks?: readonly ReadAloudTranscriptBlock[];
  /** Optional single prose string when blocks are not provided. */
  text?: string;
  /** Called with normalized global ratio [0, 1] and optional block id when user clicks any sentence. */
  onSeekProgress?: (ratio: number, blockId?: string) => void;
  /** Smoothly keep active sentence inside viewport unless user manually scrolls. */
  autoScroll?: boolean;
  className?: string;
  typographyClassName?: string;
}

interface GlobalSentenceItem {
  globalIndex: number;
  blockId: string;
  sentence: TimedSentence;
  globalStartRatio: number;
  globalEndRatio: number;
}

interface HydratedBlock {
  id: string;
  eyebrow?: string;
  heading?: string;
  sentences: GlobalSentenceItem[];
}

export function ReadAloudTranscript({
  variant = 'v1',
  isListening,
  progressRatio,
  blocks,
  text,
  onSeekProgress,
  autoScroll = true,
  className = '',
  typographyClassName = 'type-body text-[var(--apple-label-primary)]',
}: ReadAloudTranscriptProps) {
  const prefersReducedMotion = useReducedMotion();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sentenceRefs = useRef<Map<number, HTMLSpanElement>>(new Map());
  const scrollPauseUntilRef = useRef(0);
  const lastScrolledSentenceRef = useRef<number | null>(null);

  const sourceBlocks = useMemo<readonly ReadAloudTranscriptBlock[]>(() => {
    if (blocks && blocks.length > 0) return blocks;
    if (text && text.trim().length > 0) {
      return [{ id: 'transcript-single', text }];
    }
    return [];
  }, [blocks, text]);

  const { hydratedBlocks, globalSentences, mappedTimedList } = useMemo(() => {
    const rawParsed = sourceBlocks.map((block) => ({
      block,
      sentences: splitTextIntoSentences(block.text),
    }));

    const totalChars = Math.max(
      1,
      rawParsed.reduce(
        (sum, entry) =>
          sum +
          entry.sentences.reduce((sSum, s) => sSum + Math.max(12, s.text.length), 0),
        0,
      ),
    );

    let charCursor = 0;
    let globalCounter = 0;
    const allItems: GlobalSentenceItem[] = [];
    const outBlocks: HydratedBlock[] = [];

    for (const entry of rawParsed) {
      const blockItems: GlobalSentenceItem[] = [];
      for (const sentence of entry.sentences) {
        const weight = Math.max(12, sentence.text.length);
        const startRatio = charCursor / totalChars;
        charCursor += weight;
        const endRatio =
          globalCounter ===
            rawParsed.reduce((c, r) => c + r.sentences.length, 0) - 1
            ? 1
            : charCursor / totalChars;

        const item: GlobalSentenceItem = {
          globalIndex: globalCounter,
          blockId: entry.block.id,
          sentence,
          globalStartRatio: startRatio,
          globalEndRatio: endRatio,
        };
        blockItems.push(item);
        allItems.push(item);
        globalCounter += 1;
      }

      outBlocks.push({
        id: entry.block.id,
        eyebrow: entry.block.eyebrow,
        heading: entry.block.heading,
        sentences: blockItems,
      });
    }

    const timedProjection: TimedSentence[] = allItems.map((item) => ({
      index: item.globalIndex,
      text: item.sentence.text,
      startRatio: item.globalStartRatio,
      endRatio: item.globalEndRatio,
      words: item.sentence.words,
    }));

    return {
      hydratedBlocks: outBlocks,
      globalSentences: allItems,
      mappedTimedList: timedProjection,
    };
  }, [sourceBlocks]);

  const resolvedState = useMemo(() => {
    if (!isListening || mappedTimedList.length === 0) return null;
    return resolveSentenceAtRatio(mappedTimedList, progressRatio);
  }, [isListening, mappedTimedList, progressRatio]);

  // Pause gentle auto-follow briefly whenever the reader manually scrolls
  useEffect(() => {
    const pauseAutoFollow = () => {
      scrollPauseUntilRef.current = Date.now() + 4000;
    };
    window.addEventListener('wheel', pauseAutoFollow, { passive: true });
    window.addEventListener('touchstart', pauseAutoFollow, { passive: true });
    return () => {
      window.removeEventListener('wheel', pauseAutoFollow);
      window.removeEventListener('touchstart', pauseAutoFollow);
    };
  }, []);

  // Gentle auto-scroll to keep the active sentence framed without hijacking manual reading
  useEffect(() => {
    if (!isListening || !autoScroll || !resolvedState) {
      lastScrolledSentenceRef.current = null;
      return;
    }

    const activeIdx = resolvedState.sentenceIndex;
    if (lastScrolledSentenceRef.current === activeIdx) return;
    lastScrolledSentenceRef.current = activeIdx;

    if (Date.now() < scrollPauseUntilRef.current) return;

    const el = sentenceRefs.current.get(activeIdx);
    if (!el || typeof window === 'undefined') return;

    const rect = el.getBoundingClientRect();
    const outOfView = rect.top < 96 || rect.bottom > window.innerHeight - 130;
    if (outOfView) {
      el.scrollIntoView({
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
        block: 'nearest',
      });
    }
  }, [isListening, autoScroll, resolvedState, prefersReducedMotion]);

  const handleSentenceActivate = (item: GlobalSentenceItem) => {
    if (!onSeekProgress) return;
    lastScrolledSentenceRef.current = item.globalIndex;
    onSeekProgress(item.globalStartRatio, item.blockId);
  };

  const handleSentenceKeyDown = (
    event: KeyboardEvent<HTMLSpanElement>,
    item: GlobalSentenceItem,
  ) => {
    if (!onSeekProgress) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      handleSentenceActivate(item);
    }
  };

  const activeSentenceIdx = resolvedState?.sentenceIndex ?? -1;
  const activeWordIdx = resolvedState?.wordIndex ?? -1;

  return (
    <div
      ref={containerRef}
      data-read-aloud-transcript=""
      data-variant={variant}
      data-listening={isListening ? 'true' : 'false'}
      className={`read-aloud-transcript read-aloud-${variant} ${className}`.trim()}
    >
      <div className="space-y-5">
        {hydratedBlocks.map((block) => {
          const blockHasActive =
            isListening &&
            block.sentences.some((s) => s.globalIndex === activeSentenceIdx);

          return (
            <section
              key={block.id}
              data-transcript-block={block.id}
              data-block-active={blockHasActive ? 'true' : 'false'}
              className="read-aloud-block"
            >
              {(block.eyebrow || block.heading) && (
                <div className="mb-1.5 flex flex-wrap items-baseline gap-2">
                  {block.eyebrow && (
                    <span className="font-mono text-[11px] font-semibold tracking-[0.04em] text-[var(--apple-link)]">
                      {block.eyebrow}
                    </span>
                  )}
                  {block.heading && (
                    <h4 className="text-[14px] font-semibold tracking-[-0.012em] text-[var(--apple-label-primary)]">
                      {block.heading}
                    </h4>
                  )}
                </div>
              )}

              <p className={`measure-prose ${typographyClassName}`}>
                {block.sentences.map((item, localIdx) => {
                  const state = !isListening
                    ? 'idle'
                    : item.globalIndex === activeSentenceIdx
                      ? 'active'
                      : item.globalIndex < activeSentenceIdx
                        ? 'past'
                        : 'upcoming';

                  const isLastInBlock = localIdx === block.sentences.length - 1;
                  const interactive = Boolean(onSeekProgress);

                  return (
                    <span key={item.globalIndex}>
                      <span
                        ref={(node) => {
                          if (node) {
                            sentenceRefs.current.set(item.globalIndex, node);
                          } else {
                            sentenceRefs.current.delete(item.globalIndex);
                          }
                        }}
                        role={interactive ? 'button' : undefined}
                        tabIndex={interactive ? 0 : undefined}
                        aria-current={state === 'active' ? 'location' : undefined}
                        aria-label={
                          interactive
                            ? `Listen from sentence ${item.globalIndex + 1}: ${item.sentence.text}`
                            : undefined
                        }
                        data-sentence-index={item.globalIndex}
                        data-listen-state={state}
                        onClick={
                          interactive ? () => handleSentenceActivate(item) : undefined
                        }
                        onKeyDown={
                          interactive
                            ? (e) => handleSentenceKeyDown(e, item)
                            : undefined
                        }
                        className="read-aloud-sentence"
                      >
                        {variant === 'v3' && state === 'active'
                          ? item.sentence.words.map((word, wIdx) => {
                              const wordState =
                                wIdx === activeWordIdx
                                  ? 'active'
                                  : wIdx < activeWordIdx
                                    ? 'spoken'
                                    : 'upcoming';
                              const isLastWord =
                                wIdx === item.sentence.words.length - 1;

                              return (
                                <span key={wIdx}>
                                  <span
                                    data-word-index={wIdx}
                                    data-word-state={wordState}
                                    className="read-aloud-word"
                                  >
                                    {word.text}
                                  </span>
                                  {!isLastWord ? ' ' : ''}
                                </span>
                              );
                            })
                          : item.sentence.text}
                      </span>
                      {!isLastInBlock ? ' ' : ''}
                    </span>
                  );
                })}
              </p>
            </section>
          );
        })}
      </div>

      {/* Visually silent live progress metadata for screen readers without flooding announcements */}
      <span className="sr-only" aria-live="off">
        {isListening && resolvedState
          ? `Reading sentence ${resolvedState.sentenceIndex + 1} of ${globalSentences.length}`
          : 'Read aloud idle'}
      </span>
    </div>
  );
}
