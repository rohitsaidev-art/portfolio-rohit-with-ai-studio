import { SITE_CONFIG } from '../data/site';
import { playPortraitHover } from '../utils/soundEngine';

export interface DesignerPortraitProps {
  className?: string;
  priority?: boolean;
}

/**
 * Editorial portrait frame for Rohit Sai, calibrated for both light and dark
 * surfaces with an Apple-style rounded-rectangle silhouette, hairline border,
 * and smooth easing hover lift.
 */
export function DesignerPortrait({
  className = 'w-full max-w-[240px] rounded-[20px]',
  priority = false,
}: DesignerPortraitProps) {
  return (
    <div
      onMouseEnter={() => playPortraitHover()}
      className={`group relative z-20 aspect-[3/4] overflow-hidden bg-[var(--apple-bg-secondary)] shadow-[0_10px_28px_-10px_rgba(0,0,0,0.14)] ring-1 ring-inset ring-black/[0.08] will-change-transform transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.035] hover:rotate-[1.4deg] dark:shadow-[0_14px_32px_-10px_rgba(0,0,0,0.52)] dark:ring-white/[0.12] ${className}`}
    >
      <img
        src="/images/rohit-portrait.jpg"
        alt={`${SITE_CONFIG.name} — ${SITE_CONFIG.roleTitle}`}
        width={1152}
        height={1536}
        loading={priority ? 'eager' : 'lazy'}
        decoding="async"
        className="h-full w-full object-cover object-[50%_18%] dark:brightness-[0.94] dark:contrast-[1.03]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 rounded-[inherit] ring-1 ring-inset ring-black/[0.04] dark:ring-white/[0.06]"
      />
    </div>
  );
}
