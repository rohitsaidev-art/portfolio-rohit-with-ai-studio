import { useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Heart as PhosphorHeart } from '@phosphor-icons/react';
import { RotateCcw } from 'lucide-react';
import { playTick } from '../../utils/soundEngine';

const EASE_SILK: [number, number, number, number] = [0.16, 1, 0.3, 1];

interface PreviewVariant {
  id: string;
  label: string;
  subtitle: string;
  likedColor: string;
  pillBgRest: string;
  pillBgLiked: string;
  imageSrc: string;
  initialCount: number;
}

const PREVIEW_VARIANTS: readonly PreviewVariant[] = [
  {
    id: 'reference-muted-pink',
    label: 'Variant A · Muted Pink',
    subtitle:
      'Hidden until image hover · Filled off-white heart at rest · Soft pink accent on click',
    likedColor: '#E28497',
    pillBgRest: 'rgba(20, 20, 22, 0.36)',
    pillBgLiked: 'rgba(20, 20, 22, 0.48)',
    imageSrc:
      'https://images.unsplash.com/photo-1579783902614-a3fb3927b6a5?auto=format&fit=crop&w=900&q=80',
    initialCount: 1,
  },
  {
    id: 'soft-rose-clay',
    label: 'Variant B (Selected) · Deeper Dusty Rose',
    subtitle:
      'Deeper dusty rose (#D67085) with smoked translucent backdrop and zero-jump glide',
    likedColor: '#D67085',
    pillBgRest: 'rgba(18, 18, 20, 0.42)',
    pillBgLiked: 'rgba(18, 18, 20, 0.56)',
    imageSrc:
      'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=900&q=80',
    initialCount: 16,
  },
];

function SmoothCount({ count }: { count: number }) {
  const prefersReducedMotion = useReducedMotion();
  return (
    <span className="relative inline-flex h-[1.25em] items-center justify-center overflow-hidden tabular-nums">
      <span aria-hidden="true" className="invisible select-none">
        {count}
      </span>
      <AnimatePresence initial={false}>
        <motion.span
          key={count}
          initial={prefersReducedMotion ? { opacity: 0 } : { y: '85%', opacity: 0 }}
          animate={{ y: '0%', opacity: 1 }}
          exit={prefersReducedMotion ? { opacity: 0 } : { y: '-85%', opacity: 0 }}
          transition={{
            duration: prefersReducedMotion ? 0.14 : 0.56,
            ease: EASE_SILK,
          }}
          className="absolute inset-0 flex items-center justify-center will-change-transform"
        >
          {count}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

export function LikeCounterIterationsSpecimen() {
  const [counts, setCounts] = useState<Record<string, { count: number; liked: boolean }>>(
    () =>
      Object.fromEntries(
        PREVIEW_VARIANTS.map((v) => [v.id, { count: v.initialCount, liked: false }]),
      ),
  );

  const handleLike = (id: string) => {
    setCounts((prev) => {
      if (prev[id].liked) return prev;
      playTick();
      return {
        ...prev,
        [id]: { count: prev[id].count + 1, liked: true },
      };
    });
  };

  const handleReset = () => {
    playTick();
    setCounts(
      Object.fromEntries(
        PREVIEW_VARIANTS.map((v) => [v.id, { count: v.initialCount, liked: false }]),
      ),
    );
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-[12.5px] text-[var(--apple-label-secondary)]">
          Hover over either image to reveal the frosted pill at the bottom-right. Click to
          like; hover away to hide it again.
        </p>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--apple-separator)] bg-[var(--apple-bg-secondary)] px-3 text-[12px] font-medium text-[var(--apple-label-secondary)] transition-colors hover:border-[var(--apple-separator-strong)] hover:text-[var(--apple-label-primary)]"
        >
          <RotateCcw size={12.5} strokeWidth={1.8} />
          <span>Reset previews</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {PREVIEW_VARIANTS.map((variant) => {
          const entry = counts[variant.id];
          return (
            <div
              key={variant.id}
              className="rounded-[20px] border border-[var(--apple-separator-subtle)] bg-[var(--apple-surface-elevated)] p-4"
            >
              <div className="mb-3 flex items-center justify-between gap-2">
                <div>
                  <h4 className="text-[14px] font-semibold tracking-[-0.012em] text-[var(--apple-label-primary)]">
                    {variant.label}
                  </h4>
                  <p className="mt-0.5 text-[12px] leading-[1.4] text-[var(--apple-label-secondary)]">
                    {variant.subtitle}
                  </p>
                </div>
                <span className="w-[76px] shrink-0 text-right font-mono text-[11px] text-[var(--apple-label-tertiary)]">
                  {entry.liked ? 'Locked' : 'Hover image'}
                </span>
              </div>

              {/* Image stage — counter is completely hidden until hovered */}
              <div className="group relative aspect-[16/10] w-full overflow-hidden rounded-[14px] bg-[var(--apple-bg-secondary)]">
                <img
                  src={variant.imageSrc}
                  alt={variant.label}
                  className="h-full w-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.02]"
                />

                {/* Hover-only frosted pill */}
                <button
                  type="button"
                  onClick={() => handleLike(variant.id)}
                  aria-pressed={entry.liked}
                  aria-label={`${variant.label} (${entry.count} likes)`}
                  style={{
                    backgroundColor: entry.liked
                      ? variant.pillBgLiked
                      : variant.pillBgRest,
                    color: entry.liked ? variant.likedColor : '#FFFFFF',
                  }}
                  className={[
                    'absolute bottom-3.5 right-3.5 z-10 inline-flex h-9 select-none items-center gap-2 rounded-full px-3.5 text-[14px] font-medium leading-none tabular-nums backdrop-blur-md',
                    'opacity-0 translate-y-1 pointer-events-none group-hover:opacity-100 group-hover:translate-y-0 group-hover:pointer-events-auto focus-visible:opacity-100 focus-visible:translate-y-0 focus-visible:pointer-events-auto',
                    'transition-[opacity,transform,background-color,color] duration-[420ms] ease-[cubic-bezier(0.16,1,0.3,1)]',
                    'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white',
                    entry.liked ? 'cursor-default' : 'cursor-pointer',
                  ].join(' ')}
                >
                  <PhosphorHeart
                    size={15}
                    weight="fill"
                    aria-hidden="true"
                    className="shrink-0 transition-colors duration-[420ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
                    style={{
                      color: entry.liked
                        ? variant.likedColor
                        : 'rgba(255, 255, 255, 0.72)',
                    }}
                  />
                  <SmoothCount count={entry.count} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
