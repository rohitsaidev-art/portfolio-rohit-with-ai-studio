import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { X } from 'lucide-react';
import {
  FLOWER_TEMPLATES,
  type PlantedFlower,
} from '../../utils/flowerGardenStore';
import { EASE_APPLE, EASE_EXIT } from '../../utils/motion';
import { playTick } from '../../utils/soundEngine';
import { FlowerSvg } from './FlowerSvg';

interface GardenCanvasProps {
  flowers: readonly PlantedFlower[];
  justPlantedId: string | null;
}

function formatShortDate(iso: string): string {
  try {
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric',
    }).format(new Date(iso));
  } catch {
    return '';
  }
}

/**
 * Botanical meadow stage displaying planted community flowers.
 * Preserves stable coordinates for existing blooms, reveals creator name &
 * optional note via a restrained popover on hover/click, and executes zero
 * unnecessary continuous animations.
 */
export function GardenCanvas({ flowers, justPlantedId }: GardenCanvasProps) {
  const prefersReducedMotion = useReducedMotion();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  // Highlight newly planted bloom once its petals finish opening
  useEffect(() => {
    if (!justPlantedId) return;
    const timer = window.setTimeout(
      () => {
        setSelectedId(justPlantedId);
      },
      prefersReducedMotion ? 160 : 980,
    );
    return () => window.clearTimeout(timer);
  }, [justPlantedId, prefersReducedMotion]);

  useEffect(() => {
    if (!selectedId) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setSelectedId(null);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedId]);

  const sortedFlowers = useMemo(
    () => [...flowers].sort((a, b) => a.placement.depth - b.placement.depth),
    [flowers],
  );

  const recentContributors = useMemo(
    () => [...flowers].slice(-5).reverse(),
    [flowers],
  );

  const activeFlowerId = hoveredId ?? selectedId;
  const activeFlower = useMemo(
    () => flowers.find((f) => f.id === activeFlowerId) ?? null,
    [flowers, activeFlowerId],
  );

  const activeTemplateName = useMemo(() => {
    if (!activeFlower) return '';
    return (
      FLOWER_TEMPLATES.find((t) => t.id === activeFlower.config.template)?.name ??
      activeFlower.config.template
    );
  }, [activeFlower]);

  return (
    <div className="space-y-4">
      <div
        onClick={() => {
          if (selectedId) setSelectedId(null);
        }}
        className="relative overflow-hidden rounded-[26px] border border-[var(--apple-separator-subtle)] bg-[linear-gradient(180deg,var(--apple-bg)_0%,color-mix(in_srgb,var(--apple-bg-secondary)_78%,#b9d0b2_22%)_100%)] dark:bg-[linear-gradient(180deg,var(--apple-bg-secondary)_0%,color-mix(in_srgb,var(--apple-bg-secondary)_76%,#324735_24%)_100%)]"
      >
        {/* Layered Minimal Botanical Meadow Hills */}
        <svg
          viewBox="0 0 1200 380"
          preserveAspectRatio="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full"
        >
          <path
            d="M0 290 Q 260 250 580 278 T 1200 268 L 1200 380 L 0 380 Z"
            className="fill-[#B7CFAD]/40 dark:fill-[#3C563F]/45"
          />
          <path
            d="M0 322 Q 360 294 740 318 T 1200 306 L 1200 380 L 0 380 Z"
            className="fill-[#9DC094]/45 dark:fill-[#2E4631]/55"
          />
          <path
            d="M0 352 Q 460 336 860 350 T 1200 344 L 1200 380 L 0 380 Z"
            className="fill-[#88AF7E]/45 dark:fill-[#243927]/65"
          />
        </svg>

        {/* Meadow Stage */}
        <div className="relative h-[320px] w-full sm:h-[380px]">
          {sortedFlowers.map((flower) => {
            const isActive = activeFlowerId === flower.id;
            const isJustPlanted = flower.id === justPlantedId;
            const depthScale = 0.8 + flower.placement.depth * 0.24;
            const bottomPx = Math.round(52 - flower.placement.depth * 34);
            const flowerSize = Math.round(72 * depthScale);
            const zIndex = isActive
              ? 40
              : Math.round(10 + flower.placement.depth * 20);

            return (
              <motion.button
                key={flower.id}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  playTick();
                  setSelectedId((prev) => (prev === flower.id ? null : flower.id));
                }}
                onMouseEnter={() => setHoveredId(flower.id)}
                onMouseLeave={() =>
                  setHoveredId((prev) => (prev === flower.id ? null : prev))
                }
                onFocus={() => setSelectedId(flower.id)}
                aria-label={`${flower.authorName}'s flower${flower.message ? `: ${flower.message}` : ''}`}
                aria-pressed={selectedId === flower.id}
                animate={{
                  opacity: activeFlowerId && !isActive ? 0.78 : 1,
                  scale: isActive ? 1.05 : 1,
                }}
                transition={{
                  duration: 0.3,
                  ease: EASE_APPLE,
                }}
                style={{
                  left: `${flower.placement.xPct}%`,
                  bottom: `${bottomPx}px`,
                  zIndex,
                  transformOrigin: 'bottom center',
                }}
                className="absolute -translate-x-1/2 cursor-pointer rounded-2xl p-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F6D4F]"
              >
                <FlowerSvg
                  config={flower.config}
                  size={flowerSize}
                  showStem
                  stemCurve={flower.placement.stemCurve}
                  tiltDeg={flower.placement.tiltDeg}
                  animateGrowth={isJustPlanted}
                />
              </motion.button>
            );
          })}

          {/* Restrained Floating Inspector Popover */}
          <AnimatePresence>
            {activeFlower && (
              <motion.div
                key={activeFlower.id}
                initial={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : { opacity: 0, y: 6, scale: 0.985 }
                }
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={
                  prefersReducedMotion
                    ? { opacity: 0 }
                    : {
                        opacity: 0,
                        y: 4,
                        scale: 0.99,
                        transition: { duration: 0.18, ease: EASE_EXIT },
                      }
                }
                transition={{ duration: 0.26, ease: EASE_APPLE }}
                onClick={(e) => e.stopPropagation()}
                role="status"
                aria-live="polite"
                className="pointer-events-auto absolute left-4 right-4 top-4 z-50 mx-auto flex max-w-[380px] items-start gap-3 rounded-[18px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)]/92 p-3.5 shadow-[var(--shadow-apple-card)] backdrop-blur-xl sm:left-5 sm:right-auto sm:top-5"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[var(--apple-bg-secondary)]">
                  <FlowerSvg config={activeFlower.config} size={36} />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="truncate text-[13.5px] font-semibold tracking-[-0.012em] text-[var(--apple-label-primary)]">
                      {activeFlower.authorName}
                    </p>
                    <span className="shrink-0 text-[11px] text-[var(--apple-label-tertiary)]">
                      {formatShortDate(activeFlower.createdAt)}
                    </span>
                  </div>

                  {activeFlower.message ? (
                    <p className="mt-1 text-[13px] leading-[1.42] text-[var(--apple-label-secondary)]">
                      “{activeFlower.message}”
                    </p>
                  ) : (
                    <p className="mt-1 text-[12px] italic text-[var(--apple-label-tertiary)]">
                      Left a bloom in the garden.
                    </p>
                  )}

                  <p className="mt-1.5 text-[11px] font-medium text-[var(--apple-label-tertiary)]">
                    {activeTemplateName} · {activeFlower.config.petalCount} petals ·{' '}
                    {activeFlower.config.petalShape}
                  </p>
                </div>

                {selectedId === activeFlower.id && !hoveredId && (
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    aria-label="Close flower note"
                    className="inline-flex h-6 w-6 shrink-0 cursor-pointer items-center justify-center rounded-full text-[var(--apple-label-tertiary)] transition-colors hover:bg-[var(--apple-control-hover)] hover:text-[var(--apple-label-primary)]"
                  >
                    <X size={13} strokeWidth={1.85} aria-hidden="true" />
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Subtle Recent Contributions Strip */}
      <div className="flex flex-wrap items-center justify-between gap-2.5 px-1">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-[12px] font-medium text-[var(--apple-label-tertiary)]">
            Recent blooms:
          </span>
          {recentContributors.map((flower) => {
            const active = selectedId === flower.id;
            return (
              <button
                key={flower.id}
                type="button"
                onClick={() => {
                  playTick();
                  setSelectedId((prev) => (prev === flower.id ? null : flower.id));
                }}
                className={`inline-flex cursor-pointer items-center gap-1.5 rounded-full border px-2.5 py-1 text-[12px] transition-[border-color,background-color,color] duration-200 ${
                  active
                    ? 'border-[#5B7D5E] bg-[#E3EDE1]/70 text-[#28422B] dark:border-[#9EC49A] dark:bg-[#2B3D2D]/80 dark:text-[#D5EAD2]'
                    : 'border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/55 text-[var(--apple-label-secondary)] hover:border-[var(--apple-separator)] hover:text-[var(--apple-label-primary)]'
                }`}
              >
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ backgroundColor: flower.config.primaryColor }}
                  aria-hidden="true"
                />
                <span>{flower.authorName}</span>
              </button>
            );
          })}
        </div>

        <span className="text-[12px] text-[var(--apple-label-tertiary)]">
          Hover or tap any flower to read its note
        </span>
      </div>
    </div>
  );
}
