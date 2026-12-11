import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, X } from 'lucide-react';
import { FoldedLetter, DEFAULT_LETTER_BODY } from '../letter/FoldedLetter';
import { CrumpledPaper } from '../crumpled/CrumpledPaper';
import { DEFAULT_CRUMPLED_LETTER_DATA_URL } from '../crumpled/defaultLetterArtwork';
import { AboutJournalBook } from './AboutJournalBook';
import { CASSETTE_THEMES, CassettePlayer } from './CassettePlayer';
import {
  CASSETTE_DEMO_TRACKS,
  STALLSYNC_CASSETTE_CHAPTERS,
  getSynthesizedTrackUrl,
} from '../utils/cassetteSynthAudio';
import { IPodClassicV2 } from './ipod/IPodClassicV2';
import { Copier } from '../copier/Copier';
import { ComponentMiniPreview } from './workshop/ComponentMiniPreview';
import { SITE_CONFIG } from '../data/site';
import { EASE_APPLE } from '../utils/motion';
import { playTick } from '../utils/soundEngine';
import { showToast } from '../utils/toast';
import { useResolvedTheme } from '../utils/useAppearance';
import { useSoundEnabled } from '../utils/useSoundEnabled';
import { CursorFollowScope } from './CursorFollowScope';
import { LikeButton } from './LikeButton';

type PlayExperimentId =
  | 'folded-letter'
  | 'crumpled-paper'
  | 'interactive-book'
  | 'cassette-player'
  | 'ipod-player'
  | 'desk-copier';

type GridHoverIteration = 'v1' | 'v2' | 'v3';

interface PlayExperimentItem {
  id: PlayExperimentId;
  title: string;
  techTag: string;
  byline: string;
  miniPreviewId: string;
}

const PLAY_EXPERIMENT_ROWS: readonly (readonly PlayExperimentItem[])[] = [
  [
    {
      id: 'folded-letter',
      title: 'Tri-Fold Letter',
      techTag: 'CSS 3D · Spring',
      byline:
        'A three-panel A4 paper sheet engineered in pure CSS 3D with staggered damped-spring hinges, subtle ink bleed-through, and pointer-tracked tilt. Click the folded letter to open it flat.',
      miniPreviewId: 'folded-letter',
    },
    {
      id: 'crumpled-paper',
      title: 'Crumpled Paper',
      techTag: 'WebGL2 · Cloth',
      byline:
        'Real-time WebGL2 vertex cloth simulation unfolding a hand-crumpled paper ball into an archival print while retaining residual crease memory under directional raking light. Hover or tap to unfold.',
      miniPreviewId: 'crumpled-paper',
    },
    {
      id: 'interactive-book',
      title: 'Personal Journal 3D',
      techTag: 'WebGL2 · Paper Curl',
      byline:
        'Tactile two-page WebGL2 sketchbook bound in espresso leatherette with real-time spring page curl, Gochi Hand marginalia, and interactive cover inspection. Click to open and flip spreads.',
      miniPreviewId: 'interactive-book',
    },
  ],
  [
    {
      id: 'cassette-player',
      title: 'Cassette Deck',
      techTag: 'Web Audio · Reels',
      byline:
        'Braun-inspired analog tape player with synchronized dual spinning reels, chapter scrubbing, and Web Audio synthesis built without external audio files. Press play or scrub along the chapters.',
      miniPreviewId: 'cassette-player',
    },
    {
      id: 'ipod-player',
      title: 'iPod Classic',
      techTag: 'WebGL2 · Click Wheel',
      byline:
        'Anodized aluminum Click Wheel player rendered with a live WebGL2 brushed metal shell, responsive rotary scrubbing, and a working nested music hierarchy. Drag the wheel or press Menu.',
      miniPreviewId: 'ipod-player',
    },
    {
      id: 'desk-copier',
      title: 'JB·01 Desk Copier',
      techTag: 'Tactile · Stepper Audio',
      byline:
        'Miniature desktop photocopier that scans a contact card and extrudes freshly printed archival sheets with mechanical stepper-motor Web Audio acoustics. Press Start or drag the card onto the glass.',
      miniPreviewId: 'desk-copier',
    },
  ],
] as const;

function LiveExperimentStage({ id }: { id: PlayExperimentId }) {
  const resolvedTheme = useResolvedTheme();
  const soundEnabled = useSoundEnabled();

  const cassetteAudioSrc = useMemo(
    () => (id === 'cassette-player' ? getSynthesizedTrackUrl(CASSETTE_DEMO_TRACKS[0]) : ''),
    [id],
  );

  switch (id) {
    case 'folded-letter':
      return (
        <div className="flex w-full items-center justify-center py-4">
          <FoldedLetter
            body={DEFAULT_LETTER_BODY}
            ink="pen"
            fontFace="patrick"
            width={340}
            paperColor="#f5f1e6"
          />
        </div>
      );

    case 'crumpled-paper':
      return (
        <div className="flex w-full items-center justify-center py-2">
          <CrumpledPaper
            image={DEFAULT_CRUMPLED_LETTER_DATA_URL}
            alt="Handwritten archival letter unfolding from crumpled paper"
            trigger="click"
            startState="crumpled"
            replay
            fold="thirds"
            ratio="3:4"
            paper="#F4F0E7"
            finish="matte"
            creases={42}
            light={85}
            style={{ width: 280 }}
          />
        </div>
      );

    case 'interactive-book':
      return (
        <div className="flex w-full items-center justify-center py-2">
          <AboutJournalBook
            collapsedWidth={230}
            caption="Click the journal to open & flip spreads"
            customization={{
              coverColor: 'espresso-brown',
              customCoverHex: '#3b2418',
              coverTexture: 'leatherette',
              foilStyle: 'auto',
              coverFrame: 'none',
              paperTone: 'crisp-ivory',
              pageRuling: 'lined',
              showSticker: true,
              stickerAccent: 'vermilion',
              stickerRotation: -2.5,
              stickerName: 'Rohit',
              coverCaption: 'Field Notes & Craft',
              backImprint: 'ROHIT SAI · FIELD JOURNAL',
            }}
          />
        </div>
      );

    case 'cassette-player':
      return (
        <div className="mx-auto w-full max-w-[580px] py-2">
          <CassettePlayer
            variant="v2"
            audioSrc={cassetteAudioSrc}
            trackTitle="StallSync Case Study"
            archiveLabel="PLAYGROUND · TAPE 01"
            sideLabel="SIDE A"
            catalogueNumber="202604"
            chapters={STALLSYNC_CASSETTE_CHAPTERS}
            theme={CASSETTE_THEMES[0]}
            stageMode="themed"
          />
        </div>
      );

    case 'ipod-player':
      return (
        <div className="flex w-full items-center justify-center py-2">
          <IPodClassicV2
            finish="silver"
            wheelCaptureMode="hold"
            enable3dTilt
            ownerName="Rohit"
          />
        </div>
      );

    case 'desk-copier':
      return (
        <div className="mx-auto w-full max-w-[330px] py-2">
          <Copier
            label="Email"
            value={SITE_CONFIG.email}
            mark="JB·01 COPIER"
            theme={resolvedTheme}
            sound={soundEnabled}
            haptics
            keepCopies
            onCopy={(val) => {
              showToast({ message: `Copied ${val}`, tone: 'success' });
            }}
          />
        </div>
      );
  }
}

interface ExperimentBoxProps {
  item: PlayExperimentItem;
  colIndex: number;
  iteration: GridHoverIteration;
  isExpanded: boolean;
  isSiblingYielding: boolean;
  isRevealed: boolean;
  onReveal: (id: PlayExperimentId) => void;
  onToggleExpand: (id: PlayExperimentId) => void;
  onClose: () => void;
}

function ExperimentBox({
  item,
  colIndex,
  iteration,
  isExpanded,
  isSiblingYielding,
  isRevealed,
  onReveal,
  onToggleExpand,
  onClose,
}: ExperimentBoxProps) {
  const boxRef = useRef<HTMLDivElement | null>(null);
  const [spotlight, setSpotlight] = useState({ x: 50, y: 50, active: false });

  useEffect(() => {
    const el = boxRef.current;
    if (!el || isRevealed) return;

    if (typeof IntersectionObserver === 'undefined') {
      onReveal(item.id);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            onReveal(item.id);
            observer.disconnect();
            break;
          }
        }
      },
      {
        rootMargin: '0px 0px -48px 0px',
        threshold: 0.12,
      },
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, [isRevealed, item.id, onReveal]);

  const handleBoxClick = () => {
    if (isExpanded) return;
    playTick();
    onToggleExpand(item.id);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (isExpanded) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      playTick();
      onToggleExpand(item.id);
    }
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (iteration !== 'v3' || isExpanded) return;
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    setSpotlight({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
      active: true,
    });
  };

  return (
    <div
      ref={boxRef}
      data-cursor-target={!isExpanded && isRevealed ? '' : undefined}
      role={isExpanded ? 'region' : 'button'}
      tabIndex={isExpanded ? -1 : 0}
      aria-label={isExpanded ? item.title : `Open ${item.title} experiment`}
      aria-expanded={isExpanded}
      onClick={handleBoxClick}
      onKeyDown={handleKeyDown}
      onPointerMove={handlePointerMove}
      onPointerLeave={() => {
        if (spotlight.active) setSpotlight((prev) => ({ ...prev, active: false }));
      }}
      style={{
        transitionDelay: isRevealed ? '0ms' : `${colIndex * 85}ms`,
      }}
      className={[
        'group relative flex min-w-0 flex-col justify-between overflow-hidden rounded-[28px] border',
        'transition-[flex-grow,flex-basis,min-height,opacity,transform,border-color,background-color,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]',
        isRevealed
          ? 'translate-y-0 opacity-100'
          : 'pointer-events-none translate-y-8 opacity-0',
        isExpanded
          ? 'min-h-[520px] border-[var(--apple-separator-strong)] bg-[var(--apple-surface-elevated)] sm:min-h-[560px] lg:flex-[2.5_1_0%]'
          : isSiblingYielding
            ? 'min-h-[280px] cursor-pointer border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/65 opacity-70 hover:border-[var(--apple-separator-strong)] hover:opacity-95 sm:min-h-[320px] lg:min-h-[560px] lg:flex-[0.62_1_0%]'
            : iteration === 'v3'
              ? 'min-h-[340px] cursor-pointer border-[var(--apple-separator-subtle)] bg-[var(--apple-surface-elevated)]/92 shadow-[0_4px_20px_-8px_rgba(0,0,0,0.06)] hover:-translate-y-1.5 hover:border-[var(--apple-separator-strong)] hover:shadow-[0_18px_38px_-14px_rgba(0,0,0,0.14)] sm:min-h-[380px] lg:min-h-[400px] lg:flex-[1_1_0%]'
              : iteration === 'v2'
                ? 'min-h-[340px] cursor-pointer border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)]/80 hover:-translate-y-1 hover:border-[var(--apple-separator-strong)] hover:bg-[var(--apple-surface-elevated)] hover:shadow-[0_12px_30px_-12px_rgba(0,0,0,0.12)] sm:min-h-[380px] lg:min-h-[400px] lg:flex-[1_1_0%]'
                : 'min-h-[360px] cursor-pointer border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)]/72 hover:border-[var(--apple-separator-strong)] hover:bg-[var(--apple-bg-secondary)] sm:min-h-[400px] lg:min-h-[420px] lg:flex-[1_1_0%]',
        'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--apple-blue)]',
      ].join(' ')}
    >
      {/* V3 cursor-tracking spotlight aura */}
      {iteration === 'v3' && !isExpanded && (
        <div
          aria-hidden="true"
          style={{
            opacity: spotlight.active ? 1 : 0,
            background: `radial-gradient(280px circle at ${spotlight.x}% ${spotlight.y}%, rgba(0, 122, 255, 0.08), transparent 70%)`,
          }}
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        />
      )}
      {/* Top-right quiet Close control (only mounted when expanded) */}
      <AnimatePresence>
        {isExpanded && (
          <motion.button
            key="close-experiment"
            type="button"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.2, ease: EASE_APPLE }}
            onClick={(e) => {
              e.stopPropagation();
              playTick();
              onClose();
            }}
            aria-label={`Close ${item.title}`}
            className="absolute right-5 top-5 z-20 inline-flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-[var(--apple-separator)] bg-[var(--apple-bg)]/85 text-[var(--apple-label-secondary)] backdrop-blur-md transition-[background-color,color,transform] duration-150 hover:bg-[var(--apple-control-hover)] hover:text-[var(--apple-label-primary)] active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--apple-blue)]"
          >
            <X size={16} strokeWidth={1.85} aria-hidden="true" />
          </motion.button>
        )}
      </AnimatePresence>

      {/* Center Stage: Static visual preview when idle, live interactive 3D component when enlarged */}
      <div
        onClick={(e) => {
          if (isExpanded) e.stopPropagation();
        }}
        className={`relative flex flex-1 items-center justify-center px-6 pt-10 pb-4 ${
          isExpanded ? 'sm:px-10 sm:pt-12' : ''
        }`}
      >
        {!isRevealed ? null : isExpanded ? (
          <motion.div
            key={`live-${item.id}`}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.36, ease: EASE_APPLE }}
            className="flex w-full items-center justify-center"
          >
            <LiveExperimentStage id={item.id} />
          </motion.div>
        ) : (
          <div
            className={`flex w-full items-center justify-center transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] ${
              isSiblingYielding
                ? 'scale-[0.82] opacity-80'
                : iteration === 'v3'
                  ? 'scale-[1.06] sm:scale-[1.12] group-hover:scale-[1.18] group-hover:-rotate-[1.5deg]'
                  : iteration === 'v2'
                    ? 'scale-[1.06] sm:scale-[1.12] group-hover:scale-[1.16] group-hover:-translate-y-1'
                    : 'scale-[1.18] sm:scale-[1.28] group-hover:scale-[1.33]'
            }`}
          >
            <ComponentMiniPreview componentId={item.miniPreviewId} />
          </div>
        )}
      </div>

      {/* Bottom Edge Heading (Idle shows heading + V2/V3 hover tag; Expanded reveals byline) */}
      <div
        className={`relative z-10 px-6 pb-6 pt-3 sm:px-7 sm:pb-7 ${
          isExpanded ? 'border-t border-[var(--apple-separator-subtle)] pt-5' : ''
        }`}
      >
        <div className="flex items-baseline justify-between gap-3">
          <h2
            className={`font-display tracking-[-0.022em] text-[var(--apple-label-primary)] transition-[font-size,opacity] duration-300 ${
              isExpanded
                ? 'text-[21px] font-semibold sm:text-[23px]'
                : isSiblingYielding
                  ? 'truncate text-[15px] font-medium text-[var(--apple-label-secondary)]'
                  : 'text-[18px] font-medium'
            }`}
          >
            {item.title}
          </h2>
          {!isExpanded && !isSiblingYielding && iteration !== 'v1' && (
            <span
              className={`inline-flex items-center gap-1 text-[11.5px] font-medium text-[var(--apple-label-tertiary)] transition-[opacity,transform,color] duration-250 ${
                iteration === 'v3'
                  ? 'translate-y-0.5 opacity-0 group-hover:translate-y-0 group-hover:text-[var(--apple-link)] group-hover:opacity-100'
                  : 'opacity-75 group-hover:opacity-100'
              }`}
            >
              <span>{iteration === 'v3' ? 'Launch' : item.techTag}</span>
              {iteration === 'v3' && <ArrowUpRight size={12.5} strokeWidth={2} aria-hidden="true" />}
            </span>
          )}
        </div>

        <AnimatePresence initial={false}>
          {isExpanded && (
            <motion.p
              key={`byline-${item.id}`}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 4 }}
              transition={{ duration: 0.28, delay: 0.08, ease: EASE_APPLE }}
              className="mt-2 max-w-[58ch] text-[14.5px] leading-[1.55] text-[var(--apple-label-secondary)]"
            >
              {item.byline}
            </motion.p>
          )}
        </AnimatePresence>
      </div>

      {/* Hover-revealed bottom-right Variant B frosted like counter */}
      {isRevealed && (
        <div className="absolute bottom-5 right-5 z-20 sm:bottom-6 sm:right-6">
          <LikeButton
            id={`play:${item.id}`}
            variant="overlay"
            ariaLabel={`Like ${item.title} interaction`}
          />
        </div>
      )}
    </div>
  );
}

export interface PlayExperimentsGalleryProps {
  /** Allow switching V1/V2/V3 hover & grid iterations on /play. */
  showIterationPicker?: boolean;
  /** Default hover/grid iteration. */
  defaultIteration?: GridHoverIteration;
  /** Optional class override for embedded sections (Home / Work). */
  className?: string;
}

export function PlayExperimentsGallery({
  showIterationPicker = true,
  defaultIteration = 'v3',
  className = 'w-full px-4 pb-20 sm:px-6 sm:pb-24 lg:px-8 xl:px-10',
}: PlayExperimentsGalleryProps = {}) {
  const [expandedId, setExpandedId] = useState<PlayExperimentId | null>(null);
  const [iteration, setIteration] = useState<GridHoverIteration>(defaultIteration);
  const [revealedIds, setRevealedIds] = useState<ReadonlySet<PlayExperimentId>>(
    () => new Set(),
  );

  const handleReveal = (id: PlayExperimentId) => {
    setRevealedIds((prev) => {
      if (prev.has(id)) return prev;
      const next = new Set(prev);
      next.add(id);
      return next;
    });
  };

  useEffect(() => {
    if (!expandedId) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        playTick();
        setExpandedId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [expandedId]);

  return (
    <section
      aria-label="Interactive 3D Experiments"
      className={className}
    >
      {showIterationPicker && (
        <div className="mx-auto mb-4 flex max-w-[1320px] items-center justify-end gap-1.5 px-1">
          <span className="mr-1 text-[11px] font-medium text-[var(--apple-label-tertiary)]">
            Grid hover:
          </span>
          {(
            [
              { id: 'v1', label: 'V1 · Original' },
              { id: 'v2', label: 'V2 · Editorial' },
              { id: 'v3', label: 'V3 · Spotlight' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              aria-pressed={iteration === opt.id}
              onClick={() => {
                playTick();
                setIteration(opt.id);
              }}
              className={`cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                iteration === opt.id
                  ? 'border-[var(--apple-blue)]/40 bg-[var(--apple-blue)]/10 text-[var(--apple-link)]'
                  : 'border-[var(--apple-separator-subtle)] bg-[var(--apple-surface-elevated)]/70 text-[var(--apple-label-tertiary)] hover:text-[var(--apple-label-primary)]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      )}
      <CursorFollowScope defaultLabel="View Details" className="w-full">
        <div className="flex w-full flex-col gap-4 sm:gap-5">
          {PLAY_EXPERIMENT_ROWS.map((row, rowIndex) => {
            const rowHasExpanded = row.some((item) => item.id === expandedId);
            return (
              <div
                key={rowIndex}
                className="flex w-full flex-col gap-4 sm:gap-5 lg:flex-row"
              >
                {row.map((item, colIndex) => {
                  const isExpanded = expandedId === item.id;
                  const isSiblingYielding = rowHasExpanded && !isExpanded;
                  return (
                    <ExperimentBox
                      key={item.id}
                      item={item}
                      colIndex={colIndex}
                      iteration={iteration}
                      isExpanded={isExpanded}
                      isSiblingYielding={isSiblingYielding}
                      isRevealed={revealedIds.has(item.id)}
                      onReveal={handleReveal}
                      onToggleExpand={setExpandedId}
                      onClose={() => setExpandedId(null)}
                    />
                  );
                })}
              </div>
            );
          })}
        </div>
      </CursorFollowScope>
    </section>
  );
}
