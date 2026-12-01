import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Heart as PhosphorHeart } from '@phosphor-icons/react';
import {
  getLikeEntry,
  incrementLike,
  subscribeLikes,
  type LikeEntry,
} from '../utils/likesStore';
import { playTick } from '../utils/soundEngine';

export interface LikeButtonProps {
  /** Stable unique identifier (e.g. "case-study:stallsync", "media:stallsync:hero"). */
  id: string;
  /** Visual variant: "inline" for editorial footers, "overlay" for hover-only image/card corners. */
  variant?: 'inline' | 'overlay';
  /** Accessible label prefix (e.g. "Like StallSync case study"). */
  ariaLabel?: string;
  /** Optional extra classes for positioning. */
  className?: string;
}

const EASE_SILK: [number, number, number, number] = [0.16, 1, 0.3, 1];
const VARIANT_B_PINK = '#D67085';

/**
 * Variant B Like Counter:
 * - Zero-layout-jump tabular count glide (absolute-positioned digits + invisible sizer)
 * - Silky quintic ease-out deceleration (0.56s) and polished hover emergence
 * - Suppresses CursorFollowScope ("View Details") via data-cursor-target="false"
 * - One-way lock per page load (refreshing allows liking again while keeping count)
 */
export function LikeButton({
  id,
  variant = 'inline',
  ariaLabel = 'Like',
  className = '',
}: LikeButtonProps) {
  const prefersReducedMotion = useReducedMotion();
  const [entry, setEntry] = useState<LikeEntry>(() => getLikeEntry(id));

  useEffect(() => {
    setEntry(getLikeEntry(id));
    return subscribeLikes(() => {
      setEntry(getLikeEntry(id));
    });
  }, [id]);

  const handleClick = (event: React.MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (entry.liked) return;
    playTick();
    setEntry(incrementLike(id));
  };

  const isOverlay = variant === 'overlay';

  if (isOverlay) {
    return (
      <button
        type="button"
        onClick={handleClick}
        data-cursor-target="false"
        aria-pressed={entry.liked}
        aria-label={`${ariaLabel} (${entry.count} ${entry.count === 1 ? 'like' : 'likes'})`}
        style={{
          color: entry.liked ? VARIANT_B_PINK : '#FFFFFF',
        }}
        className={[
          'group/like relative inline-flex h-9 select-none items-center gap-2 rounded-full px-3.5 text-[14px] font-medium leading-none tabular-nums will-change-[opacity,transform]',
          'opacity-0 translate-y-1.5 scale-[0.96] pointer-events-none',
          'group-hover:opacity-100 group-hover:translate-y-0 group-hover:scale-100 group-hover:pointer-events-auto',
          'focus-visible:opacity-100 focus-visible:translate-y-0 focus-visible:scale-100 focus-visible:pointer-events-auto',
          'transition-[opacity,transform,color] duration-[480ms] ease-[cubic-bezier(0.16,1,0.3,1)]',
          'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white',
          entry.liked ? 'cursor-default' : 'cursor-pointer',
          className,
        ].join(' ')}
      >
        {/* Dedicated backdrop layer prevents blur-popping during opacity fade */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 rounded-full backdrop-blur-md transition-colors duration-[420ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{
            backgroundColor: entry.liked
              ? 'rgba(18, 18, 20, 0.56)'
              : 'rgba(18, 18, 20, 0.42)',
          }}
        />
        <PhosphorHeart
          size={15}
          weight="fill"
          aria-hidden="true"
          className="relative z-10 shrink-0 transition-colors duration-[420ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{
            color: entry.liked ? VARIANT_B_PINK : 'rgba(255, 255, 255, 0.72)',
          }}
        />
        <span className="relative z-10 inline-flex h-[1.25em] items-center justify-center overflow-hidden tabular-nums">
          <span aria-hidden="true" className="invisible select-none">
            {entry.count}
          </span>
          <AnimatePresence initial={false}>
            <motion.span
              key={entry.count}
              initial={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { y: '85%', opacity: 0 }
              }
              animate={{ y: '0%', opacity: 1 }}
              exit={
                prefersReducedMotion
                  ? { opacity: 0 }
                  : { y: '-85%', opacity: 0 }
              }
              transition={{
                duration: prefersReducedMotion ? 0.14 : 0.56,
                ease: EASE_SILK,
              }}
              className="absolute inset-0 flex items-center justify-center will-change-transform"
            >
              {entry.count}
            </motion.span>
          </AnimatePresence>
        </span>
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      data-cursor-target="false"
      aria-pressed={entry.liked}
      aria-label={`${ariaLabel} (${entry.count} ${entry.count === 1 ? 'like' : 'likes'})`}
      style={
        entry.liked
          ? {
              color: VARIANT_B_PINK,
              borderColor: 'rgba(214, 112, 133, 0.28)',
              backgroundColor: 'rgba(214, 112, 133, 0.08)',
            }
          : undefined
      }
      className={[
        'inline-flex h-9 select-none items-center justify-center gap-2 rounded-full border px-3.5 text-[13.5px] font-medium leading-none tabular-nums',
        'transition-[background-color,border-color,color] duration-[420ms] ease-[cubic-bezier(0.16,1,0.3,1)]',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--apple-blue)]',
        entry.liked
          ? 'cursor-default'
          : 'cursor-pointer border-[var(--apple-separator-subtle)] bg-[var(--apple-bg-secondary)]/70 text-[var(--apple-label-secondary)] hover:border-[var(--apple-separator)] hover:bg-[var(--apple-bg-secondary)] hover:text-[var(--apple-label-primary)]',
        className,
      ].join(' ')}
    >
      <PhosphorHeart
        size={15}
        weight="fill"
        aria-hidden="true"
        className="shrink-0 transition-colors duration-[420ms] ease-[cubic-bezier(0.16,1,0.3,1)]"
        style={{
          color: entry.liked ? VARIANT_B_PINK : 'var(--apple-label-tertiary)',
        }}
      />
      <span className="relative inline-flex h-[1.25em] items-center justify-center overflow-hidden tabular-nums">
        <span aria-hidden="true" className="invisible select-none">
          {entry.count}
        </span>
        <AnimatePresence initial={false}>
          <motion.span
            key={entry.count}
            initial={
              prefersReducedMotion
                ? { opacity: 0 }
                : { y: '85%', opacity: 0 }
            }
            animate={{ y: '0%', opacity: 1 }}
            exit={
              prefersReducedMotion
                ? { opacity: 0 }
                : { y: '-85%', opacity: 0 }
            }
            transition={{
              duration: prefersReducedMotion ? 0.14 : 0.56,
              ease: EASE_SILK,
            }}
            className="absolute inset-0 flex items-center justify-center will-change-transform"
          >
            {entry.count}
          </motion.span>
        </AnimatePresence>
      </span>
    </button>
  );
}
