import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, CheckCircle2, Flower2, Sprout, X } from 'lucide-react';
import {
  V2_TEMPLATES,
  getV2Flowers,
  plantV2Flower,
  subscribeGardenV2,
  type V2FlowerConfig,
  type V2PlantedFlower,
} from '../utils/gardenV2Store';
import { EASE_APPLE, EASE_EXIT } from '../utils/motion';
import { playTick } from '../utils/soundEngine';
import { FlowerModalV2 } from '../components/garden-v2/FlowerModalV2';
import { FlowerSvgV2 } from '../components/garden-v2/FlowerSvgV2';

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
 * Variation 02: Editorial, open-page Community Flower Garden (/play/garden-v2).
 * Completely independent from Variation 01 — treats the entire viewport width
 * as a serene, borderless botanical space using the portfolio's existing design system.
 */
export function GardenV2Page() {
  const prefersReducedMotion = useReducedMotion();
  const [flowers, setFlowers] = useState<readonly V2PlantedFlower[]>(() =>
    getV2Flowers(),
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [justPlantedId, setJustPlantedId] = useState<string | null>(null);
  const [confirmationText, setConfirmationText] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    setFlowers(getV2Flowers());
    return subscribeGardenV2(() => {
      setFlowers(getV2Flowers());
    });
  }, []);

  useEffect(() => {
    if (!confirmationText) return;
    const timer = window.setTimeout(() => setConfirmationText(null), 4200);
    return () => window.clearTimeout(timer);
  }, [confirmationText]);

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

  const handlePlant = (payload: {
    config: V2FlowerConfig;
    authorName: string;
    message?: string;
  }) => {
    setModalOpen(false);
    window.setTimeout(
      () => {
        const created = plantV2Flower(payload);
        setJustPlantedId(created.id);
        setConfirmationText(`Planted by ${created.authorName}`);
      },
      prefersReducedMotion ? 50 : 220,
    );
  };

  const sortedFlowers = useMemo(
    () => [...flowers].sort((a, b) => a.placement.depth - b.placement.depth),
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
      V2_TEMPLATES.find((t) => t.id === activeFlower.config.template)?.name ??
      activeFlower.config.template
    );
  }, [activeFlower]);

  return (
    <div
      onClick={() => {
        if (selectedId) setSelectedId(null);
      }}
      className="flex min-h-[calc(100dvh-64px)] flex-col justify-between overflow-x-clip bg-[var(--apple-bg)]"
    >
      {/* Open Editorial Header */}
      <section className="mx-auto w-full max-w-[1160px] px-5 pt-12 pb-6 sm:px-8 sm:pt-16 sm:pb-10">
        <div className="max-w-[660px]">
          <p className="inline-flex items-center gap-2 text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--apple-label-secondary)]">
            <Sprout
              size={14.5}
              strokeWidth={1.9}
              className="text-[#5C805E] dark:text-[#9EC49A]"
              aria-hidden="true"
            />
            <span>Community Garden</span>
          </p>

          <h1 className="type-display mt-3 [text-wrap:balance]">
            A little space to grow
          </h1>

          <p className="type-lead mt-4 text-[var(--apple-label-secondary)] [text-wrap:pretty]">
            A shared garden of flowers, created by people who visit here.
          </p>

          {/* Compact Metric + Divider + Primary CTA Row */}
          <div className="mt-7 flex flex-wrap items-center gap-4">
            <div className="inline-flex items-center gap-2 text-[14.5px] font-medium tabular-nums text-[var(--apple-label-secondary)]">
              <Flower2
                size={16}
                strokeWidth={1.75}
                className="text-[var(--apple-label-tertiary)]"
                aria-hidden="true"
              />
              <span>
                {flowers.length} {flowers.length === 1 ? 'flower' : 'flowers'}
              </span>
            </div>

            <span
              aria-hidden="true"
              className="h-5 w-px bg-[var(--apple-separator)]"
            />

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                playTick();
                setModalOpen(true);
              }}
              className="apple-btn-primary group !px-5 !py-2.5 !text-[14.5px]"
            >
              <span>Plant a flower</span>
              <ArrowRight
                size={15}
                strokeWidth={1.85}
                className="transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </button>

            <AnimatePresence>
              {confirmationText && (
                <motion.span
                  initial={
                    prefersReducedMotion ? { opacity: 0 } : { opacity: 0, x: -4 }
                  }
                  animate={{ opacity: 1, x: 0 }}
                  exit={{
                    opacity: 0,
                    transition: { duration: 0.2, ease: EASE_EXIT },
                  }}
                  transition={{ duration: 0.26, ease: EASE_APPLE }}
                  role="status"
                  aria-live="polite"
                  className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#4A6B4C] dark:text-[#A9CCA4]"
                >
                  <CheckCircle2 size={14} strokeWidth={2} aria-hidden="true" />
                  <span>{confirmationText}</span>
                </motion.span>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Open Full-Bleed Botanical Meadow */}
      <section
        aria-label="Community flower meadow"
        className="relative mt-auto w-full pt-8"
      >
        {/* Soft Atmospheric Bottom Fade + Meadow Horizon Hills */}
        <div className="relative h-[300px] w-full sm:h-[360px]">
          <svg
            viewBox="0 0 1440 260"
            preserveAspectRatio="none"
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[170px] w-full sm:h-[200px]"
          >
            <path
              d="M0 165 Q 320 118 720 150 T 1440 135 L 1440 260 L 0 260 Z"
              className="fill-[#C5D8BE]/45 dark:fill-[#2D4230]/45"
            />
            <path
              d="M0 198 Q 420 164 860 194 T 1440 176 L 1440 260 L 0 260 Z"
              className="fill-[#ADC8A4]/50 dark:fill-[#243827]/60"
            />
            <path
              d="M0 226 Q 520 208 980 226 T 1440 218 L 1440 260 L 0 260 Z"
              className="fill-[#98BA8F]/55 dark:fill-[#1D2F20]/75"
            />
          </svg>

          {/* Meadow Blooms Container (centered 1280px span inside full-bleed meadow) */}
          <div className="relative mx-auto h-full w-full max-w-[1280px] px-4 sm:px-8">
            {sortedFlowers.map((flower) => {
              const isActive = activeFlowerId === flower.id;
              const isJustPlanted = flower.id === justPlantedId;
              const depthScale = 0.8 + flower.placement.depth * 0.24;
              const bottomPx = Math.round(48 - flower.placement.depth * 32);
              const flowerSize = Math.round(70 * depthScale);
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
                    setSelectedId((prev) =>
                      prev === flower.id ? null : flower.id,
                    );
                  }}
                  onMouseEnter={() => setHoveredId(flower.id)}
                  onMouseLeave={() =>
                    setHoveredId((prev) => (prev === flower.id ? null : prev))
                  }
                  onFocus={() => setSelectedId(flower.id)}
                  aria-label={`${flower.authorName}'s flower${flower.message ? `: ${flower.message}` : ''}`}
                  aria-pressed={selectedId === flower.id}
                  animate={{
                    opacity: activeFlowerId && !isActive ? 0.72 : 1,
                    scale: isActive ? 1.06 : 1,
                  }}
                  transition={{ duration: 0.3, ease: EASE_APPLE }}
                  style={{
                    left: `${flower.placement.xPct}%`,
                    bottom: `${bottomPx}px`,
                    zIndex,
                    transformOrigin: 'bottom center',
                  }}
                  className="absolute -translate-x-1/2 cursor-pointer rounded-2xl p-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--apple-focus-ring)]"
                >
                  <FlowerSvgV2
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

            {/* Restrained Floating Inspector Card */}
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
                  className="pointer-events-auto absolute left-4 right-4 top-0 z-50 mx-auto flex max-w-[380px] items-start gap-3 rounded-[18px] border border-[var(--apple-separator)] bg-[var(--apple-surface-elevated)]/92 p-3.5 shadow-[var(--shadow-apple-card)] backdrop-blur-xl sm:left-8 sm:right-auto"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-[12px] bg-[var(--apple-bg-secondary)]">
                    <FlowerSvgV2 config={activeFlower.config} size={36} />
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
      </section>

      <FlowerModalV2
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onPlant={handlePlant}
      />
    </div>
  );
}
