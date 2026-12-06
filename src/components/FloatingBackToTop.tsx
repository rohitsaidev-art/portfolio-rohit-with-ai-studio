import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useScroll, useSpring } from 'motion/react';
import {
  useFloatingAudioDockVisible,
  useMobileReadingBarVisible,
} from '../utils/floatingDock';
import { EASE_APPLE } from '../utils/motion';
import { prefersReducedMotion, scrollToTop } from '../utils/scroll';
import { playTick } from '../utils/soundEngine';
import { ArrowUp } from 'lucide-react';

interface FloatingBackToTopProps {
  /** Scroll distance in pixels before revealing the floating control */
  threshold?: number;
  /** Render the Apple Blue circular reading progress ring (Case Studies & Notes only) */
  showReadingProgress?: boolean;
}

/**
 * Context-aware floating Back-to-Top control (P1.8, P2.8).
 * - Appears unobtrusively after scrolling past the threshold.
 * - Subscribes to floating AudioPlayer dock and MobileReadingBar visibility
 *   and shifts upward smoothly so floating controls never overlap.
 * - Uses smooth scrolling and honors prefers-reduced-motion.
 */
export function FloatingBackToTop({
  threshold = 480,
  showReadingProgress = false,
}: FloatingBackToTopProps) {
  const [visible, setVisible] = useState(false);
  const audioDockVisible = useFloatingAudioDockVisible();
  const mobileBarVisible = useMobileReadingBarVisible();

  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 260,
    damping: 34,
    restDelta: 0.0005,
  });

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > threshold);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [threshold]);

  const reduced = prefersReducedMotion();

  const handleClick = () => {
    playTick();
    scrollToTop('smooth');
  };

  let bottomOffsetClass = 'bottom-6 sm:bottom-7';
  if (audioDockVisible && mobileBarVisible) {
    bottomOffsetClass = 'bottom-[178px] md:bottom-[104px]';
  } else if (audioDockVisible) {
    bottomOffsetClass = 'bottom-[112px] sm:bottom-[104px]';
  } else if (mobileBarVisible) {
    bottomOffsetClass = 'bottom-[80px] md:bottom-7';
  }

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          initial={reduced ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={reduced ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.94 }}
          transition={
            reduced
              ? { duration: 0.01 }
              : { duration: 0.24, ease: EASE_APPLE }
          }
          className={`fixed right-5 z-30 transition-[bottom] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] sm:right-7 print:hidden ${bottomOffsetClass}`}
        >
          <button
            type="button"
            onClick={handleClick}
            aria-label="Back to top"
            title="Back to top"
            className="apple-ios-bar group relative inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-full p-0 text-[var(--apple-label-primary)] transition-[background-color,border-color,box-shadow] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-[var(--apple-separator-strong)] hover:shadow-[0_6px_20px_rgba(0,0,0,0.12)] active:scale-[0.95] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)]"
          >
            {showReadingProgress && (
              <svg
                width={44}
                height={44}
                viewBox="0 0 44 44"
                aria-hidden="true"
                className="pointer-events-none absolute inset-0"
              >
                <circle
                  cx="22"
                  cy="22"
                  r="19"
                  fill="none"
                  stroke="var(--apple-separator)"
                  strokeWidth="2.25"
                  opacity={0.45}
                />
                <motion.circle
                  cx="22"
                  cy="22"
                  r="19"
                  fill="none"
                  stroke="var(--apple-blue)"
                  strokeWidth="2.4"
                  strokeLinecap="round"
                  transform="rotate(-90 22 22)"
                  style={{
                    pathLength: reduced ? scrollYProgress : smoothProgress,
                    filter: 'drop-shadow(0 0 3px rgba(0, 113, 227, 0.25))',
                  }}
                />
              </svg>
            )}
            <ArrowUp
              size={16}
              strokeWidth={2}
              aria-hidden="true"
              className="relative z-10 text-[var(--apple-label-primary)] transition-[transform,color] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:-translate-y-[1.5px] group-hover:text-[var(--apple-blue)]"
            />
          </button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
