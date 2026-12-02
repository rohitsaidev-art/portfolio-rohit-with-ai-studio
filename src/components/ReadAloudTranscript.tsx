import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  type KeyboardEvent,
  type ReactNode,
} from 'react';
import { useReducedMotion } from 'motion/react';
import type { AudioPlayerProgressSnapshot } from './AudioPlayer';
import {
  buildNarrationTimeline,
  buildTimelineSentences,
  resolveSentencePositionAtTime,
  splitSegmentIntoSentences,
  splitTextIntoSentences,
  type NarrationSegment,
  type SegmentSentenceWindow,
  type StructuredNarrationSegment,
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

export interface ReadAloudSeekTarget {
  segmentId: string;
  segmentIndex: number;
  sentenceIndex: number;
  globalSentenceIndex: number;
  timeSec: number;
  ratio: number;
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
  /** Optional narration segments matching AudioPlayer for exact duration-weighted sync. */
  segments?: readonly NarrationSegment[];
  /** Optional exact active segment id from AudioPlayerProgressSnapshot. */
  activeSegmentId?: string | null;
  /** Optional exact active sentence index inside activeSegmentId from AudioPlayerProgressSnapshot. */
  activeSentenceIndex?: number;
  /** Called with normalized global ratio [0, 1], optional block id, and exact sentence window when clicked. */
  onSeekProgress?: (
    ratio: number,
    blockId?: string,
    target?: ReadAloudSeekTarget,
  ) => void;
  /** Smoothly keep active sentence inside viewport unless user manually scrolls. */
  autoScroll?: boolean;
  className?: string;
  typographyClassName?: string;
}

interface GlobalSentenceItem {
  globalIndex: number;
  segmentIndex: number;
  sentenceIndex: number;
  blockId: string;
  sentence: TimedSentence;
  startSec: number;
  globalStartRatio: number;
  globalEndRatio: number;
}

interface HydratedBlock {
  id: string;
  eyebrow?: string;
  heading?: string;
  sentences: GlobalSentenceItem[];
}

function useCalmSentenceAutoScroll(options: {
  enabled: boolean;
  isListening: boolean;
  activeGlobalIndex: number;
  sentenceRefs: React.MutableRefObject<Map<number, HTMLSpanElement>>;
}) {
  const { enabled, isListening, activeGlobalIndex, sentenceRefs } = options;
  const prefersReducedMotion = useReducedMotion();
  const scrollPauseUntilRef = useRef(0);
  const lastScrolledSentenceRef = useRef<number | null>(null);

  useEffect(() => {
    const pauseAutoFollow = () => {
      scrollPauseUntilRef.current = Date.now() + 4000;
    };
    const pauseOnKeyScroll = (event: globalThis.KeyboardEvent) => {
      if (
        event.key === 'ArrowDown' ||
        event.key === 'ArrowUp' ||
        event.key === 'PageDown' ||
        event.key === 'PageUp' ||
        event.key === 'Home' ||
        event.key === 'End'
      ) {
        pauseAutoFollow();
      }
    };
    window.addEventListener('wheel', pauseAutoFollow, { passive: true });
    window.addEventListener('touchstart', pauseAutoFollow, { passive: true });
    window.addEventListener('keydown', pauseOnKeyScroll);
    return () => {
      window.removeEventListener('wheel', pauseAutoFollow);
      window.removeEventListener('touchstart', pauseAutoFollow);
      window.removeEventListener('keydown', pauseOnKeyScroll);
    };
  }, []);

  useEffect(() => {
    if (!isListening || !enabled || activeGlobalIndex < 0) {
      lastScrolledSentenceRef.current = null;
      return;
    }

    if (lastScrolledSentenceRef.current === activeGlobalIndex) return;
    lastScrolledSentenceRef.current = activeGlobalIndex;

    if (Date.now() < scrollPauseUntilRef.current) return;

    const el = sentenceRefs.current.get(activeGlobalIndex);
    if (!el || typeof window === 'undefined') return;

    const rect = el.getBoundingClientRect();
    const topSafeBand = 118;
    const bottomSafeBand = window.innerHeight - 156;
    if (rect.top < topSafeBand || rect.bottom > bottomSafeBand) {
      const comfortAnchor = Math.min(window.innerHeight * 0.36, 250);
      const targetTop = Math.max(0, window.scrollY + rect.top - comfortAnchor);
      window.scrollTo({
        top: targetTop,
        behavior: prefersReducedMotion ? 'auto' : 'smooth',
      });
    }
  }, [
    enabled,
    isListening,
    activeGlobalIndex,
    sentenceRefs,
    prefersReducedMotion,
  ]);

  return useCallback((globalIdx: number) => {
    lastScrolledSentenceRef.current = globalIdx;
    scrollPauseUntilRef.current = 0;
  }, []);
}

export function ReadAloudTranscript({
  variant = 'v1',
  isListening,
  progressRatio,
  blocks,
  text,
  segments,
  activeSegmentId,
  activeSentenceIndex,
  onSeekProgress,
  autoScroll = true,
  className = '',
  typographyClassName = 'type-body text-[var(--apple-label-primary)]',
}: ReadAloudTranscriptProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sentenceRefs = useRef<Map<number, HTMLSpanElement>>(new Map());

  const sourceBlocks = useMemo<readonly ReadAloudTranscriptBlock[]>(() => {
    if (blocks && blocks.length > 0) return blocks;
    if (text && text.trim().length > 0) {
      return [{ id: 'transcript-single', text }];
    }
    return [];
  }, [blocks, text]);

  const narrationSegments = useMemo<readonly NarrationSegment[]>(() => {
    if (segments && segments.length > 0) return segments;
    return sourceBlocks.map((block, index) => ({
      id: block.id,
      num: block.eyebrow?.split('·')[0]?.trim() || String(index + 1).padStart(2, '0'),
      title: block.heading ?? `Section ${index + 1}`,
      text: block.text,
    }));
  }, [segments, sourceBlocks]);

  const { hydratedBlocks, globalSentences, timeline, sentenceWindows } =
    useMemo(() => {
      const builtTimeline = buildNarrationTimeline(narrationSegments);
      const windows = buildTimelineSentences(builtTimeline);

      const windowsBySegId = new Map<string, SegmentSentenceWindow[]>();
      for (const win of windows) {
        const list = windowsBySegId.get(win.segmentId) ?? [];
        list.push(win);
        windowsBySegId.set(win.segmentId, list);
      }

      const allItems: GlobalSentenceItem[] = [];
      const outBlocks: HydratedBlock[] = [];
      let fallbackGlobalIdx = 0;

      sourceBlocks.forEach((block, blockIdx) => {
        const segWindows = windowsBySegId.get(block.id);
        const parsedSentences = splitTextIntoSentences(block.text);
        const blockItems: GlobalSentenceItem[] = [];

        parsedSentences.forEach((sentence, sIdx) => {
          const matchedWin = segWindows?.[sIdx];
          const globalIndex = matchedWin
            ? matchedWin.globalSentenceIndex
            : fallbackGlobalIdx;
          const item: GlobalSentenceItem = {
            globalIndex,
            segmentIndex: matchedWin ? matchedWin.segmentIndex : blockIdx,
            sentenceIndex: matchedWin ? matchedWin.sentenceIndex : sIdx,
            blockId: block.id,
            sentence,
            startSec: matchedWin ? matchedWin.startSec : 0,
            globalStartRatio: matchedWin ? matchedWin.globalStartRatio : 0,
            globalEndRatio: matchedWin ? matchedWin.globalEndRatio : 1,
          };
          blockItems.push(item);
          allItems.push(item);
          fallbackGlobalIdx += 1;
        });

        outBlocks.push({
          id: block.id,
          eyebrow: block.eyebrow,
          heading: block.heading,
          sentences: blockItems,
        });
      });

      return {
        hydratedBlocks: outBlocks,
        globalSentences: allItems,
        timeline: builtTimeline,
        sentenceWindows: windows,
      };
    }, [sourceBlocks, narrationSegments]);

  const resolvedState = useMemo(() => {
    if (!isListening || sentenceWindows.length === 0) return null;

    if (
      activeSegmentId &&
      typeof activeSentenceIndex === 'number' &&
      activeSentenceIndex >= 0
    ) {
      const exactWin = sentenceWindows.find(
        (w) =>
          w.segmentId === activeSegmentId &&
          w.sentenceIndex === activeSentenceIndex,
      );
      if (exactWin) {
        const mappedPos = resolveSentencePositionAtTime(
          timeline,
          sentenceWindows,
          progressRatio * timeline.totalDurationSec,
        );
        return {
          globalIndex: exactWin.globalSentenceIndex,
          wordIndex:
            mappedPos &&
            mappedPos.globalSentenceIndex === exactWin.globalSentenceIndex
              ? mappedPos.wordIndex
              : 0,
        };
      }
    }

    const pos = resolveSentencePositionAtTime(
      timeline,
      sentenceWindows,
      progressRatio * timeline.totalDurationSec,
    );
    if (!pos) return null;
    return {
      globalIndex: pos.globalSentenceIndex,
      wordIndex: pos.wordIndex,
    };
  }, [
    isListening,
    sentenceWindows,
    activeSegmentId,
    activeSentenceIndex,
    timeline,
    progressRatio,
  ]);

  const activeSentenceIdx = resolvedState?.globalIndex ?? -1;
  const activeWordIdx = resolvedState?.wordIndex ?? -1;

  const markManualSeek = useCalmSentenceAutoScroll({
    enabled: autoScroll,
    isListening,
    activeGlobalIndex: activeSentenceIdx,
    sentenceRefs,
  });

  const handleSentenceActivate = (item: GlobalSentenceItem) => {
    if (!onSeekProgress) return;
    if (
      typeof window !== 'undefined' &&
      window.getSelection()?.toString().trim()
    ) {
      return;
    }
    markManualSeek(item.globalIndex);
    onSeekProgress(item.globalStartRatio, item.blockId, {
      segmentId: item.blockId,
      segmentIndex: item.segmentIndex,
      sentenceIndex: item.sentenceIndex,
      globalSentenceIndex: item.globalIndex,
      timeSec: item.startSec,
      ratio: item.globalStartRatio,
    });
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
                          interactive
                            ? () => handleSentenceActivate(item)
                            : undefined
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
        {isListening && activeSentenceIdx >= 0
          ? `Reading sentence ${activeSentenceIdx + 1} of ${globalSentences.length}`
          : 'Read aloud idle'}
      </span>
    </div>
  );
}

/* ==========================================================================
   Inline Page Synchronization Context (ReadAloudSyncProvider + ReadAloudProse)
   Turns existing editorial headings, paragraphs, cards, and callouts on
   Case Studies, Design Logs, and TOC Lab into 1:1 synchronized v1 prose.
   ========================================================================== */

interface ReadAloudSyncContextValue {
  variant: ReadAloudHighlightVariant;
  isListening: boolean;
  activeGlobalIndex: number;
  activeWordIndex: number;
  getPartBase: (
    segmentId: string,
    partKey?: string,
  ) => {
    segmentIndex: number;
    segmentStartGlobalIndex: number;
    partStartSentenceIndex: number;
  };
  registerSentenceNode: (
    globalIndex: number,
    node: HTMLSpanElement | null,
  ) => void;
  seekToSentence: (segmentId: string, sentenceIndex: number) => void;
}

const ReadAloudSyncContext = createContext<ReadAloudSyncContextValue | null>(
  null,
);

export interface ReadAloudSyncProviderProps {
  segments: readonly (NarrationSegment | StructuredNarrationSegment)[];
  snapshot: AudioPlayerProgressSnapshot | null;
  variant?: ReadAloudHighlightVariant;
  autoScroll?: boolean;
  onSeekSentence?: (target: ReadAloudSeekTarget) => void;
  children: ReactNode;
}

export function ReadAloudSyncProvider({
  segments,
  snapshot,
  variant = 'v1',
  autoScroll = true,
  onSeekSentence,
  children,
}: ReadAloudSyncProviderProps) {
  const sentenceRefs = useRef<Map<number, HTMLSpanElement>>(new Map());

  const {
    timeline,
    sentenceWindows,
    segmentMetaById,
    windowBySegSentenceKey,
  } = useMemo(() => {
    const builtTimeline = buildNarrationTimeline(segments);
    const windows = buildTimelineSentences(builtTimeline);

    const metaMap = new Map<
      string,
      {
        segmentIndex: number;
        startGlobalIndex: number;
        partRanges?: Record<string, { startSentenceIndex: number; sentenceCount: number }>;
      }
    >();
    const keyMap = new Map<string, SegmentSentenceWindow>();

    let cursor = 0;
    segments.forEach((seg, segIdx) => {
      const segSentenceCount = splitSegmentIntoSentences(seg).length;
      const maybeStructured = seg as Partial<StructuredNarrationSegment>;
      metaMap.set(seg.id, {
        segmentIndex: segIdx,
        startGlobalIndex: cursor,
        partRanges: maybeStructured.partRanges,
      });
      cursor += segSentenceCount;
    });

    for (const win of windows) {
      keyMap.set(`${win.segmentId}::${win.sentenceIndex}`, win);
    }

    return {
      timeline: builtTimeline,
      sentenceWindows: windows,
      segmentMetaById: metaMap,
      windowBySegSentenceKey: keyMap,
    };
  }, [segments]);

  const isListening = Boolean(snapshot?.isPlaying);

  const resolvedActive = useMemo(() => {
    if (!isListening || !snapshot || sentenceWindows.length === 0) {
      return { globalIndex: -1, wordIndex: -1 };
    }

    if (
      snapshot.activeSegmentId &&
      typeof snapshot.activeSentenceIndex === 'number' &&
      snapshot.activeSentenceIndex >= 0
    ) {
      const exactWin = windowBySegSentenceKey.get(
        `${snapshot.activeSegmentId}::${snapshot.activeSentenceIndex}`,
      );
      if (exactWin) {
        const mappedPos = resolveSentencePositionAtTime(
          timeline,
          sentenceWindows,
          snapshot.currentTimeSec,
        );
        return {
          globalIndex: exactWin.globalSentenceIndex,
          wordIndex:
            mappedPos &&
            mappedPos.globalSentenceIndex === exactWin.globalSentenceIndex
              ? mappedPos.wordIndex
              : 0,
        };
      }
    }

    const pos = resolveSentencePositionAtTime(
      timeline,
      sentenceWindows,
      snapshot.currentTimeSec,
    );
    return {
      globalIndex: pos ? pos.globalSentenceIndex : -1,
      wordIndex: pos ? pos.wordIndex : -1,
    };
  }, [isListening, snapshot, timeline, sentenceWindows, windowBySegSentenceKey]);

  const markManualSeek = useCalmSentenceAutoScroll({
    enabled: autoScroll,
    isListening,
    activeGlobalIndex: resolvedActive.globalIndex,
    sentenceRefs,
  });

  const registerSentenceNode = useCallback(
    (globalIndex: number, node: HTMLSpanElement | null) => {
      if (node) {
        sentenceRefs.current.set(globalIndex, node);
      } else {
        sentenceRefs.current.delete(globalIndex);
      }
    },
    [],
  );

  const getPartBase = useCallback(
    (segmentId: string, partKey?: string) => {
      const meta = segmentMetaById.get(segmentId);
      if (!meta) {
        return {
          segmentIndex: 0,
          segmentStartGlobalIndex: 0,
          partStartSentenceIndex: 0,
        };
      }
      const partStartSentenceIndex =
        partKey && meta.partRanges?.[partKey]
          ? meta.partRanges[partKey].startSentenceIndex
          : 0;
      return {
        segmentIndex: meta.segmentIndex,
        segmentStartGlobalIndex: meta.startGlobalIndex,
        partStartSentenceIndex,
      };
    },
    [segmentMetaById],
  );

  const seekToSentence = useCallback(
    (segmentId: string, sentenceIndex: number) => {
      if (!onSeekSentence) return;
      const win = windowBySegSentenceKey.get(`${segmentId}::${sentenceIndex}`);
      if (!win) return;
      markManualSeek(win.globalSentenceIndex);
      onSeekSentence({
        segmentId: win.segmentId,
        segmentIndex: win.segmentIndex,
        sentenceIndex: win.sentenceIndex,
        globalSentenceIndex: win.globalSentenceIndex,
        timeSec: win.startSec,
        ratio: win.globalStartRatio,
      });
    },
    [onSeekSentence, windowBySegSentenceKey, markManualSeek],
  );

  const value = useMemo<ReadAloudSyncContextValue>(
    () => ({
      variant,
      isListening,
      activeGlobalIndex: resolvedActive.globalIndex,
      activeWordIndex: resolvedActive.wordIndex,
      getPartBase,
      registerSentenceNode,
      seekToSentence,
    }),
    [
      variant,
      isListening,
      resolvedActive.globalIndex,
      resolvedActive.wordIndex,
      getPartBase,
      registerSentenceNode,
      seekToSentence,
    ],
  );

  return (
    <ReadAloudSyncContext.Provider value={value}>
      {children}
    </ReadAloudSyncContext.Provider>
  );
}

export interface ReadAloudProseProps {
  segmentId: string;
  partKey?: string;
  text: string;
  prefix?: string;
  suffix?: string;
  className?: string;
}

export function ReadAloudProse({
  segmentId,
  partKey,
  text,
  prefix = '',
  suffix = '',
  className = '',
}: ReadAloudProseProps) {
  const ctx = useContext(ReadAloudSyncContext);
  const sentences = useMemo(() => splitTextIntoSentences(text), [text]);

  if (!ctx || sentences.length === 0) {
    return (
      <>
        {prefix}
        {text}
        {suffix}
      </>
    );
  }

  const { segmentStartGlobalIndex, partStartSentenceIndex } = ctx.getPartBase(
    segmentId,
    partKey,
  );
  const interactive = ctx.isListening;

  return (
    <span
      data-read-aloud-prose=""
      data-variant={ctx.variant}
      data-listening={ctx.isListening ? 'true' : 'false'}
      className={`read-aloud-prose read-aloud-${ctx.variant} ${className}`.trim()}
    >
      {sentences.map((sentence, localIdx) => {
        const sentenceIdx = partStartSentenceIndex + localIdx;
        const globalIdx = segmentStartGlobalIndex + sentenceIdx;
        const isFirst = localIdx === 0;
        const isLast = localIdx === sentences.length - 1;
        const state = !ctx.isListening
          ? 'idle'
          : globalIdx === ctx.activeGlobalIndex
            ? 'active'
            : globalIdx < ctx.activeGlobalIndex
              ? 'past'
              : 'upcoming';

        const handleClick = () => {
          if (!interactive) return;
          if (
            typeof window !== 'undefined' &&
            window.getSelection()?.toString().trim()
          ) {
            return;
          }
          ctx.seekToSentence(segmentId, sentenceIdx);
        };

        const handleKeyDown = (event: KeyboardEvent<HTMLSpanElement>) => {
          if (!interactive) return;
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault();
            ctx.seekToSentence(segmentId, sentenceIdx);
          }
        };

        return (
          <span key={`${segmentId}-${partKey ?? 'root'}-${localIdx}`}>
            <span
              ref={(node) => ctx.registerSentenceNode(globalIdx, node)}
              role={interactive ? 'button' : undefined}
              tabIndex={interactive ? 0 : undefined}
              aria-current={state === 'active' ? 'location' : undefined}
              data-segment-id={segmentId}
              data-sentence-index={sentenceIdx}
              data-global-sentence-index={globalIdx}
              data-listen-state={state}
              onClick={interactive ? handleClick : undefined}
              onKeyDown={interactive ? handleKeyDown : undefined}
              className="read-aloud-sentence"
            >
              {isFirst ? prefix : ''}
              {sentence.text}
              {isLast ? suffix : ''}
            </span>
            {!isLast ? ' ' : ''}
          </span>
        );
      })}
    </span>
  );
}
