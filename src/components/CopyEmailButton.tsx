import { useState } from 'react';
import { SITE_CONFIG } from '../data/site';
import { playSuccessChime } from '../utils/soundEngine';
import { showToast } from '../utils/toast';
import { AnimatedCheckIcon, AnimatedCopyIcon } from './icons/AnimatedLucide';

interface CopyEmailButtonProps {
  className?: string;
  onCopied?: (email: string) => void;
}

/**
 * Shared morphing Copy-Email pill button.
 * Crossfades cleanly in-place with zero horizontal layout shift between
 * the email label and clipboard confirmation.
 */
export function CopyEmailButton({
  className = '',
  onCopied,
}: CopyEmailButtonProps) {
  const [copiedEmail, setCopiedEmail] = useState(false);
  const [hovered, setHovered] = useState(false);

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(SITE_CONFIG.email);
      playSuccessChime();
      setCopiedEmail(true);
      showToast({ message: `Copied ${SITE_CONFIG.email}`, tone: 'success' });
      onCopied?.(SITE_CONFIG.email);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      setCopiedEmail(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopyEmail}
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      aria-live="polite"
      aria-label={
        copiedEmail
          ? 'Email address copied to clipboard'
          : `Copy email address ${SITE_CONFIG.email}`
      }
      data-copied={copiedEmail ? 'true' : 'false'}
      className={`copy-email-btn relative inline-grid min-h-[44px] shrink-0 cursor-pointer place-items-center overflow-hidden whitespace-nowrap rounded-full border px-4 text-[14px] font-medium tracking-[-0.012em] transition-[background-color,border-color,color,transform] duration-[300ms] ease-[cubic-bezier(0.22,1,0.36,1)] active:scale-[0.96] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--apple-focus-ring)] sm:px-5 sm:text-[15px] ${
        copiedEmail
          ? 'border-[var(--apple-success)]/35 bg-[var(--apple-success)]/[0.1] text-[var(--apple-success)]'
          : 'border-transparent bg-[var(--apple-control-tonal)] text-[var(--apple-label-primary)] hover:bg-[var(--apple-control-tonal-hover)]'
      } ${className}`}
    >
      {/* Idle state: holds stable intrinsic button width */}
      <span
        aria-hidden={copiedEmail}
        className={`col-start-1 row-start-1 inline-flex items-center gap-2 transition-[opacity,transform,filter] duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
          copiedEmail
            ? '-translate-y-1.5 opacity-0 blur-[2px]'
            : 'translate-y-0 opacity-100 blur-0'
        }`}
      >
        <AnimatedCopyIcon
          size={14.5}
          strokeWidth={1.75}
          animate={hovered && !copiedEmail}
          className="text-[var(--apple-label-secondary)] transition-colors duration-[260ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
        />
        <span>{SITE_CONFIG.email}</span>
      </span>

      {/* Confirmed state: morphs smoothly into place with zero width jump */}
      <span
        aria-hidden={!copiedEmail}
        className={`col-start-1 row-start-1 inline-flex items-center gap-2 transition-[opacity,transform,filter] duration-220 ease-[cubic-bezier(0.23,1,0.32,1)] ${
          copiedEmail
            ? 'translate-y-0 opacity-100 blur-0'
            : 'translate-y-1.5 opacity-0 blur-[2px]'
        }`}
      >
        <span className="inline-flex h-[18px] w-[18px] items-center justify-center rounded-full bg-[var(--apple-success)]/15 text-[var(--apple-success)]">
          <AnimatedCheckIcon
            size={12}
            strokeWidth={2.4}
            animate={copiedEmail}
          />
        </span>
        <span>Copied to clipboard</span>
      </span>
    </button>
  );
}
