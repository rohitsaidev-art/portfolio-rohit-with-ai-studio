import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { ArrowRight, CheckCircle2, Flower2, Sprout } from 'lucide-react';
import {
  getPlantedFlowers,
  plantFlower,
  subscribeFlowerGarden,
  type FlowerConfig,
  type PlantedFlower,
} from '../../utils/flowerGardenStore';
import { EASE_APPLE, EASE_EXIT } from '../../utils/motion';
import { playTick } from '../../utils/soundEngine';
import { FlowerCreationModal } from './FlowerCreationModal';
import { GardenCanvas } from './GardenCanvas';

/**
 * Interactive Community Flower Garden section placed on /play under Design Journal.
 * Follows the focused-modal creation flow and choreographed stem → leaf → petal → centre
 * planting sequence with zero bouncy springs.
 */
export function CommunityFlowerGarden() {
  const prefersReducedMotion = useReducedMotion();
  const [flowers, setFlowers] = useState<readonly PlantedFlower[]>(() =>
    getPlantedFlowers(),
  );
  const [modalOpen, setModalOpen] = useState(false);
  const [justPlantedId, setJustPlantedId] = useState<string | null>(null);
  const [confirmationText, setConfirmationText] = useState<string | null>(null);
  const gardenRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setFlowers(getPlantedFlowers());
    return subscribeFlowerGarden(() => {
      setFlowers(getPlantedFlowers());
    });
  }, []);

  useEffect(() => {
    if (!confirmationText) return;
    const timer = window.setTimeout(() => setConfirmationText(null), 4200);
    return () => window.clearTimeout(timer);
  }, [confirmationText]);

  const handlePlant = (payload: {
    config: FlowerConfig;
    authorName: string;
    message?: string;
  }) => {
    // 1. Gently close modal first so the visitor watches the meadow
    setModalOpen(false);

    // 2. Smoothly ensure the meadow bed is framed, then plant & trigger growth choreography
    window.setTimeout(
      () => {
        gardenRef.current?.scrollIntoView({
          behavior: prefersReducedMotion ? 'auto' : 'smooth',
          block: 'nearest',
        });
        const created = plantFlower(payload);
        setJustPlantedId(created.id);
        setConfirmationText(`${created.authorName}’s flower has been planted`);
      },
      prefersReducedMotion ? 50 : 220,
    );
  };

  return (
    <section
      aria-labelledby="community-garden-heading"
      className="border-t border-[var(--apple-separator-subtle)] bg-[var(--apple-bg)] py-20 sm:py-28"
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
        <div className="rounded-[32px] border border-[var(--apple-separator-subtle)] bg-[var(--apple-surface-elevated)]/75 p-6 shadow-[var(--shadow-apple-subtle)] sm:p-10">
          {/* Top Eyebrow Row + Total Count Pill */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="inline-flex items-center gap-2 text-[14px] font-medium tracking-[-0.012em] text-[var(--apple-label-primary)]">
              <Sprout
                size={16}
                strokeWidth={1.85}
                className="text-[#587B5A] dark:text-[#9EC49A]"
                aria-hidden="true"
              />
              <span>Community Garden</span>
            </div>

            <div className="inline-flex items-center gap-1.5 rounded-full border border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/85 px-3 py-1 text-[12.5px] font-medium tabular-nums text-[var(--apple-label-secondary)]">
              <Flower2
                size={13.5}
                strokeWidth={1.8}
                className="text-[#587B5A] dark:text-[#9EC49A]"
                aria-hidden="true"
              />
              <span>
                {flowers.length} {flowers.length === 1 ? 'flower' : 'flowers'}
              </span>
            </div>
          </div>

          {/* Garden Landing Header + Prominent CTA */}
          <div className="mt-7 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="max-w-[560px]">
              <h2
                id="community-garden-heading"
                className="type-title-1 [text-wrap:balance]"
              >
                A garden we grow together
              </h2>
              <p className="type-lead mt-3 text-[var(--apple-label-secondary)] [text-wrap:pretty]">
                Plant a flower, leave your mark and be part of this growing garden.
              </p>
            </div>

            <div className="flex flex-col items-start gap-2 sm:items-end">
              <button
                type="button"
                onClick={() => {
                  playTick();
                  setModalOpen(true);
                }}
                className="group inline-flex shrink-0 cursor-pointer items-center gap-2.5 rounded-full bg-[#4F6D4F] px-6 py-3 text-[15px] font-medium tracking-[-0.012em] text-white transition-[background-color,transform] duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:bg-[#435E43] active:scale-[0.98] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4F6D4F] dark:bg-[#B8D6AE] dark:text-[#172118] dark:hover:bg-[#A6C99B]"
              >
                <Sprout size={16} strokeWidth={1.85} aria-hidden="true" />
                <span>Plant a flower</span>
                <ArrowRight
                  size={15}
                  strokeWidth={1.85}
                  className="transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            </div>
          </div>

          {/* Subtle Planting Confirmation Banner */}
          <AnimatePresence>
            {confirmationText && (
              <motion.div
                initial={
                  prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 6 }
                }
                animate={{ opacity: 1, y: 0 }}
                exit={{
                  opacity: 0,
                  y: -4,
                  transition: { duration: 0.2, ease: EASE_EXIT },
                }}
                transition={{ duration: 0.28, ease: EASE_APPLE }}
                role="status"
                aria-live="polite"
                className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#5B7D5E]/30 bg-[#E3EDE1]/70 px-3.5 py-1.5 text-[12.5px] font-medium text-[#28422B] dark:border-[#9EC49A]/30 dark:bg-[#2B3D2D]/80 dark:text-[#D5EAD2]"
              >
                <CheckCircle2 size={14} strokeWidth={2} aria-hidden="true" />
                <span>{confirmationText}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Meadow Canvas */}
          <div ref={gardenRef} className="mt-8">
            <GardenCanvas flowers={flowers} justPlantedId={justPlantedId} />
          </div>
        </div>
      </div>

      {/* Focused Creation Modal */}
      <FlowerCreationModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        onPlant={handlePlant}
      />
    </section>
  );
}
